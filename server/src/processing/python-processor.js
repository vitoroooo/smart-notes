import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { unprocessable } from '../utils/http-error.js';

const run = promisify(execFile);
const TIMEOUT_MS = 60_000;

// Memanggil paket Python `smartnotes_processor` tanpa shell; hasilnya JSON di stdout.
export function createPythonProcessor({ pythonBin, processorDir }) {
  async function call(args) {
    try {
      const { stdout } = await run(pythonBin, ['-m', 'smartnotes_processor', ...args], {
        cwd: processorDir,
        timeout: TIMEOUT_MS,
        windowsHide: true,
        maxBuffer: 1024 * 1024,
      });
      return JSON.parse(stdout);
    } catch (error) {
      const message = readErrorMessage(error.stdout);
      if (message) throw unprocessable(message);
      throw new Error(`Processor Python gagal: ${error.stderr || error.message}`);
    }
  }

  return {
    scan: ({ inputPath, outputDir, filter, watermark, corners }) => call([
      'scan', '--input', inputPath, '--output-dir', outputDir, '--filter', filter,
      '--watermark', watermark, ...(corners ? ['--corners', formatCorners(corners)] : []),
    ]),
    pdf: ({ inputs, output }) => call(['pdf', '--inputs', ...inputs, '--output', output]),
  };
}

function readErrorMessage(stdout) {
  try {
    return JSON.parse(stdout).error ?? null;
  } catch {
    return null;
  }
}

const formatCorners = (corners) => corners.map(([x, y]) => `${x},${y}`).join(';');
