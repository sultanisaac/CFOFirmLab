# CFOFirmLab — Complete Full-Stack Website & Client Portal Build Prompt

> **How to use this prompt:** Copy and paste this entire document into a new Google Antigravity AI chat to build **CFOFirmLab** from scratch. Every visual token, layout pattern, section structure, API endpoint, data model, and end-to-end conversion flow has already been analyzed and specified below.

---

## 1. Project Overview & Business Goal

Build a complete, production-grade full-stack business website and client portal named **CFOFirmLab** for a modern **Bookkeeping, Tax & Fractional CFO Firm**.

### Target Niche & Positioning
- **Brand Name:** **CFOFirmLab**
- **Tagline:** `Finance Made Clear` *(sub-label: `Bookkeeping · Tax · Fractional CFO`)*
- **Audience:** Scaling SMBs, SaaS & tech startups, e-commerce brands, creative/marketing agencies, healthcare practices, and multi-entity founders ($250K–$25M annual revenue) who want predictable monthly pricing, Day-5 financial closes, proactive year-round tax strategy, and executive CFO visibility—without opaque hourly CPA billing.
- **Language:** Clean, confident, approachable business English.

### Mandatory End-to-End Business Funnel (All 4 Stages Must Work Live)
Every stage must be genuinely interactive, state-connected, and backed by persistent storage (not static marketing mockups):

```text
Stage 1: Fixed Monthly Service Tiers (Marketing Site & Pricing Engine)
   ↓  (Selected tier + billing cycle carried forward)
Stage 2: Discovery Call Booking (Interactive Calendar + Business Intake + .ics Invite)
   ↓  (Contact details, company profile & tier carried forward)
Stage 3: Retainer Payment & Onboarding (Engagement E-Signature + Checkout + Auto-Provisioning)
   ↓  (Instant authenticated handoff + downloadable receipt)
Stage 4: Client Document & Report Portal (Financial KPIs, Reports Viewer/CSV, Real File Vault, Close/Tax Tracker, Billing & Advisor Messaging)
```

---

## 2. Visual Branding & Design System (Inspired by `https://flazztax.com/`)

Replicate the **exact visual DNA, color architecture, typography hierarchy, surface rhythm, and approachable modern-advisory feel** of **FlazzTax**, adapted authentically to **CFOFirmLab**.

### Brand Vibe & Non-Negotiable Aesthetic Rules
- **Vibe:** **Modern Digital Financial Advisory** — crisp fintech clarity meets warm, human CPA/CFO authority.
- **Light-First Architecture:** Strictly alternate crisp white (`#FFFFFF`) and soft neutral light gray (`#F5F5F5`) bands across the marketing site and portal. **Do NOT build a dark-mode SaaS template, heavy navy/black corporate accounting site, or generic indigo/purple startup theme.**
- **High-Energy Crimson Bridges:** Break up the clean white/light-gray rhythm with **3 floating rounded crimson-gradient feature panels** that straddle section transitions (Impact Stats Bar, Discovery Call Banner, Bottom CTA Banner).
- **Layered Depth Without Clutter:** Use flat/crisp white cards with ultra-subtle `#E9EBED` borders and soft slate-tinted shadows, elevated by deliberate **overlapping focal modules** (Hero Flow Dock, Bridging Stats Bar, Overlapping Tech-Stack Marquee Card).

### Exact Color Palette (Design Tokens)

Define these exact tokens in CSS variables / Tailwind theme:

| Role | Hex / CSS Value | Usage |
| :--- | :--- | :--- |
| **Primary Crimson** | `#DB261E` | Primary CTA buttons, accented headline keywords, active FAQ titles, bullet checkmarks, brand mark, crimson banner panels |
| **Crimson Variants** | `#DD2B23` (Header solid CTA), `#D9251B` (Active nav & underline), `#C8000B` / `#FA001C` / `#980000` (Hero CTA gradient), `#C52327` / `#D21A22` / `#A82622` (Deep crimson text & gradient depth) | Hover states, high-contrast red text on white, rich gradient panels |
| **Hero Deep Navy** | `#101E32` & `#042A4E` | Hero display headlines, navy-to-crimson text gradients, executive badges |
| **Dark Slate-Teal (Headings)** | `#2E434D` | Nearly all section headings (`H2`/`H3`), navbar link text, dark stroke of two-tone icons (warmer & more refined than pure black) |
| **Body & Muted Neutrals** | `#333333` (base body), `#334155` (hero subcopy), `#3F4850` (eyebrows), `#303743` (secondary pill text), `#4B5660` (muted body/footer), `#7B858A` (roles/captions) | Clean typographic hierarchy |
| **Light Surfaces** | `#FFFFFF` (primary canvas, navbar, cards, footer), `#F5F5F5` (alternating bands, FAQ items, portal canvas), `#F7F7F7` (featured problem/tier cards), `#F8FAFD` (hero base tint) | Airy, ultra-legible surface alternation |
| **Soft Blush Accents** | `#FFF0F2`, `#FCE7E5`, `#FFE3E6` | Eyebrow pills, dock icon tiles, active highlights, subtle badge backgrounds |
| **Borders & Dividers** | `#E9EBED` (cards, industry chips, testimonials), `#EEEEEE` (featured cards), `rgba(46, 67, 77, 0.06)` (elevated card hairline), `rgba(167, 37, 46, 0.22)` (hero secondary pill), `rgba(255, 255, 255, 0.65)` (ghost CTAs on crimson) | Crisp, lightweight separation |
| **Semantic Status (Portal)** | `#15803D` / `#DCFCE7` (Verified/Complete), `#B45309` / `#FEF3C7` (Under Review/Pending), `#DB261E` / `#FFF0F2` (Action Required/Alert) | Financial close tracker, tax deadlines, document statuses |

