# 01. Brand Identity, Color System & UI/UX Design Specification

**Document Purpose**: Establish a distinctive, enterprise-grade Pan-African visual identity and UI/UX design system for **CooPHuB & Coopatrix** (owned by **Africoopers**). This specification directly addresses stakeholder feedback from the Sprint 1 review (*"the build is plain vanilla and would be hard to sell against competing products"*) by crafting a rich, authoritative, and culturally resonant visual language built on **Tailwind CSS v4** and **shadcn/ui**.

---

## 1. Brand Strategy & Audience Personas

### 1.1 The Brand Ethos: *"Sovereign Trust & Cooperative Prosperity"*
CooPHuB and Coopatrix operate at the intersection of **sovereign regulatory oversight**, **institutional banking/fintech**, and **grassroots agricultural & community commerce** across 34+ African nations.
The visual identity must simultaneously feel:
1. **Authoritative & Sovereign (for Regulators, Ministers, Apex Directors & International Donors)**: Clean geometric hierarchy, tamper-evident control numbers, executive telemetry dashboards, and high-trust institutional greens and golds.
2. **Fast & Error-Proof (for Data Clerks, CAOs, SACCO Tellers, Storekeepers & Cashiers)**: High-contrast surfaces, keyboard-first workflows, barcode/QR/biometric readiness, side-by-side OCR panels, and clear validation flags.
3. **Warm, Accessible & Dignified (for Primary Cooperators, Farmers, Artisans & Diaspora Users)**: Legible typography outdoors on mid-range mobile screens, unmistakable primary action buttons, intuitive visual status badges, and one-tap printable/shareable receipts and digital passbooks.

### 1.2 Dual-Platform Visual Harmony (One System, Two Context Accents)
Because users (such as Cooperative Trustees or Super Admins) may interact with both **CooPHuB** (the regulator & funding portal) and **Coopatrix** (the cooperative internal ERP), both share the same layout shell (`SH-03`), typography, and component architecture, but use **distinct Context Accent Palettes** so users always have instant spatial awareness of which platform they are operating in:

| Attribute | **CooPHuB** (Regulator & Funding Portal) | **Coopatrix** (Cooperative ERP & Operations) |
| :--- | :--- | :--- |
| **Persona Focus** | Government Regulators, CAOs, Apex Bodies (CFN), Donors/Funders | Primary Cooperatives, Unions, Federations, SACCO Tellers, Accountants, Members |
| **Primary Brand Hue** | **Sovereign Forest Emerald** (`#047857` / `#064E3B`) — symbolizes statutory authority, agricultural growth, and continental unity | **Savannah Deep Teal** (`#0F766E` / `#115E59`) — symbolizes operational precision, pooled liquidity, and modern enterprise banking |
| **Secondary Accent** | **Sovereign Gold / Harvest Amber** (`#D97706`) — used for Certificates, CooPay Escrow, and National Totals | **Terracotta Clay / Warm Ochre** (`#C2410C` / `#D97706`) — used for Member Passbooks, Dividends, Mart Hub, and Sector Workflows |
| **Sidebar Chrome** | Deep Emerald Obsidian (`#022C22`) with Emerald-400 active indicators | Deep Teal Slate (`#042F2E`) with Teal-400 & Amber active indicators |
| **Top Bar Context Pill** | Green Pill Badge: `CooPHuB · Regulatory & Funding Portal` | Teal/Gold Pill Badge: `Coopatrix · Cooperative Operating System` |

---

## 2. Color Palette & Semantic Tokens (Tailwind CSS v4 `@theme`)

### 2.1 Core Brand & Neutral Surfaces (Light & Dark Mode)

Instead of sterile pure white (`#FFFFFF`) or generic blue-gray that feels like an unstyled template, the surface palette uses **Warm Alabaster / Parchment Stone** in light mode (reducing eye strain for clerks and tellers during 8-hour shifts) and **Deep Carbon Obsidian** in dark mode.

