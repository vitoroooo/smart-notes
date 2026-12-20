import cv2
import numpy as np

from .corners import order_corners

WORK_HEIGHT = 500
MIN_AREA_RATIO = 0.15
CANDIDATE_LIMIT = 10
EDGE_INSET = 0.01


def detect_document(image):
    """Cari tepi kertas/papan terbesar. Hasil: 4 sudut (piksel asli) atau None."""
    height = image.shape[0]
    scale = WORK_HEIGHT / height if height > WORK_HEIGHT else 1.0
    small = cv2.resize(image, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    quad = _largest_quadrilateral(_edge_map(small), small.shape[0] * small.shape[1])
    return None if quad is None else order_corners(_inset(quad / scale))


def _edge_map(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(blurred, 50, 150)
    return cv2.dilate(edges, np.ones((3, 3), np.uint8), iterations=1)


def _largest_quadrilateral(edges, image_area):
    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    candidates = sorted(contours, key=cv2.contourArea, reverse=True)[:CANDIDATE_LIMIT]
    for contour in candidates:
        if cv2.contourArea(contour) < MIN_AREA_RATIO * image_area:
            return None
        perimeter = cv2.arcLength(contour, True)
        approx = cv2.approxPolyDP(contour, 0.02 * perimeter, True)
        if len(approx) == 4 and cv2.isContourConvex(approx):
            return approx.reshape(4, 2).astype(np.float32)
    return None


def _inset(quad):
    """Geser sudut sedikit ke dalam agar sisa latar di tepi kertas tidak ikut."""
    center = quad.mean(axis=0)
    return center + (quad - center) * (1 - EDGE_INSET)