### Exact Gradient Recipes
- **Hero Display Text Gradient:** `linear-gradient(100deg, #101E32 0%, #14253C 39%, #403047 57%, #8B2636 76%, #D21A22 100%)`
- **Hero Primary CTA Pill:** `linear-gradient(90deg, #980000 0%, #C8000B 52%, #FA001C 100%)`
- **Hero Left White Fade Veil (over editorial office photo):** `linear-gradient(90deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.86) 38%, rgba(255,255,255,0.22) 76%, rgba(255,255,255,0) 100%)`
- **Floating Crimson Stats Bar:** `linear-gradient(90deg, rgba(219,38,30,0.96), rgba(219,38,30,0.91) 52%, rgba(185,59,51,0.92))`
- **Crimson Discovery Consultation Banner:** `linear-gradient(90deg, rgba(219,38,30,0.96), rgba(219,38,30,0.92) 48%, rgba(219,38,30,0.78))`
- **Bottom CTA Banner:** `linear-gradient(110deg, #EA302A 0%, #E92520 58%, #E51F1A 100%)`
- **Soft Blush Icon Square Fill:** `linear-gradient(135deg, #FFF3F3 0%, #FFE3E6 100%)`

### Exact 3-Font Typography System (Load via Google Fonts)
Pair sharp fintech display in the hero with warm geometric headings and crisp humanist body copy:

| Element | Font Family | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Headline (`H1`)** | `Inter, sans-serif` | `46px – 54px` (desktop), `34px` (mobile) | `800` | `1.10` | `-0.044em` |
| **Hero Subtitle** | `Inter, sans-serif` | `17px` | `400` | `1.62` | `normal` |
| **Section Headings (`H2`)** | `"Baloo 2", sans-serif` | `36px` (`40px` final CTA) | `700` | `1.20` | `-0.4px` |
| **Section Eyebrows** | `"Baloo 2", sans-serif` | `16px` | `700` | `1.3` | `normal` |
| **Card Titles (`H3`)** | `"Baloo 2", sans-serif` | `20px – 23px` | `700` | `1.24` | `normal` |
| **Body Copy** | `"Nunito Sans", sans-serif` | `16px – 17px` (`14–15px` cards) | `400` (`700` bold/links) | `1.60` | `normal` |
| **Navbar Links** | `"Nunito", sans-serif` | `16px – 17px` | `600` | `1.2` | `normal` |
| **CTA Buttons & Pills** | `"Nunito Sans", sans-serif` (`Inter` in hero) | `14px – 15px` | `700 – 800` | `1` | `normal` |

> **Signature Typographic Rule:** Almost every homepage section `H2` MUST use **dual-tone emphasis** — dark slate `#2E434D` for the main phrase and `#DB261E` crimson for the 2–4 focal words (e.g., *"Predictable **Fixed Monthly Tiers** for Every Growth Stage"*).

### Signature UI Component Grammar
- **Brand Mark:** Crimson rounded-square (`#DB261E`, `border-radius: 10px`) housing a clean geometric upward-right growth/chart-arrow icon in white, paired with bold `CFOFirmLab` (`#101E32` for `CFOFirm`, `#DB261E` for `Lab`) and micro-subtitle `Finance Made Clear`.
- **8 Button Pill Variants (all `border-radius: 999px`):**
  1. *Header Outline Pill (`Client Portal`):* White bg, `1px solid #DD2B23`, `#DB261E` text, subtle blush hover.
  2. *Header Solid Pill (`Book Discovery Call`):* `#DD2B23` bg, `#FFFFFF` text.
  3. *Hero Primary Pill:* Gradient `#980000 → #C8000B → #FA001C`, white text + arrow, shadow `0 8px 20px rgba(130,0,0,0.16)`.
  4. *Hero Secondary Pill:* Frosted white `rgba(255,255,255,0.92)`, `#303743` text, `1px solid rgba(167,37,46,0.22)`, circular blush right-arrow badge, shadow `0 5px 20px rgba(44,46,54,0.07)`.
  5. *Section Primary Pill:* Solid `#DB261E`, white text, shadow `0 7px 16px rgba(219,38,30,0.14)`.
  6. *Section Secondary Pill:* White bg, `1px solid #DB261E`, `#DB261E` text.
  7. *On-Crimson White Pill:* `#FFFFFF` bg, `#A82622` text, shadow `0 7px 16px rgba(80,20,20,0.12)`.
  8. *On-Crimson Ghost Pill:* Transparent bg, `1px solid rgba(255,255,255,0.68)`, `#FFFFFF` text.
- **Cards & Radii:**
  - Standard elevated cards: `border-radius: 16px – 18px`, `1px solid #E9EBED`, shadow `0 10px 28px rgba(46,67,77,0.067)`.
  - Hero bottom edge: curved `border-radius: 0 0 56px 56px` (desktop), `0 0 32px 32px` (mobile).
  - Industry mini-chips: White `#FFFFFF`, `12px` radius, `1px solid #E9EBED`, small blush icon square + label.
  - Bullet lists: Circular red outline checkmarks (`#DB261E`) instead of plain dots.
  - Icons: Two-tone minimalist line style combining `#2E434D` slate and `#DB261E` crimson accents.
