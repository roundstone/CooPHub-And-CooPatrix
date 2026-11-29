# CooPHuB & Coopatrix — Master Frontend Implementation Plan

**Project**: CooPHuB (Regulator & Funding Platform) & Coopatrix (Cooperative ERP & Operations Platform)  
**Target Directory**: `apps/web`  
**Specification Baseline**: `CooPHuB_Coopatrix_Requirements_Specification_v2.docx` & Screen Docs 1–11 (238 Screens across 15 Modules)  
**Date**: November 2026  

---

## 1. Executive Summary & Strategic Approach

**CooPHuB & Coopatrix** is a continental-scale, multi-tenant, multilingual digital infrastructure for the African cooperative movement across 34+ ICA Africa member countries:
- **CooPHuB** serves government regulators (Federal & State Directors/Registrars, Cooperative Area Officers [CAOs]), self-regulatory apex bodies (e.g., CFN, LASCOFED), and funders/donors. It manages **Enumeration, Certification, Online Registration (CoopReg), CooPay (Levies, Disbursements, Escrow & Repayments), Annual Account Submission, and Governance & De-registration**.
- **Coopatrix** serves primary cooperatives, unions, federations, and confederations/leagues as their full internal operating system (ERP). It manages **Cooperative Setup & Branches, Membership & Digital Passbooks, SACCO (Institutional & Community Savings, Loans, Credit Life Insurance, Funeral Schemes), Financial Management (GL, Asset Management, Procurement, Warehouse, AP/AR, Budgeting), HR & Payroll, General Services (Dividends, Shares, Hire Purchase, AGM & E-Voting), Insurance Cooperatives, Cooperators' Mart Hub, CooPHuB Loan On-Lending Integration, and 9+ Non-Financial Cooperative Workflows** (Livestock/AMCU/Meat Commission, Produce Marketing, Arts & Crafts, Poultry, Small Stock, Piggery, Dairy, Supermarket POS, and Consultancy).

### Why a Decoupled, Chunked Architecture is Essential
With **238 specified screens**, **7 languages (including Arabic RTL)**, **offline-first field & teller requirements**, and **dynamic field/query builders**, attempting to build the frontend as a monolith or in a single pass would cause severe inconsistency and technical debt.

Instead, our strategy enforces:
1. **One Unified Next.js App Router Monolith with Modular Feature-Sliced Boundaries (`apps/web`)**: Shared authentication, UI primitives, dynamic report builders, i18n, and design tokens live in a rock-solid core, while each of the 15 domain modules is strictly isolated inside `src/features/<module>/`.
2. **Mock-First Service Adapter Architecture**: Every feature defines strict TypeScript interfaces and Zod schemas first, backed by a local Dexie.js / Mock API Service Adapter (`NEXT_PUBLIC_API_MODE=mock | live`). This ensures every screen is genuinely interactive (forms save, maker-checker queues update, certificates generate PDFs, tables filter/sort) even before backend endpoints are finalized.
3. **12 Phased Delivery Waves Broken into 38 Manageable Chunks**: Each chunk builds **3 to 8 screens** with a strict Definition of Done.

---

## 2. Complete Screen Inventory & Scope Matrix (238 Screens)

| Doc # | Prefix | Module Name | Platform | Screen IDs | Count | Sprint 1 / Priority Tier |
| :---: | :---: | :--- | :--- | :--- | :---: | :--- |
| **Doc 1** | `SH` | Shared Shell, Auth, Admin, Configs, Help & Report Builder | Both | `SH-01` – `SH-19` | **19** | **P0 — Core Foundation** |
| **Doc 2** | `EN` | Enumeration & Dynamic Questionnaire | CooPHuB | `EN-01` – `EN-14` | **14** | **P1 — Regulator Core** |
| **Doc 2** | `CE` | Certification, Revalidation & Public Verification | CooPHuB | `CE-01` – `CE-07` | **7** | **P1 — Regulator Core** |
| **Doc 3** | `RG` | Registration (CoopReg) & De-registration | CooPHuB | `RG-01` – `RG-18` | **18** | **P1 — Regulator Core** |
| **Doc 4** | `CP` | CooPay (Levies, Wallet, Disbursements, Escrow, Repayments) | CooPHuB | `CP-01` – `CP-22` | **22** | **P1 — Regulator Core** |
| **Doc 5** | `AS` | Cooperative Annual Account Submission & TAT Escalation | CooPHuB | `AS-01` – `AS-08` | **8** | **P2 — Compliance Core** |
| **Doc 5** | `GV` | Governance, Policy Broadcast, Ageing & Compliance | CooPHuB | `GV-01` – `GV-07` | **7** | **P2 — Compliance Core** |
| **Doc 6** | `CS` | Coopatrix Setup, Hierarchy, Branches & Cooperator Portal | Coopatrix | `CS-01` – `CS-10` | **10** | **P0 — Coopatrix Sprint 1** |
| **Doc 6** | `MB` | Membership Lifecycle, Digital Passbook, Teller Lookup & Exit | Coopatrix | `MB-01` – `MB-14` | **14** | **P0 — Coopatrix Sprint 1** |
| **Doc 7** | `SC` | SACCO (Savings, Stop Orders, Loans, Credit Life, Funeral) | Coopatrix | `SC-01` – `SC-24` | **24** | **P0 — Coopatrix Sprint 1** |
| **Doc 8** | `FM` | Financial Management (GL, Assets, Procurement, Stores, AP/AR, Budgets) | Coopatrix | `FM-01` – `FM-22` | **22** | **P0 — Coopatrix Sprint 1** |
| **Doc 9** | `HR` | HR & Payroll (Staff Records, 15 HR Processes, Payroll Run, Payslips) | Coopatrix | `HR-01` – `HR-24` | **24** | **P0 — Coopatrix Sprint 1 (Added)** |
| **Doc 10** | `GS` | General Services (Dividends [Day 1], Shares, Hire Purchase, AGM/E-Voting) | Coopatrix | `GS-01` – `GS-07` | **7** | **P0 (Dividends) / P2 (Others)** |
| **Doc 10** | `IC` | Insurance Cooperatives | Coopatrix | `IC-01` | **1** | **P3 — Extended Modules** |
| **Doc 10** | `MH` | Cooperators' Mart Hub & Vendor Approval | Coopatrix | `MH-01` – `MH-04` | **4** | **P2 — Commerce Core** |
| **Doc 10** | `IN` | CooPHuB-to-Coopatrix On-Lending Integration | Coopatrix | `IN-01` – `IN-02` | **2** | **P2 — Cross-Platform Bridge** |
| **Doc 11** | `NF` | Non-Financial Cooperative Types (Livestock, Produce, Crafts, Poultry, Small Stock, Piggery, Dairy, Supermarket POS, Consultancy) | Coopatrix | `NF-01` – `NF-35` | **35** | **P3 — Sector Verticals** |
| **Total** | — | **15 Integrated Modules across 2 Applications** | **Both** | **All Screens** | **238** | — |

