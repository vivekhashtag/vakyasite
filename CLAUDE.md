# Vakya — Financial Automation for CA Firms

## Project Overview
**Company**: Vakya Intelligence Private Limited
**Product**: Vakya — automates financial statement preparation and return filing for CA firms in India
**Website Type**: Multi-page marketing site (5 pages)
**Target Audience**: CA firms in India managing 50+ client companies
**Domain**: vakya.website

## What Vakya Does
1. CA firm uploads bank statements, sales invoices, purchase invoices, prior year financials
2. Vakya reads and structures all documents automatically
3. Vakya prepares complete financial statements (Trial Balance, P&L, Balance Sheet, Cash Flow)
4. Vakya prepares GST returns, TDS returns, income tax, ROC filings
5. CA reviews and approves — everything else is automated

## Pricing
- ₹15,000/month per CA firm (up to 50 clients) — ₹300 per client
- ₹200 per additional client above 50

## Team
- **Vivek Dhandapani** — Co-Founder (AI Product Development & Sales, IIT Madras, IIM Shillong, Bain, NISM)
- **Sinchana Pramod Bangera** — Co-Founder (Operations & SME, CA firm experience)
- **Sachin Pawaskar** — Head, Network and Information (Cloud Infrastructure)
- **Advisors**: Dr. Vishakha Bansal (IIM Shillong), Mr. Gautam Chainani (Former CHRO, JSW)

## Tech Stack
- **Framework**: Next.js 16 (App Router) with TypeScript
- **Styling**: Tailwind CSS v4
- **Fonts**: Plus Jakarta Sans (display), DM Sans (body), DM Mono (numbers) via Google Fonts
- **Icons**: Lucide React
- **Forms**: Formspree (reachvivekd@gmail.com) — needs form ID setup
- **Build**: `npm run dev` / `npm run build`

## Brand & Design
- **Theme**: Light professional (NOT dark)
- **Primary**: `#0F2040` (deep navy)
- **Accent**: `#F59E0B` (amber/saffron)
- **Background**: `#FFFFFF` (white), `#F8F7F5` (warm gray sections)
- **Text**: `#1A1A2E` (primary), `#4A4A5A` (secondary), `#6B7280` (dim)
- **Success**: `#059669`
- **Tone**: Professional, direct. Not corporate-speak, not startup-hype.

## File Structure
```
src/
├── app/
│   ├── layout.tsx          — Root layout (fonts, metadata, Navbar, Footer)
│   ├── globals.css         — Design tokens, Tailwind imports, animations
│   ├── page.tsx            — Home (hero, problem, solution, stats, why vakya, foundation, CTA)
│   ├── product/page.tsx    — Product (inputs, outputs, technology, dev status)
│   ├── pricing/page.tsx    — Pricing (card, ROI comparison, FAQ)
│   ├── team/page.tsx       — Team (co-founders, team, advisors, institutions)
│   └── contact/page.tsx    — Contact (demo request form)
├── components/
│   ├── Navbar.tsx          — Responsive sticky nav with mobile menu
│   ├── Footer.tsx          — Site footer
│   ├── ScrollReveal.tsx    — Intersection Observer fade-up animation
│   └── CountUp.tsx         — Animated number counter on scroll
public/
├── logo.png               — VA monogram logo
WEBSITE_CLAUDE.md.pdf       — Complete website spec (SOURCE OF TRUTH)
```

## Key Design Features
- Scroll-triggered fade-up animations (IntersectionObserver)
- Animated count-up numbers for statistics
- Responsive mobile menu
- Sticky navigation
- Clean card-based layouts
- Subtle, professional animations only

## Important Notes
- Do NOT reference old product names: SentinelFlow, SentinelCore, WorkflowNexus, DecisionIQ
- Do NOT use dollar pricing — rupees only with Indian formatting (₹15,000 not ₹15000)
- Contact form needs Formspree form ID (currently placeholder `YOUR_FORM_ID`)
- Team page: Sachin Pawaskar's background TBD
- Copy guidelines: avoid "leverage", "solutions", "empower", "seamless", "world-class"

## Deployment
- Currently on GitHub Pages with CNAME for vakya.website
- Recommended: Move to Vercel for full Next.js support
- Alternative: Use `output: 'export'` in next.config.ts for static export to GitHub Pages
