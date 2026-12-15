# LiteLearn Deployment Guide (LiteWork Group)

LiteLearn runs cleanly in two modes:
1. **Static Preview Mode** (`npm run build:gh-pages` → GitHub Pages): Guest-only interactive curriculum (all 18 simulators + 7 Free Previews, local progress, no database/AI costs).
2. **Full-Stack Mode** (`npm run build` → Vercel / Google Cloud Run): Auth.js v5 + NeonDB PostgreSQL + Gemini AI Tutor + Billing Webhooks.

---

## 1. Environment Variables

Configure these strictly as **server-side** environment variables (never prefix secret values with `NEXT_PUBLIC_`).

### Required for Full-Stack Mode
| Variable | Purpose | Example / Notes |
| --- | --- | --- |
| `DATABASE_URL` | NeonDB pooled PostgreSQL URL | `postgresql://...?sslmode=require` |
| `AUTH_SECRET` | Auth.js v5 JWT/session signing key | Generate with `npx auth secret` |
| `GEMINI_API_KEY` | Google AI Studio / Gemini key | Server-only (`/api/tutor`) |
| `GEMINI_MODEL` | Gemini model ID | `gemini-3.5-flash-lite` |

### Recommended (OAuth & Owner Tier)
| Variable | Purpose | Example / Notes |
| --- | --- | --- |
| `AUTH_GOOGLE_ID` | Google OAuth Client ID | Google Cloud Console OAuth 2.0 |
| `AUTH_GOOGLE_SECRET` | Google OAuth Client Secret | Never expose to client |
| `OWNER_EMAILS` | Private founder/QA allowlist | `ngyukseng2004@gmail.com` (`250` AI Tutor/day) |

### Optional (Commercial Billing — Enable When Ready)
| Variable | Purpose | Notes |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | Stripe Secret Key | Leave unset for graceful pre-billing notice |
| `STRIPE_WEBHOOK_SECRET` | Stripe signing secret (`whsec_...`) | Endpoint: `/api/webhooks/stripe` |
| `STRIPE_PRICE_ID_LIFETIME` | Stripe Price ID (`price_...`) | Lifetime Pass (`$49`) |
| `STRIPE_PRICE_ID_PRO` | Stripe Price ID (`price_...`) | Pro Monthly (`$12/mo`) |
| `STRIPE_COUPON_LAUNCH20` | Optional Stripe coupon ID for `LAUNCH20` | 20% off promo |
| `LEMON_SQUEEZY_API_KEY` | Alternative MoR checkout API key | Optional global VAT/tax MoR |
| `LEMON_SQUEEZY_WEBHOOK_SECRET` | Lemon Squeezy HMAC secret | Endpoint: `/api/webhooks/lemon-squeezy` |
| `LEMON_SQUEEZY_CHECKOUT_URL_LIFETIME` | Variant checkout URL | Lifetime Pass |
| `LEMON_SQUEEZY_CHECKOUT_URL_PRO` | Variant checkout URL | Pro Monthly |

---

## 2. Deploy to Vercel (Fastest Free Full-Stack Launch)

1. Push `main` to GitHub (`NgYukSeng-prog/litelearn`).
2. Import the repository in **Vercel** (Next.js preset, root directory `.`).
3. Add the **Required** + **Recommended** environment variables in **Vercel Project Settings → Environment Variables** (`Production` + `Preview`).
   - Note: `NODE_ENV=production` automatically disables `/api/dev/plan` and hides the Dev Plan Switcher.
4. In **Google Cloud Console → Credentials**, add your authorized redirect URI:
   - `https://<your-vercel-domain>/api/auth/callback/google`
5. Deploy. On the first hit to `/api/health`, `ensureSchema()` idempotently initializes `users`, `unit_progress`, `tutor_usage_daily`, `orders`, and `certificates` in NeonDB.

### Note Before Enabling Commercial Paid Checkout
Vercel's Hobby plan prohibits commercial monetization. Before flipping `STRIPE_SECRET_KEY` or `LEMON_SQUEEZY_API_KEY` live for paid sales, either upgrade to **Vercel Pro** or deploy the same Next.js build as a container on **Google Cloud Run** (`npm run build && npm run start`).

---

## 3. Post-Deploy Verification Checklist

1. **Health Check (`GET /api/health`):**
   Confirm HTTP `200` and:
   ```json
   {
     "ok": true,
     "database": "neondb",
     "geminiConfigured": true,
     "googleAuthConfigured": true
   }
   ```
2. **Google Sign-In + Guest Merge:**
   Complete 1 mission as a Guest, click **Sign In**, complete Google OAuth, and verify `/learn` retains the completed mission and syncs to NeonDB.
3. **Live AI Tutor & Quota Check:**
   Open `/learn/llms-101/tokenizer-context/`, click **Ask AI Tutor**, ask one EN and one 中文 question, and check `/settings` → **Plan & AI Tutor Usage** to confirm daily usage incremented (`2 / 5` on Free, or `owner_testing` if signed in via `OWNER_EMAILS`).
4. **Security Sanity Check:**
   Visit `/settings` in production and confirm the Dev Plan Switcher is hidden and `POST /api/dev/plan` returns HTTP `403`.