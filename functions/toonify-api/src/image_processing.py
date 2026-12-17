"""OpenCV image processing pipeline for Toonify."""

from __future__ import annotations

from dataclasses import dataclass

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


@dataclass(frozen=True)
class EffectSettings:
    """Normalized slider settings (0-100) for cartoon filters."""

    edge: int = 70
    vibrance: int = 80
    smoothing: int = 60

    @classmethod
    def from_payload(cls, payload: dict | None) -> "EffectSettings":
        if not payload:
            return cls()
        return cls(
            edge=_clamp_percent(payload.get("edge"), 70),
            vibrance=_clamp_percent(payload.get("vibrance"), 80),
            smoothing=_clamp_percent(payload.get("smoothing"), 60),
        )


def _clamp_percent(value: object, default: int) -> int:
    try:
        parsed = int(value) if value is not None else default
    except (TypeError, ValueError):
        return default
    return max(0, min(100, parsed))


def pil_to_bgr(image: Image.Image) -> np.ndarray:
    """Convert a PIL Image to an OpenCV BGR array."""
    return cv2.cvtColor(np.array(image.convert("RGB")), cv2.COLOR_RGB2BGR)


def bgr_to_pil(image: np.ndarray) -> Image.Image:
    """Convert an OpenCV BGR array to a PIL Image."""
    return Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))


def resize_for_processing(image: np.ndarray, max_side: int = 1600) -> np.ndarray:
    """Downscale large images to keep processing fast and memory-safe."""
    height, width = image.shape[:2]
    scale = min(1.0, max_side / max(height, width))
    if scale == 1.0:
        return image
    return cv2.resize(
        image,
        (int(width * scale), int(height * scale)),
        interpolation=cv2.INTER_AREA,
    )


def color_quantization(image: np.ndarray, k: int = 8) -> np.ndarray:
    """Reduce color palette using k-means clustering for a cel-shaded look."""
    data = np.float32(image).reshape((-1, 3))
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 0.8)
    _, labels, centers = cv2.kmeans(data, k, None, criteria, 3, cv2.KMEANS_PP_CENTERS)
    centers = np.uint8(centers)
    return centers[labels.flatten()].reshape(image.shape)


def boost_color(
    image: np.ndarray, saturation: float = 1.22, brightness: float = 1.04
) -> np.ndarray:
    """Adjust HSV saturation and brightness."""
    hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[:, :, 1] = np.clip(hsv[:, :, 1] * saturation, 0, 255)
    hsv[:, :, 2] = np.clip(hsv[:, :, 2] * brightness, 0, 255)
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


def classic_cartoon(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Apply bilateral smoothing, color quantization, and adaptive edge outlines."""
    working = resize_for_processing(image)

    passes = max(2, min(8, 2 + round((settings.smoothing / 100) * 6)))
    smooth = working.copy()
    for _ in range(passes):
        smooth = cv2.bilateralFilter(smooth, 9, 90, 90)

    quantized = color_quantization(smooth, k=7)
    saturation = 0.9 + (settings.vibrance / 100) * 0.55
    vibrant = boost_color(quantized, saturation=saturation, brightness=1.04)

    gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
    blur = cv2.medianBlur(gray, 7)
    block_size = 7 if settings.edge >= 65 else 9
    c_val = 2 if settings.edge >= 50 else 4
    edges = cv2.adaptiveThreshold(
        blur, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, block_size, c_val
    )
    iterations = 1 if settings.edge >= 35 else 0
    if iterations > 0:
        dark_lines = cv2.dilate(
            cv2.bitwise_not(edges), np.ones((2, 2), np.uint8), iterations=iterations
        )
        edge_mask = cv2.bitwise_not(dark_lines)
    else:
        edge_mask = edges

    return cv2.bitwise_and(vibrant, cv2.cvtColor(edge_mask, cv2.COLOR_GRAY2BGR))


def sketch(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Apply a monochrome pencil-sketch effect using dodge blending."""
    working = resize_for_processing(image)
    gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
    inverted = cv2.bitwise_not(gray)
    kernel = 15 + round((settings.smoothing / 100) * 16)
    if kernel % 2 == 0:
        kernel += 1
    blur = cv2.GaussianBlur(inverted, (kernel, kernel), 0)
    pencil = cv2.divide(gray, cv2.bitwise_not(blur), scale=256.0)
    pencil = cv2.equalizeHist(pencil)
    return cv2.cvtColor(pencil, cv2.COLOR_GRAY2BGR)


def pencil_color(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Apply OpenCV's color pencil sketch filter with configurable vibrance."""
    working = resize_for_processing(image)
    sigma_s = 35 + round((settings.smoothing / 100) * 50)
    _, color = cv2.pencilSketch(
        working, sigma_s=sigma_s, sigma_r=0.07, shade_factor=0.05
    )
    result = color if color is not None else working
    saturation = 0.95 + (settings.vibrance / 100) * 0.35
    return boost_color(result, saturation=saturation, brightness=1.04)


def apply_cartoon_effect(
    image: Image.Image, style: str, settings: EffectSettings | None = None
) -> Image.Image:
    """Dispatch the requested cartoon style on a PIL Image."""
    normalized = STYLE_ALIASES.get(style)
    if normalized is None:
        raise ValueError(f"Unknown style: {style}")

    active_settings = settings or EffectSettings()
    bgr = pil_to_bgr(image)

    if normalized == "Classic Cartoon":
        return bgr_to_pil(classic_cartoon(bgr, active_settings))
    if normalized == "Sketch":
        return bgr_to_pil(sketch(bgr, active_settings))
    return bgr_to_pil(pencil_color(bgr, active_settings))
