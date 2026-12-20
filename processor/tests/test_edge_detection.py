import numpy as np

from smartnotes_processor.vision.edge_detection import detect_document


def test_detects_tilted_paper(paper_photo):
    image, expected = paper_photo
    corners = detect_document(image)
    assert corners is not None
    assert np.abs(corners - expected).max() < 0.03 * image.shape[1]


def test_returns_none_when_no_document(blank_photo):
    assert detect_document(blank_photo) is None
