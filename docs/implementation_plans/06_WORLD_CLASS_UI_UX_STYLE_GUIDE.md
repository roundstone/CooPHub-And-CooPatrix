# 06. World-Class UI/UX Style, Visual Craft & Anti-Generic Design Guide

**Document Purpose**: Serve as the **definitive visual, typographic, spatial, and interaction bible** for building all 238 screens, flows, and printable templates of **CooPHuB & Coopatrix**.

> **CORE MANDATE**: CooPHuB & Coopatrix must NEVER look like an "AI-generated template", a raw `shadcn/ui` starter, or a developer debug harness. Every screen must feel like a **world-class, bespoke financial and sovereign operating system**—crafted with the visual authority of **Mercury, Stripe, Wise, and Paystack**, the spatial precision of **Linear**, and a subtle, dignified **Pan-African institutional heritage**.

---

## 1. The "Anti-AI-Slop" Manifesto (10 Strict Prohibitions)

Every engineer and AI agent working on `apps/web` must enforce these 10 prohibitions without exception:

1. **NO Developer/Spec Debug Clutter in the Production UI**:
   - **NEVER** render specification codes (`SH-01`, `EN-01..14`, `14 Screens`), state simulator buttons (`Test SH-04 States: Live Data | Empty Chart | Loading`), or "Quick Role Persona Selector (Evaluation Mode)" boxes inside the primary user interface, page headers, or navigation sidebar.
   - **Rule**: All evaluation/testing controls (switching among the 17 personas, toggling simulated `Loading`/`Empty`/`Error` states, and viewing the active Screen ID) live exclusively inside a sleek, collapsible **`<DevInspectorDock />`** floating pill at the bottom-end corner (`⌘.`). The main canvas must look 100% like a live production system.
2. **NO Decorative Icons Next to Every Card Title or Section Heading**:
   - AI-generated apps put a colored Lucide icon (`<BarChart3 className="text-primary" />`) next to every `CardTitle` and section heading. This creates visual noise and cheapens the hierarchy.
   - **Rule**: Section titles and card headings use **pure typographic hierarchy** (weight, tracking, and subtle overline eyebrows). Icons are reserved strictly for primary navigation items, actionable toolbar buttons, input prefix affordances, and empty-state illustrations.
3. **NO "Box-in-a-Box-in-a-Box" Card Sprawl**:
   - Wrapping every metric, filter bar, and list item in separate rounded-xl cards with thick borders creates a cluttered grid of boxes.
   - **Rule**: Group related KPI metrics into a **Unified Architectural Ledger Strip**—a single elevated surface divided by crisp `1px` internal hairlines (`divide-y sm:divide-y-0 sm:divide-x divide-border`). Group table toolbars directly into the top header of the data table surface rather than floating a separate filter card above the table.
4. **NO Cramped Top Bars Filled with 4–6 `<Select>` Dropdowns**:
   - Jamming Country dropdown, State dropdown, Role dropdown, Language dropdown, and Platform toggles side-by-side in the top bar looks chaotic.
   - **Rule**: The Top Command Bar (`56px` height) has three clean zones:
     - **Start**: Breadcrumb + a single unified **Jurisdiction & Context Pill** (e.g., `Nigeria · Lagos State` or `Unity Multipurpose · Head Office`) that opens a structured popover when clicked.
     - **Center**: Sleek Command Search trigger (`⌘K — Search records, control numbers, or jump to module...`).
     - **End**: Minimal status pills (Sync dot, Locale code `EN / AR`, Notification Bell with subtle badge, and User Avatar Popover).
5. **NO Unloaded System Font Fallbacks**:
   - Writing `--font-sans: "Plus Jakarta Sans"` in CSS without loading the font via `next/font/google` causes the browser to render `Arial` or `system-ui`, destroying typographic character.
   - **Rule**: Load **`Plus Jakarta Sans`** (UI & Data), **`Instrument Serif`** / **`Fraunces`** (Editorial & Ceremonial Display), and **`JetBrains Mono`** (Financial & Control Numerals) via `next/font/google` in `src/app/layout.tsx` and bind their CSS variables on `<html>`.
