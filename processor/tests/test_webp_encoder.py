import cv2

from smartnotes_processor.media.webp_encoder import save_webp


def test_webp_is_smaller_than_png(shadowed_page, tmp_path):
    info = save_webp(shadowed_page, tmp_path / "page.webp", 72)
    _, png = cv2.imencode(".png", shadowed_page)
    data = (tmp_path / "page.webp").read_bytes()
    assert data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    assert info["bytes"] == len(data) < len(png)
    assert (info["width"], info["height"]) == (800, 600)
