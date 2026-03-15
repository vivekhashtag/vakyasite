# Vakya — Financial Automation for CA Firms

## Project Overview
**Company**: Vakya Intelligence Private Limited
**Product**: Vakya — automates financial statement preparation and return filing for CA firms in India
**Website Type**: Multi-page marketing site (5 pages)
**Target Audience**: CA firms in India managing 50+ client companies
**Domain**: vakya.site
**Repo**: github.com/vivekhashtag/vakyasite

## What Vakya Does
1. CA firm uploads bank statements, sales invoices, purchase invoices, prior year financials
2. Vakya reads and structures all documents automatically (95% accuracy across 22 Indian languages)
3. Vakya prepares complete financial statements (Trial Balance, P&L, Balance Sheet, Cash Flow)
4. Vakya prepares GST returns (GSTR-1, GSTR-3B, GSTR-2A reconciliation), TDS returns, income tax, ROC filings
5. CA reviews, approves, and files — everything else is automated

## Pricing
- ₹15,000/month per CA firm (up to 50 clients) — ₹300 per client (Early Adopter Pricing)
- ₹200 per additional client above 50

## Team
- **Vivek Dhandapani** — Co-Founder (AI Product Development & Sales, IIT Madras, IIM Shillong, Bain, NISM)
- **Sinchana Pramod Bangera** — Co-Founder (Operations & Subject Matter Expert, CA firm experience, NISM)
- **Sachin Pawaskar** — Head, Computer Networks, IT Infrastructure and AI Acceleration (Cloud, AWS, AI Inferencing)
- **Devanshi Jindal** — Head, Business Solutions (Business Understanding, Financial Services, NISM)
- **Advisors**: Vishakha Bansal (IIM Shillong), Gautam Chainani (Former CHRO, JSW Group)

## Tech Stack
- **Framework**: Next.js 16 (App Router) with TypeScript
- **Styling**: Tailwind CSS v4 with `@theme inline` for design tokens
- **Fonts**: Plus Jakarta Sans (display), DM Sans (body), DM Mono (numbers) via next/font/google
- **Icons**: Lucide React
- **Forms**: Formspree (ID: mdawdvbg) — sends to hello@vakya.site
- **Deployment**: Vercel (auto-deploys from main branch)
- **Build**: `npm run dev` / `npm run build`

## Brand & Design
- **Theme**: Light professional (NOT dark) — Razorpay meets linear.app aesthetic
- **Primary**: `#0F2040` (deep navy)
- **Accent**: `#F59E0B` (amber/saffron)
- **Background**: `#FFFFFF` (white), `#F8F7F5` (warm gray sections)
- **Text**: `#1A1A2E` (primary), `#4A4A5A` (secondary), `#6B7280` (dim)
- **Success**: `#059669`
- **Tone**: Professional, direct, honest. Not corporate-speak, not startup-hype. No unverifiable claims.

## File Structure
```
src/
├── app/
│   ├── layout.tsx          — Root layout (fonts, metadata, Navbar, Footer)
│   ├── globals.css         — Design tokens, Tailwind imports, all animations
│   ├── page.tsx            — Home (hero with dashboard screenshot, problem, solution with screenshot walkthrough, why vakya with 95% accuracy headline, foundation, institutions, CTA)
│   ├── product/page.tsx    — Product (hero, interactive pipeline carousel, inputs, outputs, technology, current capabilities)
│   ├── pricing/page.tsx    — Pricing (early adopter badge, card, ROI comparison, FAQ)
│   ├── team/page.tsx       — Team (balanced profiles: co-founders, team members, advisors, institutions)
│   └── contact/page.tsx    — Contact (Formspree demo request form)
├── components/
│   ├── Navbar.tsx          — Responsive sticky nav with mobile menu
│   ├── Footer.tsx          — Site footer
│   ├── ScrollReveal.tsx    — Intersection Observer with variants (fade-up, fade-left, fade-right, fade-scale)
│   ├── ProductCarousel.tsx — Interactive 7-step pipeline carousel with auto-play, keyboard nav, progress bar
│   └── CountUp.tsx         — Animated number counter (currently unused)
public/
├── logo.png               — VA monogram logo
├── screens/               — Product UI mockup screenshots (Screen1-5b, section6-7)
WEBSITE_CLAUDE.md.pdf       — Complete website spec (SOURCE OF TRUTH)
TEAM.md.pdf                 — Team details (SOURCE OF TRUTH for bios)
```

## Product Screenshots (public/screens/)
- **Screen1.png** — Dashboard: client list with GSTIN, financials status, returns status
- **Screen2.png** — Document upload: bank statements, invoices, prior year financials
- **Screen3.png** — Processing pipeline: live activity log, extraction/classification progress
- **Screen4.png** — Financial statements: P&L output with Trial Balance, Balance Sheet, Cash Flow tabs
- **Screen5a.png** — Returns overview: GSTR-1, GSTR-3B, TDS, Income Tax all ready
- **Screen5b.png** — Return preparation: detailed card layout with amounts
- **section6.png** — GSTR-3B review: ITC reconciliation, Approve and File button
- **section7.png** — Filing confirmation: Returns Filed Successfully with ARN numbers

## Key Design Features
- Scroll-triggered animations with directional variants (fade-up, fade-left, fade-right, fade-scale)
- Interactive product carousel with auto-play (5s), progress bar, keyboard navigation
- Screenshot perspective tilt on hover with glow pulse animation
- Screenshot cards with hover lift effect
- Responsive mobile menu with hamburger
- Sticky navigation with scroll detection
- Homepage solution section: alternating left-right screenshot walkthrough
- Clean card-based layouts throughout

## Important Notes
- Do NOT reference old product names: SentinelFlow, SentinelCore, WorkflowNexus, DecisionIQ
- Do NOT use dollar pricing — rupees only with Indian formatting (₹15,000 not ₹15000)
- Do NOT use honorifics (Mr., Dr.) on team page — first and last name only
- Do NOT make unverifiable claims — no fake stats, no "80,000 CA firms" type numbers
- Institutions label: "Founded by Researchers From" (NOT "Backed by")
- No Bain & Company or JSW Group in institutions section — only IIT Madras, IIM Shillong, NISM (SEBI)
- Copy guidelines: avoid "leverage", "solutions", "empower", "seamless", "world-class"
- User prefers to run dev server manually — do not run `npm run dev` or `npm run build`

## Deployment
- **Live at**: vakya.site
- **Hosting**: Vercel (auto-deploy from GitHub main branch)
- **Domain**: vakya.site on Namecheap, DNS pointed to Vercel (A: 76.76.21.21, CNAME www: cname.vercel-dns.com)
- **Email**: hello@vakya.site (active)
- **Git**: github.com/vivekhashtag/vakyasite (main branch)

## Pending Items
- [x] Email set up — hello@vakya.site (active)
- [ ] Add LinkedIn links for team members (optional)
- [ ] Add actual product screenshots/demo video when available (current screens are UI mockups)
- [ ] Consider adding specific pilot firm count when shareable (e.g., "Working with 3 CA firms")
