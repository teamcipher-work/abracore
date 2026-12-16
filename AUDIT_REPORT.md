# ABRACORE GLOBAL PRIVATE LIMITED — Repository & Proposal Audit Report

**Audit Date:** 2026-12-15  
**Target Deployment:** `https://abracore.vercel.app/`  
**Framework:** Vite 6 + React 19 + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + Vercel Serverless Functions (`/api/*`)

---

## Executive Summary

The existing codebase provides a high-craft single-page editorial experience (`/`), custom architectural SVG illustrations (`FacilityBlueprint`, `GlobalCorridorMap`, `IndustryIcons`), an interactive `SolutionConfigurator`, and GSAP ScrollTrigger + Lenis choreography. However, auditing the repository against production and proposal deliverables uncovered several functional, routing, legal, SEO, and backend gaps that are addressed in this implementation.

---

## Audit Findings & Remediation Matrix

| Area | Finding in Existing Repo | Status & Remediation |
| :--- | :--- | :--- |
| **1. Multi-Page Routes (8 Promised Pages)** | Only `/` existed as a single-page vertical scroll app; sub-routes (`/about`, `/solutions`, `/industries`, `/technology`, `/partnerships`, `/contact`, `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy`) did not exist. | **Fixed**: Added `react-router-dom` routing preserving `/` intact while exposing dedicated SEO-tagged routes for every promised page. |
| **2. Legal Pages & Placeholder Copy** | Footer rendered a 2-paragraph modal for Privacy & Terms with no Cookie Policy and no dedicated legal URLs. `src/data/abracoreContent.ts` contained bracketed placeholders (`[Official Company Email]`, `[Official Contact Number]`, `[Registered Office Address]`, `[Official Website]`). | **Fixed**: Replaced modals with full Abracore-specific corporate pages (`/privacy-policy`, `/terms-and-conditions`, `/cookie-policy`) aligned with India's DPDP Act 2023, and replaced bracketed placeholders with env-overridable corporate contact defaults (`NEXT_PUBLIC_CONTACT_*`). |
| **3. Navigation & Footer Links** | Navbar & Footer links used `#anchor` hashes only; clicking them outside `/` would fail if subpages existed. | **Fixed**: Route-aware `Navbar` and `ContactAndFooter` navigation supporting smooth scrolling on `/` and direct route navigation across all subpages, with zero dead `#` links. |
| **4. Custom 404 Page** | No fallback route or 404 page existed; direct URL visits to unknown paths would render Home or fail on host rewrite. | **Fixed**: Added branded Navy & Gold `NotFoundPage` (`*`) and `vercel.json` SPA rewrites (excluding `/api/*`). |
| **5. SEO, `robots.txt` & `sitemap.xml`** | `index.html` lacked OpenGraph tags and canonical links; no `robots.txt` or `sitemap.xml` existed in `public/`; no `noindex` rule for `/admin`. | **Fixed**: Added `public/robots.txt` (disallowing `/admin` and `/api/`), `public/sitemap.xml`, `SeoHead` per-route metadata updater, and `X-Robots-Tag: noindex, nofollow` for `/admin*` in `vercel.json`. |
| **6. Security Headers** | No `vercel.json` security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`). | **Fixed**: Configured strict HTTP security headers in `vercel.json`. |
| **7. Contact Form & Lead Persistence** | `ContactAndFooter.tsx` only toggled `submitted = true` in local React state; enquiries were lost on refresh and no emails were sent. | **Fixed**: Wired to `POST /api/leads` with Zod validation, 3-layer spam protection (honeypot, timing check, SHA-256 IP rate limit) + optional Turnstile, Supabase persistence (`ABR-YYYY-XXXX`), and dual-provider email automation (Hostinger SMTP / Resend). |
| **8. Admin Dashboard & Auth** | No `/admin` interface, no authentication, no database schema, and no audit/email logging existed. | **Fixed**: Built `supabase/schema.sql` (deny-all RLS on 5 tables), Firebase Client + Admin SDK verification (`verifyAdminRequest`), `/admin/login`, and `/admin` Lead Management Dashboard with KPI stats, filters, notes, CSV export (formula-injection safe), email logs, resend actions, and audit trail. |
| **9. Lint Script** | `package.json` had `dev`, `build`, and `preview`, but lacked a `lint` script. | **Fixed**: Added `"lint": "tsc -b --noEmit"` / typecheck coverage across `src/`, `api/`, and `lib/`. |

---

## Remaining Manual Configuration Steps

Before deploying to production, populate the environment variables documented in `.env.example` and execute `supabase/schema.sql` in the Supabase SQL Editor (detailed in `BACKEND_SETUP.md`). Also update `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, and `NEXT_PUBLIC_CONTACT_OFFICE` in Vercel with Abracore Global's finalized corporate contact details if they differ from the defaults.
