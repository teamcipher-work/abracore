# ABRACORE GLOBAL PRIVATE LIMITED — Backend, Auth & Deployment Setup Guide

This guide explains how to provision **Supabase (PostgreSQL)**, **Firebase Authentication**, **Email Automation (Hostinger SMTP or Resend)**, and **Vercel Serverless Functions** for `https://abracore.vercel.app/`.

---

## 1. Architecture Overview

- **Frontend:** Vite + React 19 + TypeScript + Tailwind CSS v4 (`src/`), routed with `react-router-dom`.
- **Backend API:** Vercel Serverless Functions (`api/**/*.ts`) with server-only helpers (`lib/**/*.ts`).
- **Database:** Supabase PostgreSQL with **deny-all Row Level Security (RLS)** on all 5 tables. The browser never queries Supabase directly; all reads and writes run server-side using `SUPABASE_SERVICE_ROLE_KEY`.
- **Authentication:** Firebase Authentication (Email/Password) on `/admin/login`, verified server-side on every `/api/admin/*` endpoint by `lib/auth/verifyAdmin.ts` using `firebase-admin` + `admin_users` / `ADMIN_ALLOWED_EMAILS`.

---

## 2. Supabase Database Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com/).
2. Open **SQL Editor -> New Query**.
3. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.
4. Verify in **Table Editor** / **Database -> Tables** that these 5 tables exist and all show **RLS enabled**:
   - `admin_users`
   - `leads`
   - `lead_notes`
   - `email_logs`
   - `audit_logs`
5. Go to **Project Settings -> API** and copy:
   - **Project URL** -> `SUPABASE_URL`
   - **`service_role` secret key** -> `SUPABASE_SERVICE_ROLE_KEY` (never expose this in client variables).

---

## 3. Firebase Authentication Setup

1. Open [Firebase Console](https://console.firebase.google.com/) and create or select your project.
2. Navigate to **Build -> Authentication -> Sign-in method** and enable **Email/Password**.
3. Navigate to **Authentication -> Users -> Add user** and create the client's administrator account (e.g., `admin@abracoreglobal.com`).
4. Add that exact email to `ADMIN_ALLOWED_EMAILS` (comma-separated for multiple admins). On first login, `verifyAdminRequest` automatically syncs the user into Supabase's `admin_users` table.
   - *(Optional)* To grant `super_admin` or `viewer` roles, update the `role` column in Supabase `admin_users`.
5. **Web Client Config**:
   - Go to **Project Settings -> General -> Your apps -> Add app (Web)** and copy the SDK keys into `NEXT_PUBLIC_FIREBASE_*` in `.env.local` / Vercel.
6. **Service Account (Admin SDK)**:
   - Go to **Project Settings -> Service accounts -> Generate new private key**.
   - From the downloaded JSON file, set:
     - `FIREBASE_PROJECT_ID` (`project_id`)
     - `FIREBASE_CLIENT_EMAIL` (`client_email`)
     - `FIREBASE_PRIVATE_KEY` (`private_key` — preserve `\n` line escapes when pasting into Vercel).

---

## 4. Email Automation Setup (Hostinger SMTP or Resend)

### Option A: Hostinger Business Email (SMTP)
1. In Hostinger hPanel -> **Emails -> Email Accounts**, create or select your mailbox (e.g. `noreply@abracoreglobal.com`).
2. Configure environment variables:
   ```env
   EMAIL_PROVIDER=smtp
   SMTP_HOST=smtp.hostinger.com
   SMTP_PORT=465
   SMTP_USER=noreply@abracoreglobal.com
   SMTP_PASS=your-mailbox-password
   EMAIL_FROM="ABRACORE GLOBAL <noreply@abracoreglobal.com>"
   ```

### Option B: Resend API (Zero-Config on Vercel)
1. Verify your domain at [resend.com](https://resend.com/) and generate an API key.
2. Configure environment variables:
   ```env
   EMAIL_PROVIDER=resend
   RESEND_API_KEY=re_xxxxxxxxx
   EMAIL_FROM="ABRACORE GLOBAL <noreply@abracoreglobal.com>"
   ```

### Notification Recipients
- Set `ADMIN_NOTIFICATION_EMAIL` to one or more comma-separated addresses (e.g. `bd@abracoreglobal.com,director@abracoreglobal.com`).
- Every lead is **saved to Supabase first**, and delivery status (`sent` or `failed` + error message) is recorded in `email_logs` so failed messages can be inspected and retried with one click in `/admin`.

---

## 5. Local Development & Vercel Deployment

1. Copy `.env.example` to `.env.local` and fill in your credentials.
2. Generate a random `IP_HASH_SALT` (e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
3. Run locally with Vercel CLI so `/api/*` functions run alongside Vite:
   ```bash
   npx vercel dev
   ```
4. Deploy to Vercel:
   - Add all variables from `.env.example` under **Vercel Project -> Settings -> Environment Variables**.
   - Ensure `NEXT_PUBLIC_SITE_URL` is `https://abracore.vercel.app`.
   - Deploy (`vercel --prod` or push to your connected Git branch).
5. Post-deploy verification:
   - Submit a test enquiry on `/contact` and verify your `ABR-YYYY-XXXX` reference code, Supabase `leads` row, and email delivery.
   - Sign in at `/admin/login`, verify `GET /api/admin/leads` returns `401` when unauthenticated, and test status updates, internal notes, resend email, and CSV export.
