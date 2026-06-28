# Toonify: The Art of Cartooning Images

A Streamlit + OpenCV web app that converts uploaded photos into cartoon-style images.

## Features

- User registration and login with hashed passwords
- Image upload with Classic Cartoon, Sketch, Pencil Color, Stylized, and Edge Pop effects
- Side-by-side original vs transformed preview
- Simulated payment confirmation before full-resolution download
- SQLite storage for users and payment records
- Unit tests for the image-processing pipeline

## Setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
streamlit run app.py
```

## Run Tests

```powershell
pytest
```

## Project Modules

- `app.py`: Streamlit user interface and workflow
- `src/toonify/auth.py`: Registration, login, password hashing, and SQLite user storage
- `src/toonify/image_processing.py`: OpenCV cartoon, sketch, and stylization filters
- `src/toonify/payments.py`: Demo payment validation and transaction records

## Note on Payments

This project includes a safe simulated payment flow for academic/demo use. For production,
replace `src/toonify/payments.py` with a real payment gateway integration such as Razorpay
or Stripe, validate webhooks server-side, and never trust only the browser/session state.