6. **NO Default Unstyled Recharts**:
   - Never use default Recharts `<Tooltip />`, default `<Legend />`, or harsh primary-color bars with heavy grid lines.
   - **Rule**: Charts must use horizontal-only ultra-faint dashed grid lines (`stroke="var(--border)" strokeDasharray="3 3" vertical={false}`), axis ticks with `axisLine={false} tickLine={false}`, custom SVG `<linearGradient>` fills, and a custom glassmorphic tooltip card showing tabular currency/counts.
7. **NO Generic Centered-Card Login Pages**:
   - Auth and public pages (`SH-01`, `SH-02`, `RG-01`, `CE-07`) must use the **Full-Bleed Editorial Split-Canvas Layout** (45% focused form canvas on an alabaster surface + 55% deep architectural vault panel with subtle African geometric lattice SVG art, editorial serif headlines, and live glassmorphic telemetry preview).
8. **NO Harsh Pure-Black Borders or Flat Buttons**:
   - Use subtle hairline borders (`oklch(0.91 0.008 165)` in light mode, `oklch(0.26 0.015 165)` in dark mode), subtle top-edge inner highlights (`shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)]`) on primary buttons, and layered ambient shadows (`0 1px 2px rgba(15,23,42,0.03), 0 4px 12px -2px rgba(15,23,42,0.04)`).
9. **NO Raw Screaming Uppercase Status Pills**:
   - Instead of bulky neon badges (`VERIFIED_2ND_DB`), use refined **Dot-Indicator Status Pills**: a `6px` glowing status dot + human-readable sentence-case label (`Verified Register`, `Awaiting CAO Review`, `Escalated · 4d Overdue`) with subtle tinted backgrounds and `1px` translucent borders.
10. **NO Unbalanced Text Wrapping**:
    - Apply `text-wrap: balance` on all headings (`h1`–`h4`) and `text-wrap: pretty` on body copy, descriptions, and empty states. Keep prose measure between `55ch` and `72ch`.

---

## 2. Visual Identity & Aesthetic Direction: *"Sovereign Vault & Pan-African Modernism"*

### 2.1 Aesthetic Reference Benchmarks
- **Mercury & Wise**: Effortless financial clarity, calm warm-stone canvases, crisp tabular numbers, hairline metric strips, and zero visual clutter.
- **Stripe Dashboard & Paystack**: Authoritative payment and ledger timelines, split-pane inspection drawers, and high-trust status badges.
- **Linear**: Keyboard-first ergonomics (`⌘K`), ultra-crisp `1px` borders, subtle surface elevation steps, and distraction-free navigation.
- **Pan-African Institutional Heritage**: Subtle geometric SVG vector motifs inspired by woven agricultural baskets and sovereign guilloche currency linework—used with extreme restraint (3%–6% opacity) on dark hero panels, sidebar headers, and ceremonial certificates.

### 2.2 Dual-Platform Color Architecture (Refined Palette)

| Surface / Token | **CooPHuB** (Regulator & Funding Portal) | **Coopatrix** (Cooperative Operating System) |
| :--- | :--- | :--- |
| **App Canvas (`--background`)** | Warm Alabaster Stone `#F6F8F7` (`oklch(0.978 0.004 165)`) | Warm Alabaster Ivory `#F7F7F5` (`oklch(0.978 0.003 95)`) |
| **Elevated Surface (`--card`)** | Pure Crisp White `#FFFFFF` with `1px` warm border `#E4EAE7` | Pure Crisp White `#FFFFFF` with `1px` stone border `#E6E6E2` |
| **Subtle Inset (`--card-subtle`)** | Soft Sage Stone `#EFF3F1` (`oklch(0.962 0.007 165)`) | Soft Warm Stone `#F1F2EFEA` (`oklch(0.962 0.005 120)`) |
| **Primary Interactive (`--primary`)** | **Sovereign Emerald** `#047857` (`oklch(0.51 0.13 163)`) | **Savannah Deep Teal** `#0F766E` (`oklch(0.51 0.10 185)`) |
| **Deep Vault Surface (`--sidebar-bg`)** | **Obsidian Forest** `#051F18` (`oklch(0.20 0.04 165)`) | **Obsidian Lagoon** `#062022` (`oklch(0.20 0.035 190)`) |
| **Ceremonial Gold (`--accent-gold`)** | **Sovereign Harvest Gold** `#C67D0A` (`oklch(0.64 0.15 70)`) | **Sovereign Harvest Gold** `#C67D0A` (`oklch(0.64 0.15 70)`) |