- **Signature Framed Editorial Advisor Visuals:** Place human advisor photography inside a **rounded pale blue-gray geometric frame (`#EDF2F7`, `border-radius: 28px`) featuring a bottom-left white notch housing the red CFOFirmLab brand mark**, accented by 2 floating rounded-square icon badges (`#DB261E` / `#FFFFFF`) and a subtle dot-grid background pattern.

### Bespoke Editorial Imagery (Generate Local Assets — Zero Broken URLs)
Generate 3 cohesive, high-key commercial editorial images inside `public/images/` (no text, no watermarks, bright studio daylight, subtle crimson red accent details):
1. `public/images/hero-advisor.jpg` (16:9): Warm, confident female CPA & Fractional CFO in a tailored navy blazer holding a tablet on the right 45% of the frame, with bright sunlit minimalist white/light-gray glass office space on the left 55% for clean headline veil overlay.
2. `public/images/cpa-bookkeeper.jpg` (4:3): Approachable senior CPA advisor at a clean white desk with laptop and subtle crimson notebook against a soft pale blue-gray (`#EDF2F7`) backdrop—designed for the signature notched frame.
3. `public/images/cfo-consultation.jpg` (16:9): Bright sunlit modern conference table where a founder and two financial strategists review dashboards with laptops, coffee cups, and a subtle crimson folder—used for the consultation showcase and subtle crimson banner background texture.

---

## 3. Marketing Website Structure & Section Map (`/`)

Follow FlazzTax's proven 14-band light-first cadence, structured specifically for a **Bookkeeping, Tax & Fractional CFO Firm**:

1. **Sticky Header (`79px` height, `#FFFFFF`, shadow `0 0 40px rgba(0,0,0,0.08)`):**
   - Left: **CFOFirmLab** brand mark + stacked wordmark.
   - Center: `Home`, `Services ▾` (dropdown: *Monthly Bookkeeping*, *Proactive Tax Strategy*, *Fractional CFO Advisory*), `Pricing Tiers`, `How It Works`, `FAQ`. Active link has `#D9251B` text + crisp red bottom underline bar.
   - Right: Outlined red pill (`Client Portal` → `/portal`) + Solid red pill (`Book Discovery Call` → `/book`). Full responsive mobile drawer.

2. **Hero Carousel (`border-radius: 0 0 56px 56px`, bright editorial photo + left white fade veil):**
   - 3 interactive slides with bottom-left circular white prev/next controls and red pill active indicator dot:
     - **Slide 1 (Core Promise + 4-Stage Interactive Flow Dock):**
       - Eyebrow pill (`#FFF0F2` bg, `#DB261E` text): `FIXED-FEE ACCOUNTING & FRACTIONAL CFO`
       - Gradient Headline (`Inter` 800): *"Bookkeeping, Tax & Fractional CFO — Engineered for Clarity."*
       - Subcopy: *"Transparent monthly tiers, guaranteed Day-5 closes, year-round tax strategy, and a live financial portal built for growing businesses."*
       - **Floating White Horizontal 4-Stage Dock Card** (`border-radius: 16px`, elevated shadow, blush `#FFF0F2` icon tiles with crimson icons, arrows between steps—each item clickable):
         1. `Fixed Monthly Tiers` (scrolls to `#pricing`)
         2. `Discovery Call` (routes to `/book`)
         3. `Retainer Payment` (routes to `/retainer`)
         4. `Client Portal` (routes to `/portal`)
       - Dual Hero CTAs: `Explore Monthly Tiers →` (red gradient pill) + `Book Free Discovery` (frosted white pill with circular blush arrow badge).
     - **Slide 2 (Bookkeeping + Tax Precision):** *"Close Your Books by Day 5. Eliminate Tax Season Surprises."*
     - **Slide 3 (Fractional CFO):** *"Board-Ready Cash Runway & 3-Year Financial Models on Demand."*

3. **About & Dual Entry Split (`#F5F5F5`):**
   - Left: Eyebrow `ABOUT CFOFIRMLAB` + dual-tone `Baloo 2` H2 (*The Modern **Financial Lab** for Growing Companies*) + concise trust copy (CPA-led pods, accrual accuracy, zero surprise hourly invoices) + `See How It Works` pill CTA.
   - Right: 2 elevated crisp white entry cards with two-tone icons and red action links:
     - *Monthly Bookkeeping & Tax* → jumps to `#pricing`
     - *Fractional CFO & Client Portal* → routes to `/portal` (demo) or `/book`

4. **Floating Crimson Impact Stats Bar (Bridging Panel overlapping `#F5F5F5` → `#FFFFFF`):**
   - Rounded `18px` crimson gradient card with subtle photo texture & 4 clean white KPIs separated by hairline vertical dividers:
     - `340+` Active Retainer Clients
     - `$1.8B+` Annual Client Revenue Managed
     - `Day 5` Guaranteed Monthly Close SLA
     - `98.6%` Annual Client Retention

