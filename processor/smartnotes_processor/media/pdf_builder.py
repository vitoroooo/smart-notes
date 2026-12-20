from contextlib import ExitStack
from pathlib import Path

from PIL import Image


def build_pdf(image_paths, output_path, quality=75, resolution=150):
    """Gabungkan halaman WebP menjadi satu PDF (gambar dikompresi JPEG)."""
    if not image_paths:
        raise ValueError("Tidak ada halaman untuk dijadikan PDF")
    with ExitStack() as stack:
        pages = [stack.enter_context(Image.open(path)).convert("RGB") for path in image_paths]
        first, rest = pages[0], pages[1:]
        first.save(
            output_path, "PDF", save_all=True, append_images=rest,
            resolution=resolution, quality=quality,
        )
    output = Path(output_path)
    return {"path": str(output), "bytes": output.stat().st_size, "pages": len(pages)}
