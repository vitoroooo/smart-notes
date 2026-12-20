import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// Pengganti processor Python agar test API cepat dan tidak butuh OpenCV.
export function createFakeProcessor() {
  const calls = { scan: [], pdf: [] };
  return {
    calls,
    async scan(options) {
      calls.scan.push(options);
      const pagePath = path.join(options.outputDir, 'page.webp');
      const thumbPath = path.join(options.outputDir, 'thumb.webp');
      await writeFile(pagePath, `page:${options.filter}`);
      await writeFile(thumbPath, 'thumb');
      return {
        corners: options.corners ?? [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]],
        cornerSource: options.corners ? 'manual' : 'auto',
        page: { path: pagePath, bytes: 1200, width: 900, height: 1200 },
        thumb: { path: thumbPath, bytes: 300, width: 360, height: 480 },
      };
    },
    async pdf({ inputs, output }) {
      calls.pdf.push({ inputs, output });
      await writeFile(output, '%PDF-palsu');
      return { path: output, bytes: 10, pages: inputs.length };
    },
  };
}
