from ..media.pdf_builder import build_pdf


def run_pdf(args):
    return build_pdf(args.inputs, args.output)