---

## 3. Typography & Optical Hierarchy

Loaded via `next/font/google` in `src/app/layout.tsx`:
1. **`--font-sans` (`Plus Jakarta Sans`)**:
   - **Overline / Eyebrow Label**: `11px` (`0.6875rem`), `font-semibold`, `uppercase`, `tracking-[0.08em]`, `text-muted-foreground`.
   - **Body / Table Cell / Input**: `13.5px`–`14px`, `font-normal` (`400`) or `font-medium` (`500`), `leading-relaxed`.
   - **Section Heading (`H2`)**: `16px` (`1rem`), `font-semibold` (`600`), `tracking-[-0.015em]`, `text-balance`.
   - **Screen Title (`H1`)**: `22px`–`26px`, `font-bold` (`700`), `tracking-[-0.025em]`, `text-balance`.
2. **`--font-serif` (`Fraunces`)**:
   - Used for **Editorial Hero Headlines** on `SH-01`/`SH-02`/`RG-01` and **Official Ceremonial Headers** on Certificates (`CE-03`, `CE-07`), De-registration Notices (`RG-18`), and Board Letters (`MB-06`).
3. **`--font-mono` (`JetBrains Mono`)**:
   - Applied via `.font-tabular` (`font-variant-numeric: tabular-nums; letter-spacing: -0.02em`).
   - Mandatory for all currency figures, KPI metrics, control/serial numbers, membership numbers, BVN, dates, and TAT countdown timers.

---

## 4. The 5 Master Screen Archetypes & Layout Templates

Every one of the 238 screens in CooPHuB and Coopatrix maps to one of these 5 standardized architectural templates:

### Archetype A: Editorial Split-Canvas Auth & Public Portal (`SH-01`, `SH-02`, `RG-01`, `CE-07`)
- **Structure**: Full-viewport (`min-h-dvh`) 2-column grid (`lg:grid-cols-12`), zero top-bar chrome.
- **Start Column (`lg:col-span-5`)**:
  - Top: Clean Africoopers emblem + subtle segmented portal pill (`CooPHuB` / `Coopatrix`).
  - Center (`max-w-[400px] mx-auto`): Editorial title, concise subtitle, high-craft form inputs (`h-10`, subtle inset focus transitions), primary action button with specular top highlight, and clean secondary recovery links.
  - Bottom: Minimalist inline language switcher (`English · Français · Kiswahili · العربية · Hausa · Yorùbá · Igbo`).
- **End Column (`lg:col-span-7`, hidden on small mobile)**:
  - Deep Obsidian-Emerald (`CooPHuB`) or Obsidian-Teal (`Coopatrix`) architectural vault canvas (`rounded-2xl m-3 p-10`) overlaid with a delicate geometric SVG grid pattern, editorial serif pull-quote, and a floating glassmorphic live registry & disbursement preview card.

