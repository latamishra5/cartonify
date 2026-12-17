# Deploying Toonify Live on Appwrite (Student Hosting)

This project is structured to run 100% on **Appwrite Cloud / Student Hosting**:

- **Appwrite Sites**: Hosts the React + Vite frontend (`frontend/`).
- **Appwrite Auth**: Email/password signup, login, and session management.
- **Appwrite Storage**: Stores uploaded originals and cartoonized PNG outputs (`toonify_images` bucket).
- **Appwrite Databases**: Stores `creations` and `transactions` documents (`toonify_db`).
- **Appwrite Functions (Python 3.12)**: Runs OpenCV cartoonization (`Classic Cartoon`, `Sketch`, `Pencil Color`) and payment order/verification (`functions/toonify-api/`).

---

## 1. Create an Appwrite Project

1. Sign in to [Appwrite Cloud](https://cloud.appwrite.io) with your Student / GitHub Education account.
2. Create a new project (e.g. **Toonify**) and copy your **Project ID** and **API Endpoint** (e.g. `https://cloud.appwrite.io/v1` or your region endpoint).
3. In **Overview -> Integrations -> API Keys**, create a temporary Server API Key with `databases.*`, `collections.*`, `attributes.*`, `indexes.*`, and `buckets.*` scopes.

---

## 2. Provision Database & Storage (One Command)

```powershell
pip install appwrite
$env:APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1"
$env:APPWRITE_PROJECT_ID="<YOUR_PROJECT_ID>"
$env:APPWRITE_API_KEY="<YOUR_API_KEY>"
python scripts/setup_appwrite.py
```

This creates:
- Database: `toonify_db`
- Collections: `creations`, `transactions` (with attributes, indexes, and document-level security)
- Storage Bucket: `toonify_images` (`jpg`, `jpeg`, `png`, `webp`, max 10 MB)

---

## 3. Deploy the Python Function (`toonify-api`)

1. In Appwrite Console, go to **Functions -> Create function**:
   - **Name**: `Toonify API`
   - **Function ID**: `toonify-api`
   - **Runtime**: `Python (ML) 3.11` (`python-ml-3.11`, glibc-based so `opencv-python-headless` installs from prebuilt wheels)
   - **Root directory**: `functions/toonify-api` (if connecting GitHub) or upload `functions/toonify-api`
   - **Entrypoint**: `src/main.py`
   - **Build commands**: `pip install -r requirements.txt`
2. Under **Settings -> Execute access**, add role `users` (authenticated users).
3. Under **Settings -> Scopes** (or **Environment Variables**), either:
   - Enable scopes `documents.read`, `documents.write`, `files.read`, `files.write`, **OR**
   - Add environment variable `APPWRITE_API_KEY=<YOUR_FUNCTION_API_KEY>`.
4. Optional environment variables:
   - `APPWRITE_DATABASE_ID=toonify_db`
   - `APPWRITE_CREATIONS_COLLECTION_ID=creations`
   - `APPWRITE_TRANSACTIONS_COLLECTION_ID=transactions`
   - `APPWRITE_BUCKET_ID=toonify_images`
   - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` (leave unset for demo payment mode)

---

## 4. Deploy the Frontend on Appwrite Sites

1. In Appwrite Console, go to **Sites -> Create site** (connect your GitHub repo or upload `frontend/dist`):
   - **Framework**: `Vite`
   - **Root directory**: `frontend`
   - **Install command**: `npm install`
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
   - **Fallback file**: `index.html`
2. Add these **Environment Variables** to the Site (and to `frontend/.env` for local testing):
   ```env
   VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   VITE_APPWRITE_PROJECT_ID=<YOUR_PROJECT_ID>
   VITE_APPWRITE_DATABASE_ID=toonify_db
   VITE_APPWRITE_CREATIONS_COLLECTION_ID=creations
   VITE_APPWRITE_TRANSACTIONS_COLLECTION_ID=transactions
   VITE_APPWRITE_BUCKET_ID=toonify_images
   VITE_APPWRITE_FUNCTION_ID=toonify-api
   ```
3. In Appwrite Console -> **Overview -> Platforms -> Add platform -> Web**, add your Appwrite Site domain (and `localhost` for local dev) so CORS allows browser requests.
