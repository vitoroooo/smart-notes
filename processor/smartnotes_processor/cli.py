import argparse
import json

from .commands.pdf_command import run_pdf
from .commands.scan_command import run_scan
from .vision.enhancement import FILTERS

COMMANDS = {"scan": run_scan, "pdf": run_pdf}


def build_parser():
    parser = argparse.ArgumentParser(prog="smartnotes_processor")
    commands = parser.add_subparsers(dest="command", required=True)
    scan = commands.add_parser("scan", help="Pindai satu foto catatan")
    scan.add_argument("--input", required=True)
    scan.add_argument("--output-dir", required=True)
    scan.add_argument("--filter", default="contrast", choices=FILTERS)
    scan.add_argument("--watermark", default="")
    scan.add_argument("--corners", default=None, help="x,y;x,y;x,y;x,y bernilai 0..1")
    pdf = commands.add_parser("pdf", help="Gabungkan halaman menjadi PDF")
    pdf.add_argument("--inputs", nargs="+", required=True)
    pdf.add_argument("--output", required=True)
    return parser


def main(argv=None):
    """Hasil selalu berupa satu baris JSON di stdout; exit code 1 jika gagal."""
    args = build_parser().parse_args(argv)
    try:
        result = COMMANDS[args.command](args)
    except ValueError as error:
        print(json.dumps({"error": str(error)}))
        return 1
    print(json.dumps(result))
    return 0
