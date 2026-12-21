# Toonify — The Art of Cartooning Images

A production-ready full-stack web application that transforms real-world photos into **10 distinct cartoon and artistic styles** using **OpenCV**, hosted end-to-end on **Appwrite Cloud** (Auth, Databases, Storage, Python Functions, and Appwrite Sites).

**Live App:** [https://cartonify.appwrite.network/](https://cartonify.appwrite.network/)

---

## Screenshots

| Page | Preview |
| :--- | :--- |
| **Toonify Studio** (`/cartoonify`) | ![Toonify Studio](docs/screenshots/studio.jpg) |

---

## How to Use Toonify (Step-by-Step)

1. **Home (`/`)**
   - Preview the interactive **Before / After** hero slider across styles (`Classic Cartoon`, `Anime Cel`, `Comic Pop`, `Watercolor`, `Neon Glow`) and click **Start Cartooning Free** or **Open Studio**.
2. **Sign Up & Login (`/signup`, `/login`, `/reset-password`, `/verify-email`)**
   - Create an account with your name, email, and an 8+ character password.
   - Use **Forgot password?** on `/login` to receive a password recovery link via Appwrite Auth.
3. **Toonify Studio (`/cartoonify`)**
   - **Upload:** Drop any JPG, PNG, or WEBP photo (up to 10 MB; photos larger than `1600px` are automatically resized in your browser) or click **Try with Sample Photo**.
   - **Choose Style & Switch Instantly:** Pick any of the 10 OpenCV styles and click **Cartoonize Image**. Once processed, click any other style card to apply and cache it automatically without re-uploading.
   - **Compare:** Use the **Split Slider** or **Side-by-Side** view to inspect the watermarked preview.
   - **Unlock & Export:** Complete payment to unlock the full-resolution unwatermarked PNG, then choose **PNG / JPG / WEBP** and **Original Ratio / 1:1 Square (DP)** to download.
4. **My Creations (`/creations`)**
   - Browse all your previously generated original vs. cartoonized pairs, see which ones are unlocked, and download unlocked HD files anytime.
5. **Transactions (`/transactions`)**
   - View your complete payment history (`Transaction ID`, date, amount in ₹, status, and download access).
6. **Profile & Settings (`/profile`, `/settings`)**
   - Update your display name, verify your email, change your password, and view live **Studio Activity** stats (`Total Creations`, `HD Unlocked`, `Total Spent`).

---

## Key Features

- **10 OpenCV Artistic Styles:** `Classic Cartoon`, `Anime Cel`, `Comic Pop`, `Sketch`, `Pencil Color`, `Vintage Sepia`, `Watercolor`, `Oil Painting`, `Pixel Art`, and `Neon Glow`.
- **One-Click Filter Switching:** Upload a photo once, click **Cartoonize Image**, and click any of the 10 styles to switch filters with per-style client caching.
- **Interactive Before / After Comparison:** Drag-to-compare **Split Slider** and **Side-by-Side** view modes.
- **Client-Side Auto-Resize:** Automatically downscales oversized photos (`> 1600px`) in the browser before upload for faster processing.
- **Secure Watermarked Previews & Payment Unlock:** Unpaid creations display a `720px` watermarked preview (`previewFileId`) while the full-resolution PNG (`outputFileId`) stays locked in Appwrite Storage until payment verification unlocks per-user read access.
- **Multi-Format & Social DP Export:** Export unlocked images as **PNG**, **JPG**, or **WEBP** in **Original Ratio** or **1:1 Square (DP)**.
- **Full Appwrite Auth & Profile:** Signup, login, forgot/reset password, email verification, editable display name, password update, and live Studio Activity stats.
- **Scheduled Storage Cleanup:** Daily Appwrite cron function (`toonify-cleanup`) removes abandoned unpaid previews older than 7 days.

---

## Project Structure

```text
cartonify/
├── .github/workflows/
│   └── ci.yml                       # GitHub Actions CI (pytest + Vite build)
├── docs/
│   └── screenshots/                 # UI screenshots for documentation
├── frontend/                        # React + Vite + Tailwind CSS (Appwrite Sites)
│   ├── public/samples/              # Real OpenCV sample preview thumbnails
│   └── src/
│       ├── api/                     # Appwrite Web SDK client & function helper
│       ├── components/              # Navbar, AppLayout, UploadBox, StyleSelector, ImagePreview, PaymentCard
│       ├── context/                 # AuthContext (Appwrite Auth + recovery/verification)
│       ├── data/                    # Style catalog metadata
│       ├── pages/                   # Home, Login, Signup, ResetPassword, VerifyEmail, CartoonifyImage, MyCreations, Transactions, Profile, Settings, HelpSupport
│       └── utils/                   # Client-side imageResize.js & exportImage.js
├── functions/
│   ├── toonify-api/                 # Python (ML) 3.11 Appwrite Function
│   │   ├── requirements.txt
│   │   └── src/
│   │       ├── main.py              # HTTP router (cartoonify, create-order, verify-payment, health)
│   │       ├── image_processing.py  # 10 OpenCV filters + watermarked preview generator
│   │       ├── payment_service.py   # Razorpay order & HMAC-SHA256 verification (+ demo fallback)
│   │       └── appwrite_client.py   # Appwrite Server SDK config
│   └── toonify-cleanup/             # Python scheduled cron function (daily 03:00 UTC)
│       ├── requirements.txt
│       └── src/main.py
├── scripts/
│   └── setup_appwrite.py            # Idempotent Appwrite DB/Collections/Storage provisioner
├── tests/
│   ├── test_appwrite_function.py    # Unit tests for all 10 styles, watermark, & payments
│   └── test_image_processing.py
├── appwrite.json                    # Appwrite project manifest (DB, buckets, functions, site)
└── README_APPWRITE.md               # Step-by-step Appwrite Cloud deployment guide
```

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS, React Router, Lucide Icons, Appwrite Web SDK (`appwrite`)
- **Backend Functions:** Python (`python-ml-3.11` / `python-3.12`), OpenCV (`opencv-python-headless`), Pillow, NumPy, Appwrite Python SDK
- **Cloud Platform:** Appwrite Auth, Appwrite Databases (`toonify_db`), Appwrite Storage (`toonify_images`), Appwrite Functions, Appwrite Sites
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`) + Appwrite Git auto-deploy

---

## Local Development

```powershell
cd frontend
copy .env.example .env   # Fill in VITE_APPWRITE_ENDPOINT and VITE_APPWRITE_PROJECT_ID
npm install
npm run dev
```

For full Appwrite Cloud provisioning and deployment steps, see [README_APPWRITE.md](README_APPWRITE.md).
