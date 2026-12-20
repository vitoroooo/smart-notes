import json
import subprocess
import sys
from pathlib import Path

from smartnotes_processor.cli import main

PROCESSOR_ROOT = Path(__file__).resolve().parents[1]


def run_cli(args, capsys):
    code = main(args)
    return code, json.loads(capsys.readouterr().out)


def test_scan_detects_paper_and_writes_files(paper_photo, image_file, tmp_path, capsys):
    out = tmp_path / "out"
    args = ["scan", "--input", str(image_file(paper_photo[0])), "--output-dir", str(out),
            "--watermark", "Davito · 103062500110"]
    code, result = run_cli(args, capsys)
    assert code == 0 and result["cornerSource"] == "auto"
    assert (out / "page.webp").stat().st_size == result["page"]["bytes"]
    assert max(result["thumb"]["width"], result["thumb"]["height"]) <= 480


def test_scan_uses_manual_corners(paper_photo, image_file, tmp_path, capsys):
    corners = "0.1,0.1;0.9,0.1;0.9,0.9;0.1,0.9"
    args = ["scan", "--input", str(image_file(paper_photo[0])), "--output-dir", str(tmp_path),
            "--corners", corners, "--filter", "bw"]
    code, result = run_cli(args, capsys)
    assert code == 0 and result["cornerSource"] == "manual"
    assert result["corners"][0] == [0.1, 0.1]


def test_scan_falls_back_to_full_frame(blank_photo, image_file, tmp_path, capsys):
    args = ["scan", "--input", str(image_file(blank_photo)), "--output-dir", str(tmp_path)]
    code, result = run_cli(args, capsys)
    assert code == 0 and result["cornerSource"] == "full"
    assert result["corners"] == [[0.0, 0.0], [1.0, 0.0], [1.0, 1.0], [0.0, 1.0]]


def test_invalid_image_returns_error(tmp_path, capsys):
    fake = tmp_path / "fake.jpg"
    fake.write_bytes(b"bukan gambar")
    code, result = run_cli(["scan", "--input", str(fake), "--output-dir", str(tmp_path)], capsys)
    assert code == 1 and "error" in result


def test_pdf_command_via_module_entry_point(paper_photo, image_file, tmp_path):
    page = image_file(paper_photo[0], "page.png")
    output = tmp_path / "note.pdf"
    completed = subprocess.run(
        [sys.executable, "-m", "smartnotes_processor", "pdf", "--inputs", str(page), "--output", str(output)],
        cwd=PROCESSOR_ROOT, capture_output=True, text=True, check=False,
    )
    assert completed.returncode == 0, completed.stderr
    assert json.loads(completed.stdout)["pages"] == 1