---

## 3. Master Phased Rollout & Chunk Breakdown

To ensure maximum quality and prevent agent or developer overload, implementation is divided into **12 Phases** and **38 Bite-Sized Chunks**.

> **Confirmed Execution Decisions (28 Nov 2026)**:
> 1. **Brand & Color System**: Approved the **Dual-Accent Sovereign Forest Emerald (`#059669`) + Harvest Gold (`#D97706`)** for **CooPHuB**, paired with **Savannah Deep Teal (`#0F766E`) + Terracotta/Gold (`#C2410C` / `#D97706`)** for **Coopatrix** on a warm alabaster/stone neutral canvas (`01_BRAND_IDENTITY_AND_UI_DESIGN_SYSTEM.md`).
> 2. **Module Rollout Sequence**: Execute **Phase 0 (Foundation)** -> **Phase 1 (Shared Screens `SH-01..19`)** -> **CooPHuB First (Phases 2–5)** -> **Coopatrix (Phases 6–11)** -> **Phase 12 (Hardening & E2E)**.
> 3. **Decoupled Data Layer**: Start with the interactive **Mock + Dexie.js IndexedDB Persistence Adapter** (`NEXT_PUBLIC_API_MODE=mock`), seamlessly switchable to live REST endpoints (`NEXT_PUBLIC_API_MODE=live`).
> 4. **Next.js App Router PWA**: Use **`@serwist/next`** + Web App Manifest + Dexie.js offline sync queue.

### Phase 0: Project Bootstrap, Design System & Core Infrastructure
- **Chunk 0.1**: Next.js App Router scaffold in `apps/web`, Tailwind CSS v4 `@theme` tokens (`01_BRAND_IDENTITY_AND_UI_DESIGN_SYSTEM.md`), `shadcn/ui` base primitives, typography (`Plus Jakarta Sans`, `JetBrains Mono`, `Fraunces`, `Noto Sans Arabic`).
- **Chunk 0.2**: Core infrastructure adapters — Axios client + mock service adapter, TanStack Query provider, Zustand stores (`auth`, `tenant-geography`, `ui`, `offline-sync`), `i18next` 7-language setup with RTL (`dir="rtl"`) switching, Dexie.js IndexedDB database schema, and Vitest/Playwright setup.
- **Chunk 0.3**: Universal Shared UI Kit — `<DataTable />` (TanStack Table v8 with dynamic columns & exports), `<PageHeader />`, `<StatusBadge />`, `<WorkflowStatusTimeline />`, `<DuplicateWarningBanner />`, `<OtpVerificationModal />`, `<FileDropzone />` + Document Previewer, `<PrintableDocumentModal />` (`@react-pdf/renderer`), and the 5 standard state boundaries (`LoadingSkeleton`, `EmptyState`, `NoResultsState`, `ErrorRetryState`, `NoAccessState`).

