# Toonify: The Art of Cartooning Images

A full-stack AI-style image editing dashboard where users upload a real image, choose a cartoon style, preview the result, complete a demo Razorpay payment flow, and download the final image.

## Tech Stack

- Frontend: React.js, Tailwind CSS, React Router, Axios, Lucide icons
- Backend: Python Flask, OpenCV, Pillow, SQLite, JWT authentication
- Payment: Razorpay placeholder/demo flow

## Project Structure

```text
backend/
  app.py
  config.py
  db.py
  routes/
    auth.py
    image.py
    payment.py
  utils/
    auth.py
    image_processing.py

frontend/
  src/
    components/
      Sidebar.jsx
      Navbar.jsx
      UploadBox.jsx
      StyleSelector.jsx
      ImagePreview.jsx
      PaymentCard.jsx
    pages/
      Login.jsx
      Signup.jsx
      Dashboard.jsx
      CartoonifyImage.jsx
      MyCreations.jsx
      Transactions.jsx
      Profile.jsx
      Settings.jsx
      HelpSupport.jsx
```

## Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python app.py
```

Backend runs at:

```text
http://localhost:5000
```

## Frontend Setup

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## Demo Credentials

```text
Email: priya@example.com
Password: Password1
```

The backend automatically creates this demo user when it initializes the SQLite database.

## API Endpoints

```text
POST /api/auth/signup
POST /api/auth/login
GET  /api/auth/profile
POST /api/image/upload
POST /api/image/cartoonify
GET  /api/image/creations
POST /api/payment/create-order
POST /api/payment/verify
GET  /api/payment/transactions
```

## Payment Notes

The payment flow is a safe demo placeholder modeled after Razorpay:

- `create-order` returns a demo order ID.
- `verify` marks payment as successful.
- Transaction history and download access are stored in SQLite.

For production, add real Razorpay keys to `.env`, verify signatures server-side, and never trust frontend-only payment state.
