"""OpenCV image processing pipeline for Toonify."""

from __future__ import annotations

from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont


STYLE_ALIASES = {
    "Classic Cartoon": "Classic Cartoon",
    "Sketch": "Sketch",
    "Ink Sketch": "Sketch",
    "Pencil Color": "Pencil Color",
    "Color Pencil": "Pencil Color",
    "Watercolor": "Watercolor",
    "Comic Pop": "Comic Pop",
    "Anime Cel": "Anime Cel",
    "Oil Painting": "Oil Painting",
    "Pixel Art": "Pixel Art",
    "Neon Glow": "Neon Glow",
    "Vintage Sepia": "Vintage Sepia",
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


def _clean_edge_mask(
    image: np.ndarray,
    edge_strength: int,
    block_size: int = 11,
    c_val: int = 8,
    dilate_lines: bool = False,
) -> np.ndarray:
    """Extract clean structural outlines without noisy texture speckles."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    adjusted_c = max(3, c_val + round((100 - edge_strength) / 25))
    edges = cv2.adaptiveThreshold(
        blur, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, block_size, adjusted_c
    )
    # Remove isolated 1px speckles via median blur on the binary mask
    edges = cv2.medianBlur(edges, 3)
    if dilate_lines and edge_strength >= 55:
        dark_lines = cv2.dilate(
            cv2.bitwise_not(edges), np.ones((2, 2), np.uint8), iterations=1
        )
        return cv2.bitwise_not(dark_lines)
    return edges


def classic_cartoon(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Smooth bilateral color regions with clean, non-speckled cartoon outlines."""
    working = resize_for_processing(image)
    passes = max(3, min(8, 3 + round((settings.smoothing / 100) * 5)))
    smooth = working.copy()
    for _ in range(passes):
        smooth = cv2.bilateralFilter(smooth, 9, 85, 85)

    quantized = color_quantization(smooth, k=9)
    saturation = 0.95 + (settings.vibrance / 100) * 0.45
    vibrant = boost_color(quantized, saturation=saturation, brightness=1.05)
    edge_mask = _clean_edge_mask(smooth, settings.edge, block_size=11, c_val=7, dilate_lines=False)
    return cv2.bitwise_and(vibrant, cv2.cvtColor(edge_mask, cv2.COLOR_GRAY2BGR))


def sketch(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Clean hand-drawn monochrome pencil sketch on light paper."""
    working = resize_for_processing(image)
    gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
    smooth_gray = cv2.bilateralFilter(gray, 7, 40, 40)
    inverted = cv2.bitwise_not(smooth_gray)
    kernel = 19 + round((settings.smoothing / 100) * 16)
    if kernel % 2 == 0:
        kernel += 1
    blur = cv2.GaussianBlur(inverted, (kernel, kernel), 0)
    pencil = cv2.divide(smooth_gray, cv2.bitwise_not(blur), scale=255.0)
    return cv2.cvtColor(pencil, cv2.COLOR_GRAY2BGR)


def pencil_color(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Apply OpenCV's color pencil sketch filter with configurable vibrance."""
    working = resize_for_processing(image)
    sigma_s = 40 + round((settings.smoothing / 100) * 45)
    _, color = cv2.pencilSketch(
        working, sigma_s=sigma_s, sigma_r=0.07, shade_factor=0.05
    )
    result = color if color is not None else working
    saturation = 1.0 + (settings.vibrance / 100) * 0.4
    return boost_color(result, saturation=saturation, brightness=1.05)


def watercolor(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Soft pastel edges and smooth watercolor wash via cv2.stylization."""
    working = resize_for_processing(image)
    smooth = cv2.bilateralFilter(working, 9, 75, 75)
    sigma_s = 45 + round((settings.smoothing / 100) * 55)
    sigma_r = 0.28 + (1 - settings.edge / 100) * 0.22
    styled = cv2.stylization(smooth, sigma_s=sigma_s, sigma_r=sigma_r)
    saturation = 0.95 + (settings.vibrance / 100) * 0.45
    return boost_color(styled, saturation=saturation, brightness=1.06)


def comic_pop(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Bold comic ink outlines, high-contrast pop colors, and subtle halftone grid."""
    working = resize_for_processing(image)
    smooth = working.copy()
    for _ in range(4):
        smooth = cv2.bilateralFilter(smooth, 9, 95, 95)

    quantized = color_quantization(smooth, k=5)
    saturation = 1.2 + (settings.vibrance / 100) * 0.6
    pop = boost_color(quantized, saturation=saturation, brightness=1.08)

    h, w = pop.shape[:2]
    yy, xx = np.ogrid[:h, :w]
    dots = (((xx % 6) < 2) & ((yy % 6) < 2)).astype(np.float32) * 0.1
    halftone = np.clip(pop.astype(np.float32) * (1.0 - dots[:, :, None]), 0, 255).astype(np.uint8)

    edge_mask = _clean_edge_mask(smooth, max(65, settings.edge), block_size=9, c_val=6, dilate_lines=True)
    return cv2.bitwise_and(halftone, cv2.cvtColor(edge_mask, cv2.COLOR_GRAY2BGR))


def anime_cel(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Crisp anime cel-shading using stylization + clean flat color bands."""
    working = resize_for_processing(image)
    styled = cv2.stylization(working, sigma_s=35, sigma_r=0.35)
    quantized = color_quantization(styled, k=8)
    saturation = 1.1 + (settings.vibrance / 100) * 0.5
    vibrant = boost_color(quantized, saturation=saturation, brightness=1.07)

    # Blend soft edges for crisp anime linework without heavy noise
    edge_mask = _clean_edge_mask(styled, settings.edge, block_size=13, c_val=9, dilate_lines=False)
    outlined = cv2.bitwise_and(vibrant, cv2.cvtColor(edge_mask, cv2.COLOR_GRAY2BGR))
    return cv2.addWeighted(vibrant, 0.35, outlined, 0.65, 0)


def oil_painting(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Rich painterly brush-stroke look using stylization + detail enhancement."""
    working = resize_for_processing(image)
    sigma_s = 30 + round((settings.smoothing / 100) * 35)
    styled = cv2.stylization(working, sigma_s=sigma_s, sigma_r=0.45)
    enhanced = cv2.detailEnhance(styled, sigma_s=10, sigma_r=0.15)
    quantized = color_quantization(enhanced, k=14)
    blended = cv2.addWeighted(enhanced, 0.55, quantized, 0.45, 0)
    saturation = 1.0 + (settings.vibrance / 100) * 0.4
    return boost_color(blended, saturation=saturation, brightness=1.04)


def pixel_art(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Retro 8-bit pixel art keeping faces recognizable while staying blocky."""
    working = resize_for_processing(image)
    h, w = working.shape[:2]
    target_blocks = max(48, min(96, 96 - round((settings.smoothing / 100) * 44)))
    if w >= h:
        small_w = target_blocks
        small_h = max(24, round(h * (target_blocks / w)))
    else:
        small_h = target_blocks
        small_w = max(24, round(w * (target_blocks / h)))

    down = cv2.resize(working, (small_w, small_h), interpolation=cv2.INTER_AREA)
    quantized = color_quantization(down, k=12)
    saturation = 1.05 + (settings.vibrance / 100) * 0.4
    vibrant = boost_color(quantized, saturation=saturation, brightness=1.04)
    return cv2.resize(vibrant, (w, h), interpolation=cv2.INTER_NEAREST)


def neon_glow(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Darkened cyberpunk backdrop with glowing neon edge outlines."""
    working = resize_for_processing(image)
    gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)

    low_thresh = max(25, 95 - round((settings.edge / 100) * 55))
    edges = cv2.Canny(blurred, low_thresh, low_thresh * 2)
    edges = cv2.dilate(edges, np.ones((2, 2), np.uint8), iterations=1)

    glow = cv2.GaussianBlur(edges, (11, 11), 0)
    neon_colors = boost_color(working, saturation=1.5 + (settings.vibrance / 100) * 0.7, brightness=1.15)
    dark_base = (neon_colors.astype(np.float32) * 0.16).astype(np.uint8)

    edge_mask = np.maximum(edges, glow).astype(np.float32) / 255.0
    neon_lines = np.clip(neon_colors.astype(np.float32) * edge_mask[:, :, None] * 1.6, 0, 255).astype(np.uint8)
    return cv2.add(dark_base, neon_lines)


def vintage_sepia(image: np.ndarray, settings: EffectSettings) -> np.ndarray:
    """Warm golden-brown retro sepia tone blended with soft sketch lines."""
    working = resize_for_processing(image)
    # Standard RGB sepia matrix (R, G, B outputs from R, G, B inputs)
    sepia_rgb_matrix = np.array(
        [
            [0.393, 0.769, 0.189],
            [0.349, 0.686, 0.168],
            [0.272, 0.534, 0.131],
        ],
        dtype=np.float32,
    )
    rgb = cv2.cvtColor(working, cv2.COLOR_BGR2RGB).astype(np.float32)
    sepia_rgb = np.clip(rgb @ sepia_rgb_matrix.T, 0, 255).astype(np.uint8)
    sepia_bgr = cv2.cvtColor(sepia_rgb, cv2.COLOR_RGB2BGR)

    if settings.smoothing > 20:
        sepia_bgr = cv2.bilateralFilter(sepia_bgr, 7, 50, 50)

    edge_mask = _clean_edge_mask(sepia_bgr, max(30, settings.edge - 20), block_size=13, c_val=9)
    inked = cv2.bitwise_and(sepia_bgr, cv2.cvtColor(edge_mask, cv2.COLOR_GRAY2BGR))
    return cv2.addWeighted(sepia_bgr, 0.65, inked, 0.35, 0)


STYLE_HANDLERS = {
    "Classic Cartoon": classic_cartoon,
    "Sketch": sketch,
    "Pencil Color": pencil_color,
    "Watercolor": watercolor,
    "Comic Pop": comic_pop,
    "Anime Cel": anime_cel,
    "Oil Painting": oil_painting,
    "Pixel Art": pixel_art,
    "Neon Glow": neon_glow,
    "Vintage Sepia": vintage_sepia,
}


def apply_cartoon_effect(
    image: Image.Image, style: str, settings: EffectSettings | None = None
) -> Image.Image:
    """Dispatch the requested cartoon style on a PIL Image."""
    normalized = STYLE_ALIASES.get(style)
    if normalized is None or normalized not in STYLE_HANDLERS:
        raise ValueError(f"Unknown style: {style}")

    active_settings = settings or EffectSettings()
    bgr = pil_to_bgr(image)
    output_bgr = STYLE_HANDLERS[normalized](bgr, active_settings)
    return bgr_to_pil(output_bgr)


def create_watermarked_preview(
    image: Image.Image,
    max_side: int = 720,
    text: str = "TOONIFY PREVIEW",
) -> Image.Image:
    """Create a lower-resolution watermarked preview for unpaid creations."""
    preview = image.convert("RGBA")
    width, height = preview.size
    scale = min(1.0, max_side / max(width, height))
    if scale < 1.0:
        preview = preview.resize(
            (max(1, int(width * scale)), max(1, int(height * scale))),
            Image.Resampling.LANCZOS,
        )

    overlay = Image.new("RGBA", preview.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    font = ImageFont.load_default()

    step_x = max(160, preview.width // 3)
    step_y = max(110, preview.height // 4)
    for y in range(20, preview.height, step_y):
        for x in range(10, preview.width, step_x):
            draw.text((x, y), text, fill=(255, 255, 255, 135), font=font)
            draw.text((x + 1, y + 1), text, fill=(23, 5, 69, 110), font=font)

    combined = Image.alpha_composite(preview, overlay)
    return combined.convert("RGB")
