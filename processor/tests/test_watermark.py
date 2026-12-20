import numpy as np
import pytest

from smartnotes_processor.media.watermark import add_watermark


def test_watermark_is_visible_but_semi_transparent():
    page = np.full((400, 600, 3), 255, np.uint8)
    marked = add_watermark(page, "Hafizh Vito El Kayyis · 103062500059")
    changed = np.any(marked != page, axis=2).mean()
    assert marked.shape == page.shape
    assert 0.01 < changed < 0.5
    assert marked.min() > 150


def test_watermark_requires_text():
    with pytest.raises(ValueError):
        add_watermark(np.full((50, 50, 3), 255, np.uint8), "   ")