| Token Name | Role / Usage | Light Mode Hex (`oklch`) | Dark Mode Hex (`oklch`) |
| :--- | :--- | :--- | :--- |
| `--background` | Main app canvas | `#F8FAF9` (`oklch(0.985 0.004 165)`) | `#090F0D` (`oklch(0.15 0.012 165)`) |
| `--foreground` | Primary body text | `#0F172A` (`oklch(0.20 0.02 255)`) | `#F1F5F9` (`oklch(0.96 0.01 255)`) |
| `--card` | Elevated cards, tables, form panels | `#FFFFFF` (`oklch(1.0 0 0)`) | `#111C18` (`oklch(0.21 0.015 165)`) |
| `--card-Subtle` | Secondary summary boxes, receipt backgrounds | `#F2F6F4` (`oklch(0.965 0.008 165)`) | `#172621` (`oklch(0.25 0.018 165)`) |
| `--primary` (CooPHuB) | Primary CTA buttons, active focus rings | `#059669` (`oklch(0.60 0.15 162)`) | `#10B981` (`oklch(0.69 0.16 162)`) |
| `--primary` (Coopatrix) | Primary CTA buttons in Coopatrix routes | `#0F766E` (`oklch(0.53 0.11 182)`) | `#14B8A6` (`oklch(0.70 0.13 182)`) |
| `--accent-gold` | Certificates, CooPay Escrow, Dividends, Badges | `#D97706` (`oklch(0.66 0.16 68)`) | `#F59E0B` (`oklch(0.76 0.17 72)`) |
| `--accent-terracotta` | Non-financial cooperatives, Mart Hub highlights | `#C2410C` (`oklch(0.56 0.17 42)`) | `#FB923C` (`oklch(0.75 0.16 48)`) |
| `--border` | Hairline card & table dividers | `#E2E8F0` (`oklch(0.92 0.01 255)`) | `#1E293B` (`oklch(0.28 0.02 255)`) |
| `--muted-foreground` | Secondary labels, captions, timestamps | `#475569` (`oklch(0.45 0.02 255)`) | `#94A3B8` (`oklch(0.70 0.02 255)`) |

### 2.2 Domain-Specific Semantic Status Tokens

Every workflow across all 15 modules uses a strict 6-state semantic color vocabulary so users can scan a table of 500 cooperatives or loans and understand status instantaneously:

1. **Verified / Approved / Active / Disbursed / Reconciled (`status-success`)**:
   - Background: `#ECFDF5` (`#064E3B/40` dark) | Border: `#A7F3D0` | Text/Dot: `#047857` (`#34D399` dark)
2. **In Review / Pending CAO / Maker-Checker Awaiting / Escrow Held / Due Soon (`status-warning`)**:
   - Background: `#FFFBEB` (`#78350F/40` dark) | Border: `#FDE68A` | Text/Dot: `#B45309` (`#FBBF24` dark)
3. **Escalated (TAT Exceeded) / Overdue / Rejected / Nullified Certificate / 1:1 Loan Block (`status-danger`)**:
   - Background: `#FFF1F2` (`#881337/40` dark) | Border: `#FECDD3` | Text/Dot: `#BE123C` (`#FB7185` dark)
4. **Submitted / Processing / OCR Running / En-Route to AMCU (`status-info`)**:
   - Background: `#F0F9FF` (`#0C4A6E/40` dark) | Border: `#BAE6FD` | Text/Dot: `#0369A1` (`#38BDF8` dark)
5. **Frozen 1st Database / Read-Only Archive / Past Member / Closed Period (`status-locked`)**:
   - Background: `#F1F5F9` (`#1E293B` dark) | Border: `#CBD5E1` | Text/Icon: `#475569` (`#94A3B8` dark) with a `Lock` icon prefix
6. **Draft / Saved Offline (Dexie IndexedDB Queue) (`status-offline`)**:
   - Background: `#F5F3FF` (`#4C1D95/40` dark) | Border: `#DDD6FE` | Text/Icon: `#6D28D9` (`#A78BFA` dark) with a `CloudOff` or `RefreshCw` icon prefix

---

## 3. Typography & Scannability System

### 3.1 Font Stack
- **Primary Sans (`--font-sans`)**: `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif`
  - Chosen for crisp geometric clarity at small table sizes (`13px`–`14px`) and comprehensive Latin diacritic coverage for **Yoruba** (`ẹ, ọ, ṣ`), **Hausa** (`ɓ, ɗ, ƙ`), **Igbo**, **French**, and **Swahili**.
- **Arabic RTL Sans (`--font-arabic`)**: `'Noto Sans Arabic', 'IBM Plex Sans Arabic', sans-serif`
  - Automatically activated via CSS `html[lang="ar"]` with adjusted line-height (`1.65`) for comfortable Arabic script legibility.