### Phase 1: Shared Screens — Auth, Shell, Geography, RBAC & Dynamic Report Builder (`SH-01` to `SH-19`)
- **Chunk 1.1 (Auth & Application Shell)**: `SH-01` Sign in, `SH-02` Password reset, `SH-03` Application shell & permission-driven menus (with Platform Switcher [CooPHuB / Coopatrix], Geography/Branch Context Switcher, Language Switcher, and Offline Indicator), `SH-04` Home dashboard, `SH-05` Notification centre drawer & page.
- **Chunk 1.2 (Identity, RBAC & Audit)**: `SH-06` Users list (with maker-checker pending status), `SH-07` User form (role + geographic/branch scope), `SH-08` Roles & groups permission matrix, `SH-09` System-wide Audit trail with detail inspector.
- **Chunk 1.3 (Multi-Country Reference Data & Translations)**: `SH-10` Countries setup (34 ICA Africa countries, currencies, measurements, custom address labels), `SH-11` Regions/States, LGAs & Wards tree manager (38 Nigerian registration units + CAO & Apex Officer assignment), `SH-12` Banks directory (40+ banks), `SH-13` Configurable values per country/state, `SH-14` Languages & in-app translation editor with approval workflow.
- **Chunk 1.4 (Help Centre & Dynamic Report/Query Builder)**: `SH-15` Integrated Help Centre (TipTap Markdown/rich-text editor + searchable reader), `SH-16` Reports home, `SH-17` Multi-parameter Report & Query Builder (supports dynamic fields from `EN-10`, historical/current/projected comparison), `SH-18` Report results (table + Recharts visualization + PDF/Excel/Word/CSV export triggers), `SH-19` Third-party limited view gate.

### Phase 2: CooPHuB — Enumeration & Certification (`EN-01` to `EN-14`, `CE-01` to `CE-07`)
- **Chunk 2.1 (Dynamic Questionnaire Builder & Distribution)**: `EN-10` Super Admin Questionnaire Field Builder (drag-and-drop field ordering, custom types, country intro text, live preview), `EN-09` Questionnaire distribution (Online link, Editable PDF download, Email/WhatsApp dispatch), `EN-04` Multi-step National Cooperative Data Form (26 core fields + dynamic fields + 3+ trustees + offline Dexie draft saving).
- **Chunk 2.2 (Cooperative Register & Bulk Excel/CSV Import)**: `EN-01` Enumeration dashboard, `EN-02` Electronic Cooperative Register (with database selector: Working 1st DB vs. Verified 2nd DB, dynamic custom field columns/filters), `EN-03` Cooperative 360° Record View, `EN-11` 5-Step Excel/CSV Import Wizard (Upload -> Column Mapping -> Duplicate Check -> Preview -> Result & Failed Rows export).
- **Chunk 2.3 (Clerk Intake, Side-by-Side OCR, Duplicates & Freeze)**: `EN-05` 4-Channel Submissions Inbox (Online, Hand delivery, Email PDF, WhatsApp), `EN-06` Side-by-Side OCR Submission Review (PDF/Scan viewer on left, OCR-populated editable form on right), `EN-07` Follow-up Calls logger, `EN-08` Duplicate Review & Side-by-Side Record Merge/Resolution, `EN-12` Active/Inactive dynamic parameter grouping, `EN-13` Database Management & 1st Database Read-Only Freeze, `EN-14` Enumeration reports & analytics.
- **Chunk 2.4 (Certification, Templates & Public QR/Barcode Verification)**: `CE-01` Certification dashboard (exercise counters & circulation totals), `CE-02` Certificate list & control-number search, `CE-03` Certificate View & `@react-pdf/renderer` generator (unique serial + alphanumeric control number + QR/Barcode + nullified watermark state), `CE-04` New Certificate Issue queue, `CE-05` Individual, Batch & Bulk Re-issue Exercise Runner, `CE-06` State Certificate Template Manager (Upload client template / System template / Customizer), `CE-07` Public Certificate Verification page (no login required).

### Phase 3: CooPHuB — Registration (`CoopReg`) & De-registration (`RG-01` to `RG-18`)
- **Chunk 3.1 (Public Applicant Portal & Step Tracker)**: `RG-01` Public Applicant Sign-up, `RG-02` My Applications dashboard (save & resume draft applications), `RG-03` State-Configurable Application Step Checklist Overview, `RG-04` Dynamic Step Execution view (founding members, meetings, Area Office Form S.1 lookup, Ministry letter, Inaugural minutes upload, Induction course, Record books, Supervision period), `RG-05` Department Forms download & document uploads, `RG-06` Registration Fees & Payment Evidence link to CooPay, `RG-07` Final Application Review & Submission.
- **Chunk 3.2 (CAO & State Director Review Workflow + Admin Config)**: `RG-08` Reviewer Applications Inbox (filtered by LGA/Area Office for CAO, State for Director, Multi-state for Federal Dept), `RG-09` Application Review & Routing Decision Screen (CAO -> Director routing history, approve/return/reject, auto-addition to Verified Register `EN-02` & Certificate eligibility `CE-04`), `RG-10` Registration dashboard & reports, `RG-11` State Registration Steps Setup, `RG-12` Generic & State-Specific Requirements manager, `RG-13` Area Offices & Named Ministry directory.
- **Chunk 3.3 (9-Step Statutory De-registration & Certificate Nullification)**: `RG-14` De-registration Cooperative & Certificate Lookup, `RG-15` De-registration Case Builder (reason + mandatory hearing/investigation PDF upload), `RG-16` Director/Registrar Phone OTP Authorisation prompt, `RG-17` Processor Final Submission & Two-Step Confirmation, `RG-18` Official De-registration Notice/Certificate issuance + Email/WhatsApp dispatch status + automatic certificate nullification.

