import numpy as np


def order_corners(points):
    """Urutkan 4 titik menjadi kiri-atas, kanan-atas, kanan-bawah, kiri-bawah."""
    pts = np.asarray(points, dtype=np.float32).reshape(4, 2)
    center = pts.mean(axis=0)
    angles = np.arctan2(pts[:, 1] - center[1], pts[:, 0] - center[0])
    clockwise = pts[np.argsort(angles)]
    start = int(np.argmin(clockwise.sum(axis=1)))
    return np.roll(clockwise, -start, axis=0)


def full_frame_corners(width, height):
    return np.array(
        [[0, 0], [width - 1, 0], [width - 1, height - 1], [0, height - 1]],
        dtype=np.float32,
    )


def normalize_corners(corners, width, height):
    scale = np.array([width - 1, height - 1], dtype=np.float32)
    normalized = np.asarray(corners, dtype=np.float32) / scale
    return [[round(float(x), 4), round(float(y), 4)] for x, y in normalized]


def denormalize_corners(normalized, width, height):
    points = np.clip(np.asarray(normalized, dtype=np.float32).reshape(4, 2), 0.0, 1.0)
    return points * np.array([width - 1, height - 1], dtype=np.float32)


def parse_corners(text):
    """Baca format 'x,y;x,y;x,y;x,y' (nilai 0..1) dari argumen CLI."""
    pairs = text.split(";")
    if len(pairs) != 4:
        raise ValueError("Sudut harus berisi 4 titik")
    points = []
    for pair in pairs:
        values = pair.split(",")
        if len(values) != 2:
            raise ValueError("Setiap sudut harus berformat x,y")
        try:
            points.append([float(values[0]), float(values[1])])
        except ValueError as error:
            raise ValueError("Koordinat sudut harus berupa angka") from error
    return points