- **Financial & Control Monospace (`--font-mono`)**: `'JetBrains Mono', monospace` with `font-variant-numeric: tabular-nums`
  - **MANDATORY** on:
    - All currency amounts (`₦ 1,450,000.00`, `KSh 85,200.00`)
    - Certificate Serial Numbers & Alphanumeric Control Numbers (`CERT-NG-LA-2026-004829`)
    - Disbursement Control Numbers (`DSB-FGN-2026-8841`)
    - Membership & SACCO Account Numbers (`MB-HO-F-000142`, `SAV-001-09482`)
    - Cattle Ear-Tag & Ministry IDs (`NG-AGR-KT-88219`)
    - Turnaround Time (TAT) & Governance Countdowns (`14d : 06h : 22m`)
- **Institutional Display Serif (`--font-serif`)**: `'Fraunces', 'Playfair Display', Georgia, serif`
  - Used exclusively on official ceremonial headers: Registration Certificates (`CE-03`), Public Verification View (`CE-07`), De-registration Notices (`RG-18`), and Board Membership Approval Letters (`MB-06`).

### 3.2 Typographic Scale & Density Rules
- **Page Title (`H1`)**: `1.5rem` (`24px`), `font-bold`, `tracking-tight`
- **Section / Card Title (`H2`)**: `1.125rem` (`18px`), `font-semibold`
- **Table Header**: `0.75rem` (`12px`), `font-semibold`, `uppercase`, `tracking-wider`, `text-muted-foreground`
- **Table Cell / Form Input**: `0.875rem` (`14px`), `leading-snug`
- **KPI Metric Value**: `1.75rem` (`28px`), `font-bold`, `font-mono tabular-nums`

---

## 4. Layout Architecture & Navigation (`SH-03`)

### 4.1 The Unified Application Shell (`SH-03`)
The shell provides a calm, high-density workspace across desktop (`1440px+`), tablet (`768px–1024px`), and mobile field devices (`360px–430px`):

```text
+---------------------------------------------------------------------------------------------------+
| [Sidebar Toggle]  Breadcrumb: Nigeria > Lagos > Ikeja LGA          [Geo/Branch] [Lang] [Bell] [Me] |
+----------------------+----------------------------------------------------------------------------+
| AFRICOOPERS          |  PAGE HEADER: Title, Subtitle, Status Badge          [Secondary] [Primary] |
| [CooPHuB | Coopatrix]|----------------------------------------------------------------------------|
|----------------------|  [KPI Summary Strip / Filter Bar / Workflow Stepper]                       |
| * Home Dashboard     |                                                                            |
|                      |  +----------------------------------------------------------------------+  |
| REGISTRY &COVERY     |  |                                                                      |  |
| * Enumeration   (14) |  |   MAIN CONTENT WORKSPACE                                             |  |
| * Certification  (7) |  |   - Responsive DataTable with Dynamic Columns & Export Bar           |  |
| * Registration  (18) |  |   - Or Split-Pane Review Workbench (e.g. Side-by-Side OCR EN-06)     |  |
|                      |  |   - Or Multi-Step Form Wizard with Sticky Summary Rail               |  |
| FINANCE & COMPLIANCE |  |                                                                      |  |
| * CooPay        (22) |  +----------------------------------------------------------------------+  |
| * Annual Accts   (8) |                                                                            |
| * Governance     (7) |                                                                            |
|                      |                                                                            |
| SHARED & REPORTS     |                                                                            |
| * Report Builder     |                                                                            |
| * Administration     |                                                                            |
| * Help Centre        |                                                                            |
+----------------------+----------------------------------------------------------------------------+
```

### 4.2 Smart Context Switchers in the Top Bar
1. **Platform & Role Context Switcher**:
   - Allows authorized users (e.g., Super Admin or a Cooperative Admin submitting annual accounts on CooPHuB while running daily operations on Coopatrix) to switch between **CooPHuB** and **Coopatrix** or switch active Role Personas during testing/demoing.
2. **Geographic / Hierarchy Scope Switcher**:
   - **On CooPHuB**: Shows the user's active jurisdiction (`Continent -> Country -> State/Region -> LGA/Area Office`). National users can drill down into any State/LGA; State Directors are locked to their State and can filter by LGA; CAOs are locked to their assigned LGA.
   - **On Coopatrix**: Shows the active Cooperative Tier (`Confederation -> Federation -> Union -> Primary Cooperative -> Branch`). Users can switch between `Head Office` and sub-branches (or member primaries in a Union) seamlessly.
3. **7-Language & RTL Switcher (`SH-14`)**:
   - Instant dropdown showing `English`, `Français`, `Kiswahili`, `العربية (RTL)`, `Hausa`, `Yorùbá`, `Igbo`.
4. **Offline & Sync Telemetry Pill**:
   - Displays `Online · Synced` (green dot) or `Offline Mode · 3 Drafts Queued in IndexedDB` (purple badge with one-click sync drawer) for field enumerators and rural cooperative tellers.

