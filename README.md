# ABRACORE GLOBAL PRIVATE LIMITED

**Building Safer Industries. Enabling Smarter Operations. Delivering Sustainable Solutions.**

Official corporate website, lead management platform, and authenticated admin portal for **ABRACORE GLOBAL PRIVATE LIMITED** (`https://abracoreglobal.com`).

---

## Architecture & Tech Stack

- **Frontend:** React 19, TypeScript (~5.8), Vite 8, React Router 7, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Typography & Icons:** Plus Jakarta Sans, IBM Plex Sans, Outfit, Manrope (`@fontsource/*`), Lucide (`lucide-react`)
- **Motion:** GSAP + ScrollTrigger (`gsap`), Lenis (`lenis`), Motion (`motion/react` with `MotionConfig reducedMotion="user"`)
- **Backend & API (`server.ts` & `api/`):** Node.js HTTP server (`dist-server/server.js`) & serverless-compatible API handlers (`api/**/*.ts`) with Zod validation
- **Database:** Supabase PostgreSQL (`leads`, `lead_notes`, `email_logs`, `audit_logs`, `admin_users`) accessed server-side via `SUPABASE_SERVICE_ROLE_KEY`
- **Authentication:** Firebase Authentication (Email/Password) + server-verified HttpOnly session cookies (`lib/auth/verifyAdmin.ts`)
- **Email Automation:** Hostinger Business Email SMTP (`nodemailer`) or Resend (`resend`) with automatic Admin Alert + Visitor Auto-Reply and retryable `email_logs`

---

## Pages & Routes (`src/App.tsx`)

| Route | Page | Purpose |
|---|---|---|
| `/` | `HomePage` | Overview, Hero, 4 Business Verticals (`A–D`), 9 Industries, 5-Pillar Approach, Global Partnerships, Leadership, Contact |
| `/about` | `AboutPage` | Company introduction, `SAFETY. INNOVATION. EXCELLENCE.`, Director's Profile (`Mr. Ranjan Srivastava`), Why Choose Us (6 pillars), Vision & Mission, 5-Pillar Approach |
| `/solutions` | `SolutionsPage` | 4 Core Business Verticals (`A–D`) + 3 Specialised Practices (Training & Capacity Building, Safety Culture Transformation + 5-Step Methodology, Safety Audits & HSE Assurance) |
| `/industries` | `IndustriesPage` | 9 target sectors (`Oil & Gas`, `Petroleum Refineries`, `Petrochemicals`, `Fertilisers and Chemicals`, `Power Generation`, `Steel and Metals`, `Industrial Manufacturing`, `Infrastructure and EPC`, `Government and Public Sector Undertakings`) |
| `/technology` | `TechnologyPage` | Interactive Facility Blueprint & Solution Configurator |
| `/partnerships` | `PartnershipsPage` | Global technology partnerships connecting international solutions with Indian industries |
| `/contact` | `ContactPage` | Official corporate contact directory + database-backed enquiry form |
| `/track` | `TrackLeadPage` | Public enquiry status tracking by `ABR-YYYY-XXXX` reference code |
| `/dashboard` | `ClientDashboardPage` | Authenticated client portal to view submitted enquiries |
| `/login` | `AdminLoginPage` | Sign-in portal (Email/Password & Google) |
| `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy` | `LegalPage` | Tailored corporate legal policies (IT Act 2000 & DPDP Act 2023) |
| `/admin/login` & `/admin` | `AdminLoginPage` / `AdminDashboardPage` | Authenticated admin portal (Enquiries, User Logins, Send Update broadcasts, Email Delivery logs, CSV export) |
| `*` | `NotFoundPage` | Custom 404 recovery page |

---

## Lead System, Security & Email Automation

- **4-Layer Spam Protection (`api/leads.ts`):**
  1. Honeypot field (`website_url`)
  2. Minimum 2-second human fill-time check (`formStartedAt`)
  3. Optional Cloudflare Turnstile verification (`TURNSTILE_SECRET_KEY`)
  4. Server-side salted SHA-256 IP rate limiting (max 5 enquiries per 15 minutes)
- **Email Automation (`lib/email/mailer.ts`):**
  - Sends both an **Admin Alert Email** and a **Visitor Auto-Reply Email** (with `ABR-YYYY-XXXX` reference code) on every valid enquiry, logging delivery status in Supabase `email_logs`.
  - Works seamlessly with a single Hostinger Business Email mailbox (`info@abracoreglobal.com`) for both sending (`SMTP_USER`, `EMAIL_FROM`) and receiving alerts (`ADMIN_NOTIFICATION_EMAIL`).

---

## Environment Setup

1. Copy `.env.example` to `.env` (for local development & Node.js server) and fill in all required values.
2. On **Hostinger Node.js Web App** (or your hosting provider), add the exact same environment variables in the dashboard's **Environment Variables** section.
3. **Hostinger Dual-Mailbox SMTP Example (`noreply@` for automated replies, `info@` for admin alerts & broadcasts):**

```env
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=noreply@abracoreglobal.com
SMTP_PASS=your-noreply-mailbox-password
EMAIL_FROM="ABRACORE GLOBAL <noreply@abracoreglobal.com>"

INFO_EMAIL_FROM="ABRACORE GLOBAL <info@abracoreglobal.com>"
INFO_SMTP_USER=info@abracoreglobal.com
INFO_SMTP_PASS=your-info-mailbox-password

ADMIN_NOTIFICATION_EMAIL=info@abracoreglobal.com
ADMIN_ALLOWED_EMAILS=abracoreglobal@gmail.com
```

### Documentation
- **[BACKEND_SETUP.md](./BACKEND_SETUP.md)** — Step-by-step Supabase, Firebase Authentication, SMTP/Resend, and deployment setup.

---

## Local Development & Production Build

```bash
# Install dependencies
npm ci

# Start Vite dev server (proxies /api to http://localhost:3000)
npm run dev

# Type-check only
npm run lint

# Full production build (client + server)
npm run build

# Start production Node server (serves dist/ and /api/*)
npm start
```

---

## Corporate Contact

- **Company:** ABRACORE GLOBAL PRIVATE LIMITED
- **Email:** `info@abracoreglobal.com`
- **Phone:** `+(91) 9417200924`
- **Registered Office:** `C-301, INDOSAM, Sector-75, Noida-201301`
