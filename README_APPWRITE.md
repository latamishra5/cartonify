# Deploying Toonify Live on Appwrite (Student Hosting)

This project runs end-to-end on **Appwrite Cloud / Student Hosting**:

- **Appwrite Sites**: Hosts the React + Vite frontend (`frontend/`).
- **Appwrite Auth**: Email/password signup, login, password recovery (`/reset-password`), email verification (`/verify-email`), and profile updates.
- **Appwrite Storage**: Stores uploaded originals, `720px` watermarked previews, and full-resolution PNG outputs (`toonify_images` bucket).
- **Appwrite Databases**: Stores `creations` and `transactions` documents (`toonify_db`).
- **Appwrite Functions**:
  - `toonify-api` (`python-ml-3.11`): Runs 10 OpenCV filters (`Classic Cartoon`, `Anime Cel`, `Comic Pop`, `Sketch`, `Pencil Color`, `Vintage Sepia`, `Watercolor`, `Oil Painting`, `Pixel Art`, `Neon Glow`), generates watermarked previews, and verifies payments.
  - `toonify-cleanup` (`python-3.12`): Daily scheduled cron (`0 3 * * *`) that removes abandoned unpaid previews older than 7 days.

---

## 1. Create an Appwrite Project

1. Sign in to [Appwrite Cloud](https://cloud.appwrite.io) with your Student / GitHub Education account.
2. Create a new project (e.g. **Toonify**) and copy your **Project ID** and **API Endpoint** (e.g. `https://sgp.cloud.appwrite.io/v1`).
3. In **Overview -> Integrations -> API Keys**, create a Server API Key with `databases.*`, `collections.*`, `attributes.*`, `indexes.*`, and `buckets.*` scopes.

---

## 2. Provision Database & Storage (One Command)

```powershell
pip install appwrite
$env:APPWRITE_ENDPOINT="https://sgp.cloud.appwrite.io/v1"
$env:APPWRITE_PROJECT_ID="<YOUR_PROJECT_ID>"
$env:APPWRITE_API_KEY="<YOUR_API_KEY>"
python scripts/setup_appwrite.py
```

This creates:
- Database: `toonify_db`
- Collections: `creations` (with `previewFileId` and `downloadUnlocked`) & `transactions`
- Storage Bucket: `toonify_images` (`jpg`, `jpeg`, `png`, `webp`, max 10 MB)

---

## 3. Deploy the Python Functions

### A. `toonify-api` (Image Processing & Payments)
1. In Appwrite Console, go to **Functions -> Create function**:
   - **Name**: `Toonify API`
   - **Function ID**: `toonify-api`
   - **Runtime**: `Python (ML) 3.11` (`python-ml-3.11`, glibc-based so `opencv-python-headless` installs from prebuilt wheels)
   - **Root directory**: `functions/toonify-api`
   - **Entrypoint**: `src/main.py`
   - **Build commands**: `pip install -r requirements.txt`
2. Under **Settings -> Execute access**, add role `users`.
3. Under **Settings -> Scopes**, enable `documents.read`, `documents.write`, `files.read`, `files.write`.
4. Environment variables:
   - `APPWRITE_DATABASE_ID=toonify_db`
   - `APPWRITE_CREATIONS_COLLECTION_ID=creations`
   - `APPWRITE_TRANSACTIONS_COLLECTION_ID=transactions`
   - `APPWRITE_BUCKET_ID=toonify_images`
   - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (optional; leave unset for demo payment mode)

### B. `toonify-cleanup` (Scheduled Storage Cleanup)
1. Create a second function:
   - **Function ID**: `toonify-cleanup`
   - **Runtime**: `Python 3.12`
   - **Root directory**: `functions/toonify-cleanup`
   - **Entrypoint**: `src/main.py`
   - **Schedule**: `0 3 * * *` (daily at 03:00 UTC)
2. Enable scopes `documents.read`, `documents.write`, `files.read`, `files.write` (and optional `CLEANUP_DAYS=7`).

---

## 4. Deploy the Frontend on Appwrite Sites

1. In Appwrite Console, go to **Sites -> Create site** (connect your GitHub repo):
   - **Framework**: `Vite`
   - **Root directory**: `frontend`
   - **Install command**: `npm install`
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
   - **Fallback file**: `index.html`
2. Add these **Environment Variables** to the Site (and to `frontend/.env` for local testing):
   ```env
   VITE_APPWRITE_ENDPOINT=https://sgp.cloud.appwrite.io/v1
   VITE_APPWRITE_PROJECT_ID=<YOUR_PROJECT_ID>
   VITE_APPWRITE_DATABASE_ID=toonify_db
   VITE_APPWRITE_CREATIONS_COLLECTION_ID=creations
   VITE_APPWRITE_TRANSACTIONS_COLLECTION_ID=transactions
   VITE_APPWRITE_BUCKET_ID=toonify_images
   VITE_APPWRITE_FUNCTION_ID=toonify-api
   ```
3. In Appwrite Console -> **Overview -> Platforms -> Add platform -> Web**, add your Appwrite Site domain (`cartonify.appwrite.network`) and `localhost`.