### Phase 4: CooPHuB — CooPay: Levies, Wallet, Disbursements, Escrow & Repayments (`CP-01` to `CP-22`)
- **Chunk 4.1 (Prescribed Levies, Wallet & Payment Evidence)**: `CP-01` CooPay unified dashboard, `CP-02` Regulator Levy Types & State-Specific Fee Matrix, `CP-03` Published Prescribed Fees directory (including field-officer mobile view), `CP-04` Prominent Receiving Bank Accounts display & manager, `CP-05` Pay a Levy flow (Cooperative Number lookup + Applicant mode + Wallet / Paystack / Bank transfer options), `CP-06` Cooperative Digital Wallet (balance, Paystack funding, ledger), `CP-07` External Payment Evidence Upload, `CP-08` Regulator Payments & Pending Verification Queue, `CP-09` Payment Detail & Printable Receipt.
- **Chunk 4.2 (Disbursement Setup, Rating Eligibility, Phased Payouts & Biodata Import)**: `CP-10` Disbursements & Active Fundings List, `CP-11` Fund/Intervention Setup (Grant vs. Revolving Loan, Standard Institutional vs. Direct Treatment), `CP-12` Rating-based Eligibility, KYC cutoff & Restricted Waiver screen, `CP-13` En-bloc vs. Custom Phased Payout Plan builder, `CP-14` Recipient Selection, `CP-15` Direct Method Biodata Upload & Column Mapper (Appendix A2 26-column schema).
- **Chunk 4.3 (Escrow, Control-Number Tracking, Repayments & Analytics)**: `CP-16` Disbursement Review & Unique Control Number generation, `CP-17` Disbursement 360° Tracking Detail (showing live Coopatrix cooperative-level lending & repayment rollups), `CP-18` Escrow Account Monitor & Phase Release tracker, `CP-19` Control-Number Repayment Schedule & Ledger, `CP-20` Make a Repayment screen, `CP-21` Cooperative "My Funding" operator portal, `CP-22` CooPay reports & disbursement analytics.

### Phase 5: CooPHuB — Account Submission & Governance (`AS-01` to `AS-08`, `GV-01` to `GV-07`)
- **Chunk 5.1 (Audited Annual Account Submission & TAT Escalation)**: `AS-01` Cooperative Self-Setup & Unique ID confirmation, `AS-02` Cooperative & Trustees Profile, `AS-03` Annual Account Submission portal (fee-payment gate via `CP-05`, PDF/Excel/Word upload, acknowledgement receipt, live Turnaround Time [TAT] countdown, escalation banner, AGM clearance status), `AS-04` Regulator Submissions & Escalated Inbox, `AS-05` Account Review & Approval screen (feeds `GV-01` AGM clearance), `AS-06` Multi-Recipient Distribution matrix (State Dept, State Federation, CAO, Federation LGA Officer), `AS-07` TAT & Director Escalation rules setup, `AS-08` Account Submission dashboard & reports.
- **Chunk 5.2 (Governance Compliance, Policy Broadcasts & Ageing)**: `GV-01` Cooperative Governance Dashboard (Last/Next AGM countdown, Executive Sworn-in/Tenure expiration countdown, Annual Account clearance badge), `GV-02` Cooperative Act & Bye-Laws Policy Repository, `GV-03` Multi-Cooperative Policy Broadcast composer, `GV-04` Regulator Compliance & Infractions Tracker, `GV-05` SMS/Email Countdown Alerts log & lead-time viewer, `GV-06` Weekly Due-Date Ageing Report, `GV-07` AGM & Executive Tenure Dates editor.

### Phase 6: Coopatrix Sprint 1A — Cooperative Setup, Branches, Membership & Day-1 Dividends (`CS-01` to `CS-10`, `MB-01` to `MB-14`, `GS-01` to `GS-04`)
- **Chunk 6.1 (Coopatrix Setup, Hierarchy, Maker-Checker Branches & Units)**: `CS-01` Cooperative real-time dashboard, `CS-02` Super Admin Cooperative Administrator provisioning, `CS-03` Cooperative Type & 4-Tier Hierarchy Setup (Primary / Union / Federation / Confederation + Day-1 Dividend config step), `CS-04` Cooperative Profile, `CS-05` Branch Maintenance (Head Office default + member-cooperatives as branches for Unions/Federations), `CS-06` Maker-Checker Branch Administrator Approval & Super Admin Branch Activation Queue, `CS-07` Countable & Uncountable Measurement Units manager, `CS-08` Cooperators, Non-Cooperators & Vendors onboarding, `CS-09` Cooperator Self-Service Home, `CS-10` Cooperator Request & Printable/Saveable/Shareable Response screen.
- **Chunk 6.2 (Membership Onboarding, Assessment Letters & Sequential Numbering)**: `MB-01` Membership & Participation Dashboard, `MB-02` Permanent Members Register (Active, Dormant, New, Past, Suspended, Expelled — never deleted), `MB-03` Member 360° Profile, `MB-04` Online/Soft Membership Application (Primary vs. Secondary document requirements + credit bureau fee option), `MB-05` Board/Manager Applications Queue, `MB-06` Application Assessment & Printable Approval/Rejection Letter generator, `MB-07` Joining Entrance Fee (non-refundable) & Shares (refundable) Payment + Automatic Sequential Membership Number Generator (branch/gender encoded).
- **Chunk 6.3 (Digital Passbook, Teller Barcode/Biometric Lookup, Member Exit, Nominee Takeover & Dividends/Shares)**: `MB-08` Digital Passbook viewer, `MB-09` Rapid Front-Office Teller Member Lookup (Barcode scanner + Biometric WebAuthn/device hook + Member ID), `MB-10` Member De-registration / Exit Settlement Calculator (Death, Expulsion, Withdrawal -> computes Shares + Savings + Owed - Advances), `MB-11` Deceased Member Next-of-Kin / Nominee Full Account Takeover workflow, `MB-12` Member Suspension & Approval workflow, `MB-13` AGM Attendance & Membership/Leadership Training tracker, `MB-14` Membership & Governance reports, plus **Day-1 Dividends & Shares** (`GS-01` Dividend Setup, `GS-02` Member Dividends Ledger, `GS-03` Share Register, `GS-04` Share Performance Reports).

