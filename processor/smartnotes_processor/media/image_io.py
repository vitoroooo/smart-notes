import cv2
import numpy as np
from PIL import Image, UnidentifiedImageError

MAX_PIXELS = 40_000_000


class ImageError(ValueError):
    """Gambar tidak bisa dipakai: rusak, bukan gambar, atau terlalu besar."""


def load_image(path):
    """Baca gambar sebagai BGR. Ukuran dicek dulu sebelum piksel didekode."""
    try:
        with Image.open(path) as probe:
            width, height = probe.size
    except Image.DecompressionBombError as error:
        raise ImageError("Resolusi gambar terlalu besar") from error
    except (UnidentifiedImageError, OSError) as error:
        raise ImageError("File bukan gambar yang valid") from error
    if width * height > MAX_PIXELS:
        raise ImageError("Resolusi gambar terlalu besar")
    image = cv2.imdecode(np.fromfile(path, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise ImageError("File bukan gambar yang valid")
    return image


def resize_to_fit(image, max_side):
    """Perkecil agar sisi terpanjang <= max_side, rasio tetap."""
    height, width = image.shape[:2]
    longest = max(height, width)
    if longest <= max_side:
        return image
    scale = max_side / longest
    size = (round(width * scale), round(height * scale))
    return cv2.resize(image, size, interpolation=cv2.INTER_AREA)