5. **Business Financial Pain Points (`#FFFFFF`):**
   - Centered dual-tone H2: *"Don't Wait Until **Tax Season or a Cash Crunch** to Fix Your Books"*
   - 2 side-by-side `#F7F7F7` (`1px solid #EEEEEE`, `17px` radius) solution cards:
     - **Proactive Business Tax Strategy** (Entity structure / S-Corp optimization, quarterly tax forecasting, R&D credits, clean compliance) + `Book Tax Diagnostic →`
     - **Clean Accrual Books & Investor-Ready Reporting** (Monthly GAAP-ready P&L, Balance Sheet, Cash Flow, and KPI visibility) + `View Monthly Tiers →`

6. **Fixed Monthly Service Tiers (`#pricing`, `#F5F5F5`) — STAGE 1 OF CORE FUNNEL:**
   - Centered dual-tone H2: *"Transparent **Fixed Monthly Service Tiers**"* + subtitle *"Zero hourly billing. Dedicated CPA & CFO pod. Scale up or adjust with 30 days' notice."*
   - **Interactive Controls Bar:**
     - **Billing Toggle:** `Monthly Retainer` vs `Quarterly Billing` *(crimson badge: `Save 10%`)*
     - **Interactive Tier Recommender:** Clean pill selector for Annual Revenue (`Under $1M` | `$1M – $5M` | `$5M+`) or Monthly Expenses that dynamically highlights the recommended tier card with a soft crimson ring & *"Recommended for your stage"* badge.
   - **3 Fixed Monthly Service Tier Cards (Equal-height responsive grid):**

     | Tier | Monthly Price | Quarterly Price (-10%) | Ideal For | Key Included Deliverables (Red-Check List) |
     | :--- | :--- | :--- | :--- | :--- |
     | **Bookkeeping Core** | `$950/mo` | `$855/mo` | Early-stage & lean businesses needing clean monthly financials | Monthly accrual bookkeeping; QuickBooks Online / Xero bank & credit card reconciliation; Monthly P&L, Balance Sheet & Cash Flow by **Day 10**; Dedicated Bookkeeper; Secure Client Document & Report Portal |
     | **Growth Bookkeeping + Tax** *(Most Popular — Crimson border & top pill)* | `$2,250/mo` | `$2,025/mo` | Growing SMBs ($1M–$5M) wanting books + proactive tax handled together | Everything in Core; Guaranteed **Day 5** monthly close; Quarterly tax strategy reviews & estimated tax vouchers; Annual Federal & State business tax return (1120/1120-S/1065); Payroll journal entries & AP/AR oversight; Dedicated CPA + Bookkeeper pod; Live KPI & Tax Vault in Portal |
     | **Fractional CFO Advisory** | `$4,800/mo` | `$4,320/mo` | Scaling & venture-backed companies needing executive finance leadership | Everything in Growth; Dedicated Fractional CFO; Rolling 13-week cash runway & 3-year driver-based model; Monthly executive board deck & 60-min strategy session; Fundraising / lender data room prep; Multi-entity consolidation & R&D tax coordination; Priority Slack & unlimited advisor messaging |

   - **Dual CTAs on Every Tier Card:**
     - Primary button: **`Book Discovery Call`** → navigates to `/book?tier=<slug>&billing=<monthly|quarterly>`
     - Secondary button: **`Start Retainer Now`** → navigates to `/retainer?tier=<slug>&billing=<monthly|quarterly>`
   - **Expandable Full Comparison Matrix & Fixed Add-Ons Drawer/Table:** Collapsible clean table comparing all 15+ deliverables across tiers, plus transparent optional add-ons (*Historical Catch-Up Cleanup* `$1,500 one-time`, *Multi-State Sales Tax Filing* `$350/mo`, *R&D Tax Credit Study* `$2,400 flat`).

7. **Why Founders Choose CFOFirmLab (`#FFFFFF`):**
   - Dual-tone H2 (*Smart Financial Operations with **CFOFirmLab***) + 3×2 grid of 6 crisp white value cards with blush icon tiles:
     1. *100% Fixed Monthly Fees*
     2. *CPA & Fractional CFO Led*
     3. *SOC-2 Style Portal Security*
     4. *Cloud-Native Tech Stack*
     5. *Guaranteed Day-5 Close*
     6. *Real-Time Reports & Vault*

8. **Service Pillar 1 — Bookkeeping & Monthly Close (`#F5F5F5`):**
   - Sticky floating pill sub-nav (`Bookkeeping | Tax Strategy | Fractional CFO`) smoothly scrolling between pillars.
   - Left: Dual-tone H2, 4 red-check bullets, dual pill CTAs (`See Bookkeeping Tiers`, `Book Discovery Call`).
   - Right: Signature framed `cpa-bookkeeper.jpg` with rounded `#EDF2F7` backdrop, bottom-left notch with red CFOFirmLab mark, and floating metric badges (`Day 5 Close`, `99.9% Accuracy`).

9. **Service Pillar 2 — Tax Strategy & Industries Served (`#FFFFFF`):**
   - Reversed split: Left framed visual / tax savings breakdown card; Right copy + 3 red-check bullets + **3×2 white industry chip grid** (`SaaS & Tech`, `E-Commerce`, `Agencies`, `Healthcare`, `Professional Services`, `Real Estate`) + dual CTAs.

10. **Service Pillar 3 — Fractional CFO & Live Portal Preview (`#F5F5F5`):**
    - Left: Fractional CFO executive scope + bullets + dual CTAs (`Explore Demo Portal`, `Book CFO Scope Call`).
    - Right: Crisp interactive **Live Mini-Preview Card** of the CFOFirmLab Client Portal showing real KPI sparklines, runway indicator, and a button to launch the full interactive portal (`/portal`).