### Phase 7: Coopatrix Sprint 1B — SACCO Module (`SC-01` to `SC-24`)
- **Chunk 7.1 (Savings Products, Creditworthiness Gate, Teller Posting & Passbook Reconciliation)**: `SC-01` SACCO Performance Dashboard, `SC-02` Savings Products configurator (Save-As-You-Earn, Christmas Savings, minimum balance, lowest-monthly-balance interest rules), `SC-03` Savings Accounts directory, `SC-04` Open Savings Account (built-in member + creditworthiness validation gate & sequential account numbering), `SC-05` Savings Account Detail & Passbook view, `SC-06` Teller Deposit/Withdrawal Posting (with strict **1:1 Loan-to-Savings withdrawal block**), `SC-07` Bank Deposit Slip & Receipt recorder, `SC-08` Community SACCO Treasurer Small-Cash Collections & Banking log, `SC-09` Immediate Passbook-vs-Ledger Reconciliation workbench.
- **Chunk 7.2 (Institutional Stop Orders & Employer Deduction Allocation)**: `SC-10` Employer Stop Orders registry, `SC-11` Printable Stop-Order Form generator (Savings + Loan + Funeral Scheme), `SC-12` Employer Salary Deduction Upload, Auto-Matching & Multi-Account Allocation engine (Savings, Loans, Funeral Scheme + exception handling).
- **Chunk 7.3 (Loans Eligibility, Credit Committee vs. Manager Approval & EFT Disbursement)**: `SC-13` Loan Products & Loan-to-Savings Ratio configurator, `SC-14` Instant Loan Eligibility & Take-Home Pay Calculator (instalment + credit life insurance + net salary check), `SC-15` Loan Application + Joint Stop-Order Form (with clerk lower-qualification advisory flow), `SC-16` Loans Application Register, `SC-17` Dual-Track Loan Decision workbench (Credit Committee for Ordinary/Community loans vs. Manager for Emergency/Quick loans), `SC-18` Loan Disbursement & Upfront Credit Life Insurance / Admin Fee deduction + Manager EFT Authorisation, `SC-19` Loan Account Schedule, Repayments, Multi-Mode Loan Offsetting & Inter-Cooperative Code-less Repayment intake.
- **Chunk 7.4 (Credit Life Insurance Events, Funeral Scheme & 29 SACCO Reports)**: `SC-20` Dynamic Loan Insurance Fields (optional/compulsory toggles), `SC-21` Loan Insurance Events processor (Death/Incapacity loan clearance from insurance pool vs. Early-Repayment pro-rata insurance refund), `SC-22` Funeral Scheme setup (compulsory/optional, family/dependant coverage), `SC-23` Funeral Claim submission (ID + Death Certificate upload) & payout processor, `SC-24` SACCO 29 Standard Operational & Treasury Registers/Reports.

### Phase 8: Coopatrix Sprint 1C — Financial Management (`FM-01` to `FM-22`)
- **Chunk 8.1 (Finance Core, 7-Dimension Chart of Accounts, Multi-Currency & Period Close)**: `FM-01` Executive Finance Dashboard (profitability, cost-income ratio, liquidity, budget vs. actual), `FM-02` Hierarchical Chart of Accounts & 7 Transaction Dimensions manager (`Branch`, `Unit`, `Cost Centre`, `Department`, `Section`, `Account`, `Product`), `FM-03` Multi-Currency & Exchange Rates manager, `FM-04` Monthly, Quarterly & Annual Accounting Period Close workbench.
- **Chunk 8.2 (Fixed Assets, Procurement Lifecycle & Warehouse/Stores)**: `FM-05` Fixed Asset Categories, Depreciation Methods (Straight Line, Reducing Balance) & Ownership Ledger Groups, `FM-06` Fixed Asset Register & Disposal processor, `FM-07` Purchase Requisitions (with real-time budget-exceeded check), `FM-08` Supplier Quotation Requests & Side-by-Side Quote Comparison matrix, `FM-09` Purchase Orders (LPOs), `FM-10` Approved Suppliers directory, `FM-11` Warehouse Stock Items, Movements & Re-order Level alerts, `FM-12` Goods Received Notes (GRN — auto-updates stock & GL accounts), `FM-13` Stock Issues, Sub-Store Requisitions, Periodic Stock Sheets & Physical Count entry.
- **Chunk 8.3 (AP, AR, Electronic Matching, General Ledger, Imprest, Cheque Printing, Budgets & IFRS Reports)**: `FM-14` Accounts Payable Payments & Payment/Purchase Vouchers, `FM-15` Electronic Creditor & Customer Matching workbench, `FM-16` Accounts Receivable Receipts & Automatic Receipt/Sales Voucher printing, `FM-17` General Ledger Journal & Recurring Journal Vouchers + Credit/Debit Notes across all branches, `FM-18` Daily Bank Deposit Slips & Bank/Cash/Suspense Reconciliation, `FM-19` Petty Cash Vouchers & Imprest Issue/Surrender tracker, `FM-20` Automatic Cheque Printing queue & template preview, `FM-21` Top-Down & Bottom-Up Budgeting, Allocations & Variance Controls, `FM-22` Finance & IFRS Financial Statements Report Suite (Trial Balance, Income & Expenditure, Balance Sheet, Cash Flow, Vote Book, Tax VAT/PAYE, Notice Register).

