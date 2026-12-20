import numpy as np
import pytest

from smartnotes_processor.vision.corners import (
    denormalize_corners,
    full_frame_corners,
    normalize_corners,
    order_corners,
    parse_corners,
)


def test_order_corners_from_shuffled_points():
    shuffled = [[930, 820], [210, 120], [160, 760], [980, 170]]
    ordered = order_corners(shuffled)
    assert ordered.tolist() == [[210, 120], [980, 170], [930, 820], [160, 760]]


def test_normalize_and_denormalize_roundtrip():
    corners = full_frame_corners(800, 600)
    normalized = normalize_corners(corners, 800, 600)
    assert normalized == [[0.0, 0.0], [1.0, 0.0], [1.0, 1.0], [0.0, 1.0]]
    assert np.allclose(denormalize_corners(normalized, 800, 600), corners)


def test_denormalize_clamps_values_outside_image():
    points = denormalize_corners([[-0.2, 0], [1.5, 0], [1, 1], [0, 1]], 101, 101)
    assert points.min() >= 0 and points.max() <= 100


def test_parse_corners_reads_four_points():
    assert parse_corners("0,0;1,0;1,1;0,0.5") == [[0, 0], [1, 0], [1, 1], [0, 0.5]]


@pytest.mark.parametrize("text", ["0,0;1,0", "a,b;1,0;1,1;0,1", "0,0,1;1,0;1,1;0,1"])
def test_parse_corners_rejects_bad_text(text):
    with pytest.raises(ValueError):
        parse_corners(text)
