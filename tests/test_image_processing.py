import numpy as np
from PIL import Image

from src.toonify.image_processing import STYLE_OPTIONS, apply_style


def sample_image() -> Image.Image:
    data = np.zeros((64, 64, 3), dtype=np.uint8)
    data[:, :32] = (220, 80, 70)
    data[:, 32:] = (70, 160, 220)
    data[16:48, 16:48] = (240, 240, 120)
    return Image.fromarray(data, "RGB")


def test_all_styles_return_images():
    image = sample_image()
    for style in STYLE_OPTIONS:
        result = apply_style(image, style)
        assert isinstance(result, Image.Image)
        assert result.width > 0
        assert result.height > 0


def test_unknown_style_raises_error():
    image = sample_image()
    try:
        apply_style(image, "Unknown")
    except ValueError as exc:
        assert "Unknown style" in str(exc)
    else:
        raise AssertionError("Expected ValueError for unknown style")