### Phase 9: Coopatrix Sprint 1D — HR & Payroll (`HR-01` to `HR-24`)
- **Chunk 9.1 (Unified Staff Records & 15 Standardized HR Process Workbenches)**: `HR-01` HR & Workforce Dashboard, `HR-02` Staff Directory by branch/department, `HR-03` Comprehensive 10-Tab Staff Record (Personal + Photo/Certificates, Recruitment/Appointment, Previous Service, Professional Bodies, Research, Work Permits, Seminars/Conferences, Publications, Pension), plus modular list-and-detail workbenches for `HR-04` Performance Evaluation, `HR-05` Medical Scheme, `HR-06` HR Budgeting, `HR-07` Manpower Planning, `HR-08` Recruitment & Selection, `HR-09` Salary Administration & Reward, `HR-10` Skills Inventory & Audit, `HR-11` Promotions, `HR-12` Staff Training, `HR-13` Career Management, `HR-14` Employee Turnover, `HR-15` Health & Safety, `HR-16` Discipline & Termination, `HR-17` Employee Scheduling, `HR-18` Leave & Sabbatical Leave.
- **Chunk 9.2 (Payroll Run Engine, Instant Payslips, Statutory Deductions, Staff Loans & Reports)**: `HR-19` Monthly Payroll Run, Approval & GL Summary generator, `HR-20` Instant Printable/Downloadable Payslips viewer, `HR-21` User-Defined Statutory Deduction Rates & Bands configurator, `HR-22` Staff Loans & Automated Repayment Schedules, `HR-23` Departmental Salary Budgeting vs. Actual Payroll, `HR-24` HR, Payroll & Statutory Tax Reports suite.

