from __future__ import annotations

import cv2
import numpy as np
from PIL import Image


STYLE_OPTIONS = (
    "Comic Pop",
    "Ink Sketch",
    "Color Pencil",
    "Watercolor Toon",
    "Poster Edge",
)

LEGACY_STYLE_ALIASES = {
    "Classic Cartoon": "Comic Pop",
    "Sketch": "Ink Sketch",
    "Pencil Color": "Color Pencil",
    "Stylized": "Watercolor Toon",
    "Edge Pop": "Poster Edge",
}


def pil_to_bgr(image: Image.Image) -> np.ndarray:
    rgb = np.array(image.convert("RGB"))
    return cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)


def bgr_to_pil(image: np.ndarray) -> Image.Image:
    rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    return Image.fromarray(rgb)


def resize_for_processing(image: np.ndarray, max_side: int = 1400) -> np.ndarray:
    height, width = image.shape[:2]
    scale = min(1.0, max_side / max(height, width))
    if scale == 1.0:
        return image
    new_size = (int(width * scale), int(height * scale))
    return cv2.resize(image, new_size, interpolation=cv2.INTER_AREA)


def color_quantization(image: np.ndarray, k: int = 9) -> np.ndarray:
    data = np.float32(image).reshape((-1, 3))
    criteria = (
        cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER,
        20,
        0.8,
    )
    _, labels, centers = cv2.kmeans(
        data,
        k,
        None,
        criteria,
        3,
        cv2.KMEANS_PP_CENTERS,
    )
    centers = np.uint8(centers)
    return centers[labels.flatten()].reshape(image.shape)


def boost_color(image: np.ndarray, saturation: float = 1.25, brightness: float = 1.04) -> np.ndarray:
    hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[:, :, 1] = np.clip(hsv[:, :, 1] * saturation, 0, 255)
    hsv[:, :, 2] = np.clip(hsv[:, :, 2] * brightness, 0, 255)
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


def add_ink_edges(image: np.ndarray, source: np.ndarray, thickness: int = 1) -> np.ndarray:
    gray = cv2.cvtColor(source, cv2.COLOR_BGR2GRAY)
    blur = cv2.medianBlur(gray, 7)
    edges = cv2.adaptiveThreshold(
        blur,
        255,
        cv2.ADAPTIVE_THRESH_MEAN_C,
        cv2.THRESH_BINARY,
        9,
        2,
    )
    if thickness > 1:
        edge_lines = cv2.bitwise_not(edges)
        edge_lines = cv2.dilate(edge_lines, np.ones((thickness, thickness), np.uint8), iterations=1)
        edges = cv2.bitwise_not(edge_lines)
    return cv2.bitwise_and(image, cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR))


def comic_pop(image: np.ndarray) -> np.ndarray:
    working = resize_for_processing(image)
    smooth = working.copy()
    for _ in range(6):
        smooth = cv2.bilateralFilter(smooth, 9, 90, 90)

    quantized = color_quantization(smooth, k=7)
    vibrant = boost_color(quantized, saturation=1.35, brightness=1.05)
    return add_ink_edges(vibrant, working, thickness=2)


def ink_sketch(image: np.ndarray) -> np.ndarray:
    working = resize_for_processing(image)
    gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
    inverted = cv2.bitwise_not(gray)
    blur = cv2.GaussianBlur(inverted, (25, 25), 0)
    inverted_blur = cv2.bitwise_not(blur)
    pencil = cv2.divide(gray, inverted_blur, scale=256.0)
    pencil = cv2.equalizeHist(pencil)
    edges = cv2.Canny(gray, 45, 130)
    edges = cv2.dilate(edges, np.ones((2, 2), np.uint8), iterations=1)
    output = cv2.cvtColor(pencil, cv2.COLOR_GRAY2BGR)
    output[edges > 0] = (18, 18, 18)
    return output


def color_pencil(image: np.ndarray) -> np.ndarray:
    working = resize_for_processing(image)
    gray, color = cv2.pencilSketch(
        working,
        sigma_s=60,
        sigma_r=0.07,
        shade_factor=0.05,
    )
    result = color if color is not None else cv2.cvtColor(gray, cv2.COLOR_GRAY2BGR)
    return boost_color(result, saturation=1.28, brightness=1.05)


def watercolor_toon(image: np.ndarray) -> np.ndarray:
    working = resize_for_processing(image)
    painted = cv2.stylization(working, sigma_s=85, sigma_r=0.38)
    smooth = cv2.bilateralFilter(painted, 9, 80, 80)
    quantized = color_quantization(smooth, k=10)
    return boost_color(quantized, saturation=1.16, brightness=1.06)


def poster_edge(image: np.ndarray) -> np.ndarray:
    working = resize_for_processing(image)
    smooth = cv2.bilateralFilter(working, 13, 95, 95)
    poster = color_quantization(boost_color(smooth, saturation=1.45, brightness=1.03), k=5)
    edges = cv2.Canny(cv2.cvtColor(working, cv2.COLOR_BGR2GRAY), 60, 145)
    edges = cv2.dilate(edges, np.ones((3, 3), np.uint8), iterations=1)
    output = poster.copy()
    output[edges > 0] = (12, 12, 12)
    return output


def apply_style(image: Image.Image, style: str) -> Image.Image:
    style = LEGACY_STYLE_ALIASES.get(style, style)
    bgr = pil_to_bgr(image)
    if style == "Comic Pop":
        result = comic_pop(bgr)
    elif style == "Ink Sketch":
        result = ink_sketch(bgr)
    elif style == "Color Pencil":
        result = color_pencil(bgr)
    elif style == "Watercolor Toon":
        result = watercolor_toon(bgr)
    elif style == "Poster Edge":
        result = poster_edge(bgr)
    else:
        raise ValueError(f"Unknown style: {style}")
    return bgr_to_pil(result)
