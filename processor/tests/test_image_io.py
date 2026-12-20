import cv2
import numpy as np
import pytest

from smartnotes_processor.media import image_io
from smartnotes_processor.media.image_io import ImageError, load_image, resize_to_fit


def test_load_reads_color_image(image_file, blank_photo):
    image = load_image(image_file(blank_photo, "blank.png"))
    assert image.shape == (600, 800, 3)


def test_load_rejects_non_image(tmp_path):
    path = tmp_path / "fake.jpg"
    path.write_bytes(b"bukan gambar")
    with pytest.raises(ImageError):
        load_image(path)


def test_load_rejects_oversized_resolution(tmp_path, monkeypatch):
    monkeypatch.setattr(image_io, "MAX_PIXELS", 100)
    path = tmp_path / "big.png"
    cv2.imwrite(str(path), np.zeros((20, 20, 3), np.uint8))
    with pytest.raises(ImageError, match="terlalu besar"):
        load_image(path)


def test_resize_to_fit_keeps_aspect_ratio():
    resized = resize_to_fit(np.zeros((1000, 2000, 3), np.uint8), 500)
    assert resized.shape[:2] == (250, 500)


def test_resize_to_fit_leaves_small_images():
    image = np.zeros((100, 200, 3), np.uint8)
    assert resize_to_fit(image, 500) is image