### Phase 10: Coopatrix — Extended General Services, Insurance, Mart Hub & CooPHuB Integration (`GS-05..07`, `IC-01`, `MH-01..04`, `IN-01..02`)
- **Chunk 10.1 (Hire Purchase, Online AGM, Live E-Voting & Insurance Cooperatives)**: `GS-05` Hire Purchase catalog, agreements & instalment schedules, `GS-06` Online AGM Management (agenda, digital attendance sync to `MB-13`, motions, live session hub), `GS-07` Live Member E-Voting & Real-Time Tallies, `IC-01` Insurance Cooperative Policy, Underwriting & Claims workbench.
- **Chunk 10.2 (Cooperators' Mart Hub & CooPHuB Loan On-Lending Bridge)**: `MH-01` Cooperators' Virtual Mart Hub (domestic & international buyer catalog supporting countable & uncountable units), `MH-02` Mart Listing Detail & Inquiry/Order flow, `MH-03` Admin Vendor Onboarding & Listing Approval Queue, `MH-04` Vendor Portal & Listing Manager, `IN-01` CooPHuB Institutional Funds Received tracker (mirroring `CP-21` inside Coopatrix), `IN-02` CooPHuB On-Lending to Cooperative Members & Automated Repayment Rollup Sync back to `CP-17`.

### Phase 11: Coopatrix — Non-Financial Cooperative Sector Verticals (`NF-01` to `NF-35`)
- **Chunk 11.1 (Common Produce Marketing, Arts & Crafts, Poultry, Small Stock & Piggery)**: `NF-01` Member Deliveries & Tamper-Proof Tagging, `NF-02` Arts/Crafts Product Registration & Coding, `NF-03` Weighing, Quality Grading & Bye-Law Commission/Pricing engine, `NF-04` Cooperative Produce & Cross-Border/Value-Added Sales, `NF-05` Periodic Member Payouts (less transport/advances/inputs/packaging/commission) & Statements, `NF-06` Stock & Daily Weight-Loss/Damage Inspection, `NF-17` Producer-Model Operations (Chicks/Layers/Pigs/Feed issue & monthly member wages), `NF-18` Hatchery Incubation & Chick Sales, `NF-19` Small Stock (Goats/Sheep) Quotas, Advances & Differential Member/Non-Member Commission processor.
- **Chunk 11.2 (Livestock Marketing — Farmers to AMCU & Meat Commission)**: `NF-07` Meat Commission (MC) Public Notices & Quota Allocation tracker, `NF-08` Collection Date Notification & Farmer Animal Offers, `NF-09` Animal Registration, Ear-Tagging & Ministry of Agriculture Cattle ID traceability, `NF-10` Veterinary/Police/Chief Ownership Verification, Vet Permit & Truck Sealing log, `NF-11` Printable AMCU Instruction Sheet generator, `NF-12` 21-Day Quarantine & Herder/Water/Feed Expense tracker, `NF-13` Multi-Level Printable Animal Movement Manifests, `NF-14` MC Slaughter Sheet & Per-Animal Livestock Proceeds Form (LPF) auto-calculator, `NF-15` Tri-Party Proceeds Settlement (MC -> AMCU -> Cooperative -> Owner, plus Direct-to-MC mode), `NF-16` Automated Cooperative-AMCU-MC Record Reconciliation & Performance monitor.
- **Chunk 11.3 (Dairy Plant Operations, Supermarket Retail POS & Consultancy Cooperatives)**:
  - *Dairy (`NF-20..26`)*: `NF-20` Collection Centre & Plant Raw Milk Quality Testing/Cooling, `NF-21` Milk Journals, Delivery/Rejection Notes & Data-Logger Upload, `NF-22` Member Monthly Milk Accounts & Proceeds Sheets, `NF-23` Dairy Stores & LPOs, `NF-24` Artificial Insemination (AI) Stock & Service Monitor, `NF-25` Transport Work Tickets & Fleet Fuel/Service Ledger, `NF-26` UHT Pasteurisation & By-Products (Yoghurt, Ghee, Butter) Production & Sales.
  - *Supermarket Retail (`NF-27..31`)*: `NF-27` Main Sheet Stock Re-order, GRN & Damaged/Expired Debit Notes, `NF-28` Cost-Plus Markup Pricing Sheet & Supervisor Override, `NF-29` Cashier Point-of-Sale (POS) Terminal (Cash/Credit, Barcode scan, Exchanges, Shift changes, Exit Unpaid-Goods Check), `NF-30` Close-of-Business Till Roll Print & Supervisor Key Cash Verification, `NF-31` Digital Member Loyalty Points Engine (replacing physical stamps) & Statements.
  - *Consultancy & Sector Reports (`NF-32..35`)*: `NF-32` Primary (Member Consultants) & Secondary (Union Salaried Staff) Services & Rates catalog, `NF-33` Needs Assessment, Client Quotations, Proposals & Tender Awards, `NF-34` Consultant Assignment, Client Billing & Payouts, `NF-35` Non-Financial Sector Reports Suite (plus extensible registry for Section 8 future cooperative types).

### Phase 12: Offline PWA Hardening, Accessibility, Performance & E2E Verification
- **Chunk 12.1**: Service Worker / PWA manifest configuration, Dexie.js offline queue sync conflict resolution UI, RTL Arabic visual regression pass, keyboard & screen-reader accessibility audit, and Playwright E2E test suites across core regulator and cooperative journeys.

---

## 4. Definition of Done (DoD) for Every Chunk

No chunk may be marked `[x] Done` until all 7 criteria are verified:
1. **Screen Spec Fidelity**: Every Screen ID in the chunk includes all sections, fields, actions, states, and inter-screen links defined in Documents 1–11.
2. **All 5 UI States Implemented**: Loading skeleton, Empty state, No-results filter state, Error state with Retry, and RBAC No-Access boundary.
3. **Form & Schema Validation**: React Hook Form + Zod schema with inline field error flags and duplicate detection warnings where required.
4. **Decoupled Data Flow**: Uses TanStack Query hooks -> Service Layer -> Mock/Live Adapter (zero hardcoded inline data arrays inside JSX components).
5. **Multilingual & RTL Ready**: All labels routed through `i18next` translation keys; layout uses Tailwind CSS v4 logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`) verified in both `LTR` and `RTL` (`ar`).
6. **Printable Artifacts & Exports**: Where the spec requires printing/saving/sharing (certificates, receipts, passbooks, stop orders, LPFs, reports), PDF/print preview works cleanly.
7. **Zero Type or Lint Errors**: `pnpm --filter web typecheck` and `pnpm --filter web test` pass with 0 errors.

---

## 5. Live Progress Tracker

| Phase | Chunk | Title | Screen IDs Covered | Status |
| :---: | :---: | :--- | :--- | :---: |
| **0** | `0.1` | Next.js App Router, Tailwind v4 Theme & Base Primitives | Foundation | `[x] Done` |
| **0** | `0.2` | Axios, TanStack Query, Zustand, i18n (7 langs + RTL), Dexie | Foundation | `[x] Done` |
| **0** | `0.3` | Universal Shared Composite Components & PDF Engine | Foundation | `[x] Done` |
| **1** | `1.1` | Auth, Application Shell, Switchers, Home & Notifications | `SH-01` – `SH-05` | `[x] Done` |
| **1** | `1.2` | Users, Maker-Checker, Roles/Permissions & Audit Trail | `SH-06` – `SH-09` | `[x] Done` |
| **1** | `1.3` | Countries, Geographies (States/LGAs/Wards), Banks, Configs, i18n Editor | `SH-10` – `SH-14` | `[ ] Pending` |
| **1** | `1.4` | Help Centre & Dynamic Multi-Parameter Report/Query Builder | `SH-15` – `SH-19` | `[ ] Pending` |
| **2** | `2.1` | Dynamic Questionnaire Builder, Distribution & Online Form | `EN-04`, `EN-09`, `EN-10` | `[ ] Pending` |
| **2** | `2.2` | Enumeration Dashboard, Electronic Register & 5-Step Import Wizard | `EN-01` – `EN-03`, `EN-11` | `[ ] Pending` |
| **2** | `2.3` | 4-Channel Inbox, Side-by-Side OCR Review, Duplicates & DB Freeze | `EN-05` – `EN-08`, `EN-12` – `EN-14` | `[ ] Pending` |
| **2** | `2.4` | Certification Dashboard, Templates, Bulk Re-Issue & Public Verification | `CE-01` – `CE-07` | `[ ] Pending` |
| **3** | `3.1` | CoopReg Public Applicant Sign-up, Step Checklist & Fee Linkage | `RG-01` – `RG-07` | `[ ] Pending` |
| **3** | `3.2` | CAO & State Director Application Review Workflow & State Step Config | `RG-08` – `RG-13` | `[ ] Pending` |
| **3** | `3.3` | 9-Step Statutory De-registration, OTP Auth & Notice Issuance | `RG-14` – `RG-18` | `[ ] Pending` |
| **4** | `4.1` | CooPay Prescribed Levies, Wallet, Paystack/Bank & Evidence Verification | `CP-01` – `CP-09` | `[ ] Pending` |
| **4** | `4.2` | Disbursement Setup, Rating Eligibility, Phased Payouts & A2 Biodata Upload | `CP-10` – `CP-15` | `[ ] Pending` |
| **4** | `4.3` | Control Numbers, Escrow Monitor, Repayments & CooPay Analytics | `CP-16` – `CP-22` | `[ ] Pending` |
| **5** | `5.1` | Audited Annual Account Submission, TAT Countdown & Director Escalation | `AS-01` – `AS-08` | `[ ] Pending` |
| **5** | `5.2` | Governance Dashboard, Policy Broadcasts, Infractions & Weekly Ageing | `GV-01` – `GV-07` | `[ ] Pending` |
| **6** | `6.1` | Coopatrix Setup, 4-Tier Hierarchy, Maker-Checker Branches & Units | `CS-01` – `CS-10` | `[ ] Pending` |
| **6** | `6.2` | Membership Register, Application Assessment, Letters & Auto-Numbering | `MB-01` – `MB-07` | `[ ] Pending` |
| **6** | `6.3` | Digital Passbook, Teller Barcode Lookup, Exit/Nominee & Day-1 Dividends/Shares | `MB-08` – `MB-14`, `GS-01` – `GS-04` | `[ ] Pending` |
| **7** | `7.1` | SACCO Savings Products, 1:1 Ratio Teller Posting & Passbook Reconciliation | `SC-01` – `SC-09` | `[ ] Pending` |
| **7** | `7.2` | Institutional Stop Orders & Employer Deduction Upload/Allocation | `SC-10` – `SC-12` | `[ ] Pending` |
| **7** | `7.3` | SACCO Loan Eligibility, Credit Committee/Manager Decisions & Disbursement | `SC-13` – `SC-19` | `[ ] Pending` |
| **7** | `7.4` | Credit Life Insurance Events, Funeral Scheme Claims & 29 SACCO Reports | `SC-20` – `SC-24` | `[ ] Pending` |
| **8** | `8.1` | Finance Dashboard, 7-Dimension Chart of Accounts, Currencies & Period Close | `FM-01` – `FM-04` | `[ ] Pending` |
| **8** | `8.2` | Fixed Assets, Procurement Quote Comparison & Warehouse/Stores GRN | `FM-05` – `FM-13` | `[ ] Pending` |
| **8** | `8.3` | AP/AR Electronic Matching, GL Journals, Imprest, Cheques, Budgets & IFRS Reports | `FM-14` – `FM-22` | `[ ] Pending` |
| **9** | `9.1` | HR Dashboard, 10-Tab Staff Record & 15 Standardized HR Process Workbenches | `HR-01` – `HR-18` | `[ ] Pending` |
| **9** | `9.2` | Payroll Run Engine, Instant Payslips, Statutory Deductions, Staff Loans & Reports | `HR-19` – `HR-24` | `[ ] Pending` |
| **10** | `10.1` | Hire Purchase, Online AGM & Live E-Voting, Insurance Cooperatives | `GS-05` – `GS-07`, `IC-01` | `[ ] Pending` |
| **10** | `10.2` | Cooperators' Mart Hub, Vendor Approvals & CooPHuB Loan On-Lending Bridge | `MH-01` – `MH-04`, `IN-01` – `IN-02` | `[ ] Pending` |
| **11** | `11.1` | Produce Marketing, Arts & Crafts, Poultry, Hatchery, Small Stock & Piggery | `NF-01` – `NF-06`, `NF-17` – `NF-19` | `[ ] Pending` |
| **11** | `11.2` | Livestock Marketing (Meat Commission Quotas, Ear-Tagging, AMCU, Quarantine, LPF) | `NF-07` – `NF-16` | `[ ] Pending` |
| **11** | `11.3` | Dairy Collection/Plant, Supermarket POS/Till Reconciliation & Consultancy | `NF-20` – `NF-35` | `[ ] Pending` |
| **12** | `12.1` | Offline PWA Sync Hardening, RTL Audit, Accessibility & Playwright E2E Suite | All Modules | `[ ] Pending` |
