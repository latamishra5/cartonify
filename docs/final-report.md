# Toonify Final Report

## Objective

Toonify converts real-world photos into cartoon-like outputs using OpenCV-based image
processing. The application provides a simple upload, preview, payment, and download flow.

## Techniques Used

- Edge detection with grayscale conversion, median blur, adaptive thresholding, and Canny edges
- Bilateral filtering for smoothing while preserving boundaries
- Color quantization using K-means clustering
- OpenCV stylization and pencil sketch filters

## Modules

- Authentication and registration with SQLite-backed user records
- Image processing module with multiple visual styles
- Streamlit UI for upload, filter selection, comparison, and download
- Demo payment module that records successful transactions
- Tests to verify the processing pipeline returns valid images

## Future Improvements

- Add real Razorpay or Stripe integration with webhook verification
- Store generated image history per user
- Add batch processing and social sharing
- Add performance caching for large images