11. **Floating Crimson Discovery Call Banner (Bridging Panel):**
    - Rounded crimson gradient photo-overlay banner (`#DB261E` gradient over `cfo-consultation.jpg`).
    - Left: White `Baloo 2` H2 (*Book Your Free **30-Minute Financial Diagnostic***), white subcopy, inverted white pill CTA (`Schedule Discovery Call →` → `/book`) + ghost pill (`Jump to Retainer →` → `/retainer`).
    - Right: 2 stacked crisp white session cards:
      - *Financial Health & Tier Fit Call (30 min · Free)*
      - *Fractional CFO & Tax Architecture Review (45 min · Free)*

12. **How It Works (4-Step Visual Journey) + Overlapping Accounting Stack Marquee (`#FFFFFF`):**
    - Left: Rounded `cfo-consultation.jpg` editorial card; Right: Clear 4-step numbered walkthrough (`1. Pick Your Fixed Tier` → `2. 30-Min Discovery Call` → `3. Activate Monthly Retainer` → `4. Access Your Live Portal`) + CTA.
    - **Overlapping Floating White Marquee Card** anchored across the lower edge showcasing crisp vector badges for integrated platforms: `QuickBooks Online`, `Xero`, `Stripe`, `Gusto`, `Rippling`, `Ramp`, `Brex`, `Bill.com`, `NetSuite`, `Carta`.

13. **Client Testimonials Carousel (`#F5F5F5`):**
    - 3-column visible interactive carousel of 6 realistic client reviews from Founders/COOs across SaaS, E-Commerce, Agencies, and Healthcare—with circular red outline initials/avatars, company & active CFOFirmLab tier tag, prev/next buttons, and pill pagination dots.

14. **FAQ Accordion (`#FFFFFF`) + Floating Bottom CTA Banner + Curved Airy White Footer:**
    - **FAQ Section:** 1/3 left sticky intro (*Frequently Asked **Questions*** + `Book a Quick Call` CTA) and 2/3 right 7 `#F5F5F5` rounded accordion items (expanded item title turns `#DB261E` crimson with up chevron). Cover: fixed pricing guarantees, switching from a current CPA, onboarding speed, tax return inclusion, portal security, what happens on the discovery call, and 30-day cancellation flexibility.
    - **Floating Crimson Bottom CTA Banner:** Oversized subtle white watermark of the CFOFirmLab arrow mark, dual-tone white headline (*Ready for Clean Books, Smarter Taxes & Real CFO Visibility?*), white pill (`Book Discovery Call`) + ghost pill (`Explore Demo Portal`).
    - **Curved Pre-Footer & Airy White Footer (`#FFFFFF`):** Smooth curved top transition out of `#F5F5F5`. 3 zones separated by hairline vertical dividers: (1) CFOFirmLab logo, CPA Advisory credentials badge with red check, social icons; (2) Offices (New York · Austin · Remote Nationwide) + advisor email/phone; (3) 3 navigation columns (`Services`, `Client Funnel` [Pricing Tiers, Discovery Booking, Retainer Checkout, Client Portal], `Resources`), bottom hairline + copyright & Terms/Privacy links.

---

## 4. Interactive 4-Stage Funnel Specification (Routes & Workflows)

All funnel pages (`/book`, `/retainer`, `/portal/login`) share a **clean light `#F5F5F5` canvas**, crisp `#FFFFFF` `16–18px` rounded cards, `#2E434D` slate headings, `#DB261E` crimson accents, and a **top horizontal 4-Step Progress Stepper** (`1. Fixed Tier` → `2. Discovery Call` → `3. Retainer Payment` → `4. Client Portal`) so the user always sees where they are in the business journey.

### Stage 2: Discovery Call Booking (`/book`)
- **Context Handoff:** Reads `?tier=` and `?billing=` query parameters (defaults to `growth` / `monthly`), allowing the user to switch tiers right on the page without losing form data.
- **2-Column Layout:**
  - **Left Column (Summary & Trust):** Selected fixed monthly tier recap (price, billing cadence, top 4 deliverables, "Change Tier" dropdown), Lead Advisor card (*Elena Vance, CPA & Lead Fractional CFO* with avatar, CPA credential badge, and 30-min call agenda: *Review current books → Identify tax & cash gaps → Confirm exact fixed-fee scope*), plus "Zero obligation" trust badge.
  - **Right Column (Interactive Scheduler + Intake Form):**
    1. **Date Picker:** Interactive selectable grid of the next 10 upcoming business days (skipping weekends), showing slot availability count per day.
    2. **Time Slot Grid & Timezone Selector:** Selectable time pills (`09:00 AM`, `10:30 AM`, `01:00 PM`, `02:30 PM`, `04:00 PM`) with timezone switcher (`EST`, `CST`, `PST`, `UTC`). Slots already booked in the backend are visually disabled!
    3. **Business Intake Form (Validated):**
       - Full Name, Work Email, Company Name, Phone (optional)
       - Entity Type (`LLC`, `S-Corp`, `C-Corp`, `Partnership`, `Sole Prop`)
       - Annual Revenue (`<$500K`, `$500K–$1M`, `$1M–$5M`, `$5M–$15M`, `$15M+`)
       - Current Accounting Software (`QuickBooks Online`, `Xero`, `Spreadsheets / None`, `NetSuite`, `Other`)
       - Primary Goals (multi-select pills: `Clean Monthly Books`, `Lower Tax Bill`, `Cash Runway & Forecasting`, `Fundraising / Board Deck`, `Catch-Up Cleanup`)
       - Optional Notes textarea
