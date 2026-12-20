from pathlib import Path

from ..media.image_io import load_image, resize_to_fit
from ..media.watermark import add_watermark
from ..media.webp_encoder import save_webp
from ..vision.corners import (
    denormalize_corners,
    full_frame_corners,
    normalize_corners,
    order_corners,
    parse_corners,
)
from ..vision.edge_detection import detect_document
from ..vision.enhancement import apply_filter
from ..vision.perspective import warp_document

PAGE_MAX_SIDE = 1600
PAGE_QUALITY = 72
THUMB_MAX_SIDE = 480
THUMB_QUALITY = 60


def run_scan(args):
    """Foto -> sudut -> warp -> filter -> resize -> watermark -> WebP + thumbnail."""
    image = load_image(args.input)
    height, width = image.shape[:2]
    corners, source = resolve_corners(image, args.corners)
    page = resize_to_fit(apply_filter(warp_document(image, corners), args.filter), PAGE_MAX_SIDE)
    if args.watermark:
        page = add_watermark(page, args.watermark)
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    thumb = resize_to_fit(page, THUMB_MAX_SIDE)
    return {
        "corners": normalize_corners(corners, width, height),
        "cornerSource": source,
        "page": save_webp(page, output_dir / "page.webp", PAGE_QUALITY),
        "thumb": save_webp(thumb, output_dir / "thumb.webp", THUMB_QUALITY),
    }


def resolve_corners(image, corners_text):
    height, width = image.shape[:2]
    if corners_text:
        manual = denormalize_corners(parse_corners(corners_text), width, height)
        return order_corners(manual), "manual"
    detected = detect_document(image)
    if detected is None:
        return full_frame_corners(width, height), "full"
    return detected, "auto"
