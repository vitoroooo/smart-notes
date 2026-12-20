from pathlib import Path

import cv2

from .image_io import ImageError


def encode_webp(image_bgr, quality):
    """Kompresi lossy WebP. Metadata (EXIF, GPS) ikut terbuang."""
    ok, buffer = cv2.imencode(".webp", image_bgr, [cv2.IMWRITE_WEBP_QUALITY, int(quality)])
    if not ok:
        raise ImageError("Gagal mengompres gambar ke WebP")
    return buffer.tobytes()


def save_webp(image_bgr, path, quality):
    data = encode_webp(image_bgr, quality)
    Path(path).write_bytes(data)
    height, width = image_bgr.shape[:2]
    return {"path": str(path), "bytes": len(data), "width": width, "height": height}
