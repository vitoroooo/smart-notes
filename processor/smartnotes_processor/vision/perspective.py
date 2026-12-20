import cv2
import numpy as np

MIN_SIDE = 32


def warp_document(image, corners):
    """Luruskan area 4 sudut (urutan TL, TR, BR, BL) menjadi gambar tegak."""
    tl, tr, br, bl = np.asarray(corners, dtype=np.float32)
    width = int(round(max(np.linalg.norm(br - bl), np.linalg.norm(tr - tl))))
    height = int(round(max(np.linalg.norm(tr - br), np.linalg.norm(tl - bl))))
    if width < MIN_SIDE or height < MIN_SIDE:
        raise ValueError("Area pindai terlalu kecil, geser sudut lebih lebar")
    target = np.array(
        [[0, 0], [width - 1, 0], [width - 1, height - 1], [0, height - 1]],
        dtype=np.float32,
    )
    source = np.array([tl, tr, br, bl], dtype=np.float32)
    matrix = cv2.getPerspectiveTransform(source, target)
    return cv2.warpPerspective(
        image, matrix, (width, height), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE
    )
