import math

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

INK = (40, 40, 40)


def add_watermark(image_bgr, text, opacity=0.2, angle=30):
    """Tulis identitas pengunggah berulang secara diagonal dan semi-transparan."""
    if not text.strip():
        raise ValueError("Teks watermark tidak boleh kosong")
    page = Image.fromarray(cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)).convert("RGBA")
    width, height = page.size
    diagonal = math.ceil(math.hypot(width, height))
    layer = _tiled_text_layer(text, diagonal, max(14, width // 28), round(255 * opacity))
    rotated = layer.rotate(angle, resample=Image.Resampling.BICUBIC)
    left, top = (diagonal - width) // 2, (diagonal - height) // 2
    page.alpha_composite(rotated.crop((left, top, left + width, top + height)))
    return cv2.cvtColor(np.array(page.convert("RGB")), cv2.COLOR_RGB2BGR)


def _tiled_text_layer(text, size, font_size, alpha):
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    font = ImageFont.load_default(size=font_size)
    left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
    text_width, text_height = right - left, bottom - top
    gap_x, gap_y = text_width // 2, text_height * 4
    for row, y in enumerate(range(0, size, gap_y)):
        shift = (text_width + gap_x) // 2 if row % 2 else 0
        for x in range(-shift, size, text_width + gap_x):
            draw.text((x, y), text, font=font, fill=(*INK, alpha))
    return layer
