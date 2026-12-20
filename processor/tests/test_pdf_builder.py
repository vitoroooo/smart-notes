import re

import pytest

from smartnotes_processor.media.pdf_builder import build_pdf
from smartnotes_processor.media.webp_encoder import save_webp


def test_pdf_contains_every_page(shadowed_page, tmp_path):
    pages = [save_webp(shadowed_page, tmp_path / f"p{i}.webp", 70)["path"] for i in range(3)]
    info = build_pdf(pages, tmp_path / "note.pdf")
    data = (tmp_path / "note.pdf").read_bytes()
    assert data.startswith(b"%PDF")
    assert len(re.findall(rb"/Type\s*/Page\b", data)) == 3
    assert info == {"path": str(tmp_path / "note.pdf"), "bytes": len(data), "pages": 3}


def test_pdf_requires_at_least_one_page(tmp_path):
    with pytest.raises(ValueError):
        build_pdf([], tmp_path / "empty.pdf")
