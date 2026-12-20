import cv2
import numpy as np

FILTERS = ("original", "contrast", "bw")


def apply_filter(image, name):
    if name == "original":
        return image
    if name == "contrast":
        return remove_shadows(image)
    if name == "bw":
        return binarize(image)
    raise ValueError(f"Filter tidak dikenal: {name}")


def remove_shadows(image):
    """Ratakan pencahayaan per kanal: latar jadi putih, tinta tetap gelap."""
    return cv2.merge([_flatten_channel(channel) for channel in cv2.split(image)])


def binarize(image):
    """Adaptive thresholding: teks hitam di latar putih, tahan bayangan."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    block = _odd_at_least(max(gray.shape) // 40, 15)
    binary = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, block, 12
    )
    return cv2.cvtColor(binary, cv2.COLOR_GRAY2BGR)


def _flatten_channel(channel):
    dilated = cv2.dilate(channel, np.ones((7, 7), np.uint8))
    background = cv2.medianBlur(dilated, 21)
    difference = 255 - cv2.absdiff(channel, background)
    normalized = cv2.normalize(difference, None, 0, 255, cv2.NORM_MINMAX)
    _, truncated = cv2.threshold(normalized, 230, 0, cv2.THRESH_TRUNC)
    return cv2.normalize(truncated, None, 0, 255, cv2.NORM_MINMAX)


def _odd_at_least(value, minimum):
    value = max(value, minimum)
    return value if value % 2 == 1 else value + 1
