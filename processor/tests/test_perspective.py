import numpy as np
import pytest

from smartnotes_processor.vision.perspective import warp_document


def test_warp_straightens_paper(paper_photo):
    image, corners = paper_photo
    page = warp_document(image, corners)
    height, width = page.shape[:2]
    assert abs(width - 772) <= 2 and abs(height - 652) <= 2
    assert page[6, 6].min() > 150 and page[-6, -6].min() > 150


def test_warp_rejects_tiny_area(paper_photo):
    image, _ = paper_photo
    tiny = np.array([[10, 10], [15, 10], [15, 15], [10, 15]], dtype=np.float32)
    with pytest.raises(ValueError):
        warp_document(image, tiny)
