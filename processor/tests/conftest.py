import cv2
import numpy as np
import pytest

PAPER_CORNERS = np.array([[210, 120], [980, 170], [930, 820], [160, 760]], dtype=np.float32)


def make_paper_photo():
    rng = np.random.default_rng(7)
    noise = rng.integers(-12, 12, (900, 1200, 3), dtype=np.int16)
    image = np.clip(70 + noise, 0, 255).astype(np.uint8)
    cv2.fillPoly(image, [PAPER_CORNERS.astype(np.int32)], (235, 235, 235))
    for row in range(6):
        y = 260 + row * 80
        cv2.line(image, (300, y), (820, y + 20), (40, 40, 40), 6)
    return image


def make_shadowed_page():
    gradient = np.tile(np.linspace(110, 250, 800, dtype=np.float32), (600, 1))
    page = np.dstack([gradient] * 3).astype(np.uint8)
    for row in range(8):
        origin = (40, 70 + row * 65)
        cv2.putText(page, "Sistem Multimedia", origin, cv2.FONT_HERSHEY_SIMPLEX, 1.2, (20, 20, 20), 3)
    return page


@pytest.fixture
def paper_photo():
    return make_paper_photo(), PAPER_CORNERS.copy()


@pytest.fixture
def blank_photo():
    return np.full((600, 800, 3), 128, np.uint8)


@pytest.fixture
def shadowed_page():
    return make_shadowed_page()


@pytest.fixture
def image_file(tmp_path):
    def write(image, name="photo.jpg"):
        path = tmp_path / name
        cv2.imwrite(str(path), image)
        return path

    return write