### Archetype B: Executive Telemetry & Bento Ledger Dashboard (`SH-04`, `EN-01`, `CE-01`, `RG-10`, `CP-01`, `AS-08`, `GV-01`, `CS-01`, `MB-01`, `SC-01`, `FM-01`, `HR-01`)
- **Structure**:
  1. **Executive Header**: Jurisdiction overline (`NIGERIA · NATIONAL ROLLUP`), bold `H1` title, live status dot pill, and primary quick-action CTAs on the end.
  2. **Unified Bento KPI Ledger Strip**: A single `rounded-2xl border border-border bg-card shadow-2xs` container divided into 4 columns by `1px` hairlines (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border`). Each cell features an eyebrow label, large tabular metric (`28px`), trend delta pill, and subtle hover transition linking to the underlying register.
  3. **Primary Asymmetric Analytics Grid (`lg:grid-cols-12`)**:
     - `7 cols`: Primary comparative distribution chart with custom SVG gradient fills and clean header tabs.
     - `5 cols`: Secondary velocity/repayment area chart or live compliance countdown stack.
  4. **Bottom Operational Workbench (`lg:grid-cols-12`)**:
     - `7 cols`: Clean architectural module directory with subtle hover arrow micro-interactions.
     - `5 cols`: Live activity & notification stream with one-click deep links.

### Archetype C: High-Density Register, Inbox & Multi-Filter Ledger (`EN-02`, `EN-05`, `CE-02`, `RG-08`, `CP-08`, `CP-10`, `AS-04`, `MB-02`, `SC-03`, `SC-16`, `FM-06`, `HR-02`)
- **Structure**:
  1. **Page Header + Summary Pill Strip**: Quick filter tabs (`All Records (18,420)` | `Verified (16,895)` | `Pending Review (1,140)` | `Flagged / Escalated (47)`) integrated directly above the table surface.
  2. **Unified Table Surface**: Search input, faceted filter popovers, dynamic column toggles (`EN-10`), and a single consolidated **Export Dropdown (`PDF`, `Excel`, `Word`, `CSV`)** sit inside the table card's top bar—never in a separate floating card.
  3. **Rows**: High-contrast primary identifier column (tabular mono control/membership number + bold name), dot-indicator status pills, right-aligned tabular currency columns, and a clean row-action menu on the far end.

### Archetype D: Split-Pane Document, OCR & Maker-Checker Review Workbench (`EN-06`, `EN-08`, `RG-09`, `AS-05`, `MB-06`, `SC-17`, `FM-08`)
- **Structure**:
  1. **Sticky Decision Header**: Shows Applicant/Cooperative name, Control Number, current workflow stage badge, Turnaround Time (TAT) countdown pill, and sticky primary decision buttons (`Approve & Issue`, `Return for Correction`, `Flag Duplicate`, `Reject`).
  2. **50/50 Dual-Viewport Canvas**:
     - **Start Viewport**: Dark-slate document canvas with floating zoom/rotate/page pill controls and OCR confidence highlights.
     - **End Viewport**: Structured review form grouped into clean collapsible sections with inline discrepancy flags and the `<WorkflowStatusTimeline />` at the bottom.

### Archetype E: Focused Step-Wizard, High-Speed Teller/POS Terminal & Ceremonial Print Studio (`EN-04`, `EN-10`, `EN-11`, `RG-03..07`, `CP-11..16`, `SC-06`, `NF-29`, `CE-03`, `RG-18`)
- **Multi-Step Wizards**: Left/Start vertical progress rail (`240px`) + Center focused form canvas (`max-w-2xl`) + Sticky bottom action bar (`Save Offline Draft` + `Continue`).
- **Teller / POS Terminals**: Keyboard-first (`F2` barcode scan, `F4` post), instant member photo/signature verification card, visual **1:1 Loan-to-Savings Security Gauge**, and large numpad-friendly amount inputs.
- **Ceremonial Print Studio**: Realistic A4 paper sheet rendered on a warm stone backdrop with authentic vector guilloche border, watermark seal, dual QR + Code-128 Barcode, and one-click `Print`, `Download PDF`, and `Share` actions.

---

## 5. Component Micro-Craft Specifications

1. **Buttons**:
   - Primary buttons use a subtle vertical sheen and top-edge highlight: `bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.2)] hover:brightness-105 active:scale-[0.99] transition-all`.
2. **Inputs & Selects**:
   - `h-10` (`40px`) on forms, `h-9` (`36px`) in dense toolbars.
   - Crisp border `border-border/90 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.02)] focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15`.
3. **Status Badges**:
   - Always render with a `6px` semantic dot (`<span className="h-1.5 w-1.5 rounded-full bg-current" />`) and refined pill padding (`px-2.5 py-0.5 text-xs font-medium`).
4. **Floating Evaluator & Dev Inspector Dock (`<DevInspectorDock />`)**:
   - A compact dark glassmorphic pill fixed at `bottom-4 end-4 z-50` (`bg-slate-950/90 text-white backdrop-blur-md border border-white/15 rounded-full px-3.5 py-1.5 text-xs shadow-2xl`).
   - Clicking it expands a clean floating popover where evaluators can switch among all **17 Role Personas**, switch **Platform / Country / Cooperative Type**, inspect the active **Specification Screen ID**, or trigger **UI State Simulations (`Live`, `Loading`, `Empty`, `Error`, `No Access`)** without polluting a single pixel of the production interface.
