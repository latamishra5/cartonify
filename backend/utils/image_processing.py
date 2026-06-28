from __future__ import annotations

import cv2
import numpy as np
from PIL import Image


STYLE_ALIASES = {
    "Classic Cartoon": "Classic Cartoon",
    "Comic Pop": "Classic Cartoon",
    "Sketch": "Sketch",
    "Ink Sketch": "Sketch",
    "Pencil Color": "Pencil Color",
    "Color Pencil": "Pencil Color",
}


def pil_to_bgr(image: Image.Image) -> np.ndarray:
    return cv2.cvtColor(np.array(image.convert("RGB")), cv2.COLOR_RGB2BGR)


def bgr_to_pil(image: np.ndarray) -> Image.Image:
    return Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))


def resize_for_processing(image: np.ndarray, max_side: int = 1600) -> np.ndarray:
    height, width = image.shape[:2]
    scale = min(1.0, max_side / max(height, width))
    if scale == 1.0:
        return image
    return cv2.resize(image, (int(width * scale), int(height * scale)), interpolation=cv2.INTER_AREA)


def color_quantization(image: np.ndarray, k: int = 8) -> np.ndarray:
    data = np.float32(image).reshape((-1, 3))
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 0.8)
    _, labels, centers = cv2.kmeans(data, k, None, criteria, 3, cv2.KMEANS_PP_CENTERS)
    centers = np.uint8(centers)
    return centers[labels.flatten()].reshape(image.shape)


def boost_color(image: np.ndarray, saturation: float = 1.22, brightness: float = 1.04) -> np.ndarray:
    hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[:, :, 1] = np.clip(hsv[:, :, 1] * saturation, 0, 255)
    hsv[:, :, 2] = np.clip(hsv[:, :, 2] * brightness, 0, 255)
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


def classic_cartoon(image: np.ndarray) -> np.ndarray:
    working = resize_for_processing(image)
    smooth = working.copy()
    for _ in range(6):
        smooth = cv2.bilateralFilter(smooth, 9, 90, 90)
    quantized = color_quantization(smooth, k=7)
    vibrant = boost_color(quantized, 1.32, 1.04)
    gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
    blur = cv2.medianBlur(gray, 7)
    edges = cv2.adaptiveThreshold(blur, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 9, 2)
    dark_lines = cv2.dilate(cv2.bitwise_not(edges), np.ones((2, 2), np.uint8), iterations=1)
    edge_mask = cv2.bitwise_not(dark_lines)
    return cv2.bitwise_and(vibrant, cv2.cvtColor(edge_mask, cv2.COLOR_GRAY2BGR))


def sketch(image: np.ndarray) -> np.ndarray:
    working = resize_for_processing(image)
    gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
    inverted = cv2.bitwise_not(gray)
    blur = cv2.GaussianBlur(inverted, (25, 25), 0)
    pencil = cv2.divide(gray, cv2.bitwise_not(blur), scale=256.0)
    pencil = cv2.equalizeHist(pencil)
    return cv2.cvtColor(pencil, cv2.COLOR_GRAY2BGR)


def pencil_color(image: np.ndarray) -> np.ndarray:
    working = resize_for_processing(image)
    gray, color = cv2.pencilSketch(working, sigma_s=60, sigma_r=0.07, shade_factor=0.05)
    result = color if color is not None else cv2.cvtColor(gray, cv2.COLOR_GRAY2BGR)
    return boost_color(result, 1.18, 1.04)


def apply_cartoon_effect(image: Image.Image, style: str) -> Image.Image:
    normalized = STYLE_ALIASES.get(style)
    if normalized is None:
        raise ValueError(f"Unknown style: {style}")
    bgr = pil_to_bgr(image)
    if normalized == "Classic Cartoon":
        return bgr_to_pil(classic_cartoon(bgr))
    if normalized == "Sketch":
        return bgr_to_pil(sketch(bgr))
    return bgr_to_pil(pencil_color(bgr))