---

## 5. Signature UX Patterns for Complex Domain Flows

To ensure the system feels **richer than any competing cooperative platform**, we standardize 7 signature UX patterns across the 238 screens:

### 5.1 Side-by-Side Split-Pane Document & OCR Workbench (`EN-06`, `RG-09`, `CP-08`, `AS-05`, `MB-06`)
Whenever a clerk, CAO, or director reviews an uploaded PDF/scan alongside structured data:
- **Desktop**: A resizable 50/50 split pane. The **Start Pane** embeds an interactive document/scan viewer (zoom, rotate, page flip, OCR confidence highlight badges); the **End Pane** renders the editable/reviewable form fields with yellow highlights on low-confidence OCR fields or discrepancy flags.
- **Mobile/Tablet**: Collapses into a sticky segmented tab bar (`[Form Data] | [Original Document (PDF)]`).

### 5.2 Real-Time Duplicate Detection & Side-by-Side Comparison (`EN-04`, `EN-08`, `EN-11`, `RG-01`, `MB-04`)
- As a user types a cooperative name, registration number, BVN, phone number, or member ID, a debounced check triggers an inline `<DuplicateWarningBanner />` if a fuzzy match is detected.
- Clicking **"Compare Matches"** opens a side-by-side diff table highlighting identical and conflicting fields in amber/red, allowing clerks to either `Merge / Link to Existing`, `Flag as Duplicate`, or `Confirm Distinct Record`.

### 5.3 Official Ceremonial Document Preview & PDF Engine (`CE-03`, `CE-07`, `RG-18`, `CP-09`, `MB-08`, `SC-11`, `HR-20`, `NF-11`, `NF-14`)
- Official outputs never look like plain web pages when printed. They render inside a realistic **A4 / Passbook Paper Frame** with subtle guilloche security border patterns, dynamic watermarks (`VALIDATED`, `FROZEN HISTORICAL RECORD`, or diagonal red `NULLIFIED — DE-REGISTERED`), high-resolution SVG QR code + Code-128 Barcode, digital signature blocks, and one-click `Print`, `Download Official PDF`, and `Share via WhatsApp / Email` actions.

### 5.4 Dynamic Schema & Query Engines (`EN-10` & `SH-17`)
- **Questionnaire Field Builder (`EN-10`)**: Features a 3-column studio layout — Field Palette on the start, Reorderable Form Canvas in the center, and Live Country/State Form & PDF Preview on the end.
- **Multi-Parameter Report & Query Builder (`SH-17`)**: Features an intuitive visual rule builder (`WHERE [Loan Type = Ordinary] AND [Outstanding Balance > ₦50,000] AND [Disbursed Date <= 2 Years Ago]`), dynamic column picker (including custom fields from `EN-10`), `Historical vs. Current vs. Projected` comparison toggle, and instant switch between TanStack DataTable and Recharts (`Bar`, `Stacked Area`, `Donut`, `Geographic Choropleth/Comparison`).

### 5.5 High-Speed Front-Office Teller & Supermarket POS Mode (`MB-09`, `SC-06`, `NF-29`, `NF-30`)
- Designed for speed: autofocused barcode/member-ID search bar (`F2` shortcut), instant member card with photo, signature specimen, current savings/loan ratio meter (visualizing the **1:1 loan-to-savings withdrawal threshold**), and keyboard-driven numpad entry.
- Includes a hardware-ready **Biometric Verification & Supervisor Key Override Modal** so teller/cashier workflows match real cooperative front-office operations.

### 5.6 Maker-Checker & High-Security OTP Authorisation Gates (`SH-06`, `CS-06`, `RG-16`, `SC-18`)
- Actions requiring dual control (activating a new branch administrator in `CS-06`, manager EFT disbursement in `SC-18`, or Director/Registrar phone OTP de-registration in `RG-16`) display a dedicated **Security Clearance Card** showing Maker details, Checker/Authoriser role requirements, countdown timer for 6-digit OTP entry, and immutable audit logging.

### 5.7 Turnaround Time (TAT) & Governance Countdown Badges (`AS-03`, `AS-04`, `GV-01`, `GV-04`, `GV-06`)
- Visual countdown pills that automatically shift color based on urgency:
  - `> 30 days left`: Emerald (`On Track · 42 days remaining`)
  - `1–30 days left`: Harvest Amber (`Due Soon · 12 days remaining`)
  - `Exceeded / Overdue`: Pulsing Crimson (`Escalated to Director · 5 days overdue`)