- **Submission & Confirmation State:**
  - Calls `POST /api/bookings`.
  - Transitions smoothly into a **Booking Confirmed View** displaying:
    - Reference ID (e.g., `CFO-CALL-8421`), formatted Date/Time/Timezone, simulated Zoom meeting link, selected tier summary.
    - Real **Download Calendar Invite (`.ics`)** button (`GET /api/bookings/:id/ics`).
    - Prominent crimson CTA: **`Ready to Lock In Your Team? Proceed to Retainer Payment →`** (passes `bookingId`, `tier`, `billing`, `name`, `email`, `company`, `entityType` straight into `/retainer` so the user doesn't retype anything!).

### Stage 3: Retainer Payment & Engagement Onboarding (`/retainer`)
- **Context Handoff:** Auto-populates company/contact/tier details when arriving from `/book` or directly from any tier card on `/#pricing`.
- **2-Column Layout:**
  - **Left Column (Configuration, Engagement Letter & Payment):**
    1. **Tier & Billing Selector:** Switch between `Bookkeeping Core`, `Growth Bookkeeping + Tax`, and `Fractional CFO Advisory` + toggle `Monthly` vs `Quarterly (-10%)`.
    2. **Optional Fixed-Fee Add-Ons (Checkboxes):**
       - `Historical Catch-Up Bookkeeping Cleanup (+$1,500 one-time)`
       - `Multi-State Sales Tax Compliance (+$350/mo)`
       - `R&D Tax Credit Assessment (+$2,400 one-time)`
    3. **Company & Portal Account Details:** Full Name, Work Email (becomes Portal login email), Company Name, Entity Type, Portal Password (for accessing their newly provisioned Client Portal).
    4. **Digital Engagement Agreement & E-Signature:**
       - Scrollable concise Fixed-Fee Retainer Scope summary (Day-5/10 Close SLA, confidentiality, 30-day cancellation terms).
       - Required checkbox (`I agree to the CFOFirmLab Fixed-Fee Engagement Letter`) + typed **E-Signature** input showing live signature preview & current date stamp.
    5. **Retainer Payment Checkout:**
       - Payment method tabs: **ACH Bank Transfer (0% Processing Fee — Recommended)** vs **Corporate / Credit Card**.
       - Validated formatted inputs (ACH Routing # / Account # / Account Holder OR Card Number / Expiry / CVC / Billing ZIP) + clear pill badge: `Sandbox Retainer Checkout — No Real Charge · Instant Portal Activation`.
  - **Right Column (Sticky Order & Billing Breakdown):**
    - Selected Tier & Monthly Rate, Quarterly Discount (if enabled), Selected Add-Ons, **Due Today** total, **Recurring Retainer** schedule, next billing date, and 3 trust guarantees (*Fixed fee guarantee*, *Dedicated CPA pod assigned within 24h*, *Instant Client Portal provisioning*).
- **Submission & Auto-Provisioning (`POST /api/retainers`):**
  - Creates a real client record, active subscription, paid first invoice, signed engagement timestamp, starter onboarding document requests, and starter financial reports in the backend DB.
  - Displays a crisp **Retainer Activated Celebration Card** with Invoice ID, downloadable/printable **Retainer Receipt**, and one-click primary CTA: **`Enter Your Client Document & Report Portal →`** (auto-authenticated into `/portal` as that exact client!).

### Stage 4: Client Document & Report Portal (`/portal`)
- **Authentication & Instant Demo Access (`/portal/login`):**
  - Clean bright login page styled identically to CFOFirmLab's brand (`#FFFFFF` card on `#F5F5F5` canvas, crimson CTAs).
  - Supports signing in with any account newly created via `/retainer` **OR** clicking a prominent **`Explore Live Demo Workspace (Apex Studio LLC — Fractional CFO)`** button for instant 1-click access to a richly populated client portal!
- **Portal Shell (Crisp Light Advisory Workspace — NOT Dark Mode):**
  - Sticky white top bar (`#FFFFFF`, `1px solid #E9EBED`) with CFOFirmLab brand mark, client company name + entity badge, active tier pill (`Fractional CFO Advisory`), quick button to return to marketing site, and Sign Out button.
  - Clean responsive navigation sidebar/tabs with crimson active states (`#FFF0F2` bg + `#DB261E` text/bar):
    1. **Overview**
    2. **Financial Reports**
    3. **Document Vault** *(with badge count of open advisor requests)*
    4. **Close & Tax Tracker**
    5. **Retainer & Billing**
    6. **Advisor Messages**

#### Detailed Portal Modules
1. **Overview Tab:**
   - **Active Retainer & Advisory Pod Header Strip:** Crisp white card with subtle left crimson accent bar showing Active Tier, Monthly Retainer amount, Next Close Target (`Day 5`), and Assigned Pod (*Elena Vance, CPA — Fractional CFO* · *Marcus Chen, CPA — Tax Lead* · *Priya Nair — Senior Bookkeeper*) + `Book Advisor Call` button.
   - **4 Executive Financial KPI Cards:**
     - *Monthly Revenue* (e.g., `$184,500`, `+12.4% MoM`)
     - *Net Operating Income* (e.g., `$48,200`, `26.1% Net Margin`)
     - *Cash Balance & Runway* (e.g., `$642,800`, `18.4 Months Runway`)
     - *Quarterly Tax Reserve* (e.g., `$31,400`, `On Track for Q4 Est.`)
   - **Interactive Financial Charts (`recharts`):**
     - **Revenue vs. Operating Expenses & Net Profit** (6M / 12M toggleable bar + line chart using `#101E32` navy, `#94A3B8` slate, and `#DB261E` crimson).
     - **Expense Category Breakdown** (Payroll, SaaS & Infra, Marketing, Ops & Legal, Tax Reserve).
   - **Open Document Requests Quick Panel** + **Recent Published Reports Quick List**.

2. **Financial Reports Tab:**
   - Search input + Category filter pills (`All`, `Monthly Close`, `Tax Filings`, `Cash Flow`, `CFO Board Deck`).
   - Clean cards/table of published reports (e.g., *Nov 2026 Monthly Financial Package (P&L + Balance Sheet)*, *Q4 2026 Federal & State Tax Projection*, *13-Week Cash Runway Forecast*, *Board Financial Deck — Q4 Review*, *2025 Federal Tax Return (Form 1120-S)*).
   - **Interactive Report Viewer Modal:** Clicking `View Report` renders the real structured financial statement inside a crisp modal (multi-row P&L with Revenue, COGS, Gross Margin, OpEx, EBITDA, Net Income + Prior Month & Variance % columns; OR Tax Summary breakdown) with a **`Print / Save PDF`** button.
   - **Real CSV Download:** Clicking `Download CSV` hits `GET /api/portal/reports/:id/csv` and downloads a real `.csv` financial statement file.

3. **Document Vault Tab (Real File Uploads & Downloads):**
   - **Advisor Document Requests Banner:** Soft blush `#FFF0F2` border card listing active CPA requests (e.g., *December Chase Business Checking Statement*, *Q4 Contractor W-9 Forms*). Clicking **`Upload for Request`** pre-selects that request and category in the upload modal/dropzone—completing the upload automatically flips the request status to `Submitted`!
   - **Drag-and-Drop / Click File Uploader:** Supports real file selection (`.pdf`, `.csv`, `.xlsx`, `.png`, `.jpg`, `.docx`, `.txt`), Category dropdown (`Bank Statements`, `Receipts & Invoices`, `Tax Returns`, `Payroll`, `Corporate Docs`), Tax Year selector (`2026`, `2025`, `2024`), optional note. Uploads via `POST /api/portal/documents` (`multipart/form-data`) and saves files physically in `server/uploads/`.
   - **Vault Directory Table:** Filter by category/year + search by filename. Displays filename, category pill, uploaded by (`You` vs `CFOFirmLab CPA`), date, file size, status badge (`Verified`, `Under Review`, `Action Required`), real **`Download`** button (`GET /api/portal/documents/:id/download`), and **`Delete`** button (`DELETE /api/portal/documents/:id`).

4. **Close & Tax Tracker Tab:**
   - **Monthly Close Progress (Day 1 → Day 5):** Visual progress bar + 5 step rows (*Bank & Card Feeds Synced* → *Payroll & Accruals Posted* → *AP/AR & Stripe Reconciliation* → *CPA Quality Review* → *Monthly Financial Package Published*) with completion dates, owner, and interactive status notes.
   - **Tax & Compliance Calendar:** Upcoming federal/state filing milestones (*Q4 Estimated Tax Voucher*, *1099-NEC Contractor Filings*, *Annual S-Corp / C-Corp Tax Return*, *State Franchise Tax*) with due dates, estimated amounts, and readiness statuses.

5. **Retainer & Billing Tab:**
   - Active fixed monthly plan card with included deliverables summary, billing frequency, payment method on file (`ACH Checking •••• 4821` or `Visa •••• 4242`), and next billing date.
   - **Interactive Plan Upgrade / Change Tier Drawer:** Lets the client switch tiers (`Bookkeeping Core` ↔ `Growth Bookkeeping + Tax` ↔ `Fractional CFO Advisory`) or billing cycle, persisted immediately via `PATCH /api/portal/retainer`.
   - **Invoice History Table:** Paid monthly retainer invoices with invoice numbers, dates, amounts, status pills (`Paid`), and real printable/downloadable **Invoice Receipt Modal**.

6. **Advisor Messages Tab:**
   - Clean threaded messaging panel with the assigned CFOFirmLab pod.
   - Filter or tag new messages by topic (`Bookkeeping`, `Tax Strategy`, `CFO Advisory`, `Billing`).
   - Sending a message (`POST /api/portal/messages`) persists it to the database and optionally triggers a helpful, realistic automated acknowledgement from the assigned advisor when appropriate so the thread feels alive.

---

## 5. Technical Architecture, Backend API & Data Schema

### Recommended Stack
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4 + `react-router-dom` + `recharts` + `lucide-react`
- **Backend:** Node.js + Express + `cors` + `multer` (`server/index.mjs`)
- **Persistence:** Clean local JSON database (`server/data/db.json`, auto-initialized with realistic seed data if absent, atomic writes) + local file storage (`server/uploads/`). *(Zero external database installation required — works out of the box immediately.)*
- **Dev & Prod Execution:**
  - `npm run dev`: runs Express API on `:4001` and Vite dev server on `:5173` (proxying `/api` and `/uploads` to `:4001`).
  - `npm run build` + `npm start`: Express serves both `/api/*` and the compiled `dist/` SPA cleanly on `:4001`.

### REST API Endpoints
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/tiers` | Returns the 3 fixed monthly tiers, add-ons, and comparison matrix |
| `GET` | `/api/bookings/slots?date=YYYY-MM-DD` | Returns available & already-booked slots for a given date |
| `POST` | `/api/bookings` | Creates a discovery call booking, returns booking ID & Zoom details |
| `GET` | `/api/bookings/:id/ics` | Generates and downloads a valid `.ics` calendar invite file |
| `POST` | `/api/retainers` | Processes retainer checkout + e-signature, creates invoice, and auto-provisions a Client Portal account + starter workspace; returns session token & receipt |
| `POST` | `/api/auth/login` | Authenticates client portal user by email/password |
| `POST` | `/api/auth/demo` | Authenticates instant demo workspace (`Apex Studio LLC`) |
| `GET` | `/api/portal/overview` | Returns authenticated client profile, active retainer, advisory pod, KPIs, 12-month chart series, expense breakdown, close steps, and tax calendar |
| `GET` | `/api/portal/reports` | Lists financial reports for the authenticated client |
| `GET` | `/api/portal/reports/:id/csv` | Downloads a real `.csv` file for the selected financial report |
| `GET` | `/api/portal/documents` | Lists client documents and open advisor document requests |
| `POST` | `/api/portal/documents` | Accepts `multipart/form-data` upload, saves file to `server/uploads/`, updates matching document request if provided |
| `GET` | `/api/portal/documents/:id/download` | Streams/downloads the uploaded or seeded document file |
| `DELETE` | `/api/portal/documents/:id` | Deletes a client-uploaded document |
| `PATCH` | `/api/portal/retainer` | Updates active service tier or billing cadence + appends adjustment note |
| `GET` | `/api/portal/messages` | Returns threaded advisor messages |
| `POST` | `/api/portal/messages` | Appends a new client message (persisted to DB) |

### Pre-Seeded Demo Client Data (`Apex Studio LLC`)
Pre-seed the database with a rich, realistic demo account (`demo@apexstudio.io` / `cfofirmlab2026`, also reachable via 1-click Demo button):
- **Company:** Apex Studio LLC (S-Corp · Digital Product Agency · 22 employees)
- **Active Tier:** Fractional CFO Advisory (`$4,800/mo`)
- **Financial Series:** 12 months of cohesive Revenue (`$132K → $184.5K`), Operating Expenses, Net Income, Cash Balance (`$642.8K`), and Expense Breakdown.
- **Reports:** 6 detailed reports with real line-item tables (Nov 2026 P&L + Balance Sheet, Oct 2026 Close Package, Q4 Tax Projection, 13-Week Cash Runway Model, Q4 Board Deck, 2025 Form 1120-S Summary).
- **Documents:** 6 pre-seeded downloadable sample documents (generated as real starter `.txt`/`.csv`/`.pdf` files in `server/uploads/` so every download button actually downloads a real file!) + 2 open CPA document requests.
- **Invoices:** 4 historical paid monthly retainer invoices.
- **Messages:** 3 realistic messages from Elena Vance (CFO) & Marcus Chen (Tax CPA).

---

## 6. Build Execution & Verification Checklist

Before declaring completion, run and verify every item below:

1. **Code Quality & Build Integrity:**
   - Run `npm run typecheck` (`tsc --noEmit`) with zero TypeScript errors.
   - Run `npm run build` (`vite build`) with zero build errors or broken asset imports.
2. **Visual Brand Fidelity Check (Live Browser Verification):**
   - Confirm `#FFFFFF` / `#F5F5F5` light alternating sections, `#DB261E` crimson accents, `#101E32` navy hero headlines, `#2E434D` dual-tone `Baloo 2` H2s, curved hero bottom edge (`56px`), floating 4-stage dock, 3 bridging crimson panels, notched editorial advisor frames, and airy white footer.
   - Confirm all 3 custom-generated editorial images render crisply with zero broken icons/images and clean responsive layout on both desktop (`1440px`) and mobile (`390px`).
3. **End-to-End 4-Stage Funnel Verification (Live Browser Walkthrough):**
   - **Stage 1:** Toggle Monthly vs Quarterly (-10%) pricing, test the Revenue Tier Recommender, expand the comparison matrix, and click **`Book Discovery Call`** on the *Growth Bookkeeping + Tax* tier.
   - **Stage 2:** Confirm `/book` pre-selects *Growth Bookkeeping + Tax*, pick a date & time slot, submit business intake, verify booking confirmation + `.ics` download link, and click **`Proceed to Retainer Payment →`**.
   - **Stage 3:** Confirm `/retainer` carries over contact/company/tier info, toggle an add-on, sign the digital engagement agreement, submit ACH/Card sandbox payment, and verify instant activation + transition into `/portal`.
   - **Stage 4:** Verify newly provisioned client portal loads cleanly; then also test the **Demo Workspace (`Apex Studio LLC`)**: verify KPI charts render, open an interactive Financial Report modal + test CSV download, upload a real file to fulfill a CPA Document Request (verify it persists on page reload and downloads cleanly), test switching tiers in Retainer & Billing, and send an Advisor Message.
4. **Clean Handoff Summary:** Present clear local run commands (`npm install`, `npm run dev`), demo credentials, and a concise walkthrough of all 4 implemented stages.

