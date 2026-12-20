import cv2
import numpy as np
import pytest

from smartnotes_processor.vision.enhancement import apply_filter


def test_bw_filter_is_pure_black_and_white(shadowed_page):
    result = apply_filter(shadowed_page, "bw")
    assert set(np.unique(result).tolist()) <= {0, 255}


def test_contrast_filter_evens_out_shadow(shadowed_page):
    gray = cv2.cvtColor(apply_filter(shadowed_page, "contrast"), cv2.COLOR_BGR2GRAY)
    left, right = gray[:, :30].mean(), gray[:, -30:].mean()
    assert left > 220 and abs(left - right) < 15


def test_contrast_filter_keeps_text_dark(shadowed_page):
    gray = cv2.cvtColor(apply_filter(shadowed_page, "contrast"), cv2.COLOR_BGR2GRAY)
    assert gray[40:80, 40:400].min() < 100


def test_original_filter_keeps_pixels(shadowed_page):
    assert np.array_equal(apply_filter(shadowed_page, "original"), shadowed_page)


def test_unknown_filter_is_rejected(shadowed_page):
    with pytest.raises(ValueError):
        apply_filter(shadowed_page, "sepia")
