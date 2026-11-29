# 03. Phased Execution Roadmap — Part 1: Foundation, Shared Screens & CooPHuB (Phases 0 to 5)

**Document Purpose**: Detailed chunk-by-chunk implementation guide for **Phase 0 (Foundation)**, **Phase 1 (Shared Screens `SH-01..19`)**, and **Phases 2–5 (CooPHuB Modules: `EN`, `CE`, `RG`, `CP`, `AS`, `GV`)**, covering **95 screens**.

> **Agent Execution Rule**: Implement **one chunk at a time**. Verify all screens in the chunk against the Definition of Done before moving to the next chunk.

---

## PHASE 0: Project Bootstrap, Design System & Core Infrastructure

### Chunk 0.1 — Next.js App Router Scaffold, Tailwind CSS v4 Theme & Base Primitives
- **Goal**: Initialize `apps/web` with the complete tech stack and brand design tokens from `01_BRAND_IDENTITY_AND_UI_DESIGN_SYSTEM.md`.
- **Deliverables**:
  1. `apps/web/package.json` with Next.js (App Router), TypeScript, Tailwind CSS v4, `shadcn/ui` dependencies, `@tanstack/react-query`, `@tanstack/react-table`, `zustand`, `axios`, `react-hook-form`, `zod`, `@hookform/resolvers`, `recharts`, `i18next`, `react-i18next`, `lucide-react`, `date-fns`, `sonner`, `@tiptap/react`, `@tiptap/starter-kit`, `@react-pdf/renderer`, `dexie`, `dexie-react-hooks`, `vitest`, `@testing-library/react`, `@playwright/test`.
  2. `src/app/globals.css` configuring Tailwind CSS v4 `@theme` tokens for both **CooPHuB (Sovereign Forest Emerald + Gold)** and **Coopatrix (Savannah Deep Teal + Terracotta/Gold)** context themes, light/dark modes, tabular numerals, and RTL font switching.
  3. Core `shadcn/ui` primitives in `src/components/ui/`: `button`, `input`, `select`, `checkbox`, `radio-group`, `switch`, `textarea`, `label`, `card`, `badge`, `dialog`, `sheet`, `drawer`, `tabs`, `table`, `dropdown-menu`, `popover`, `calendar`, `tooltip`, `separator`, `skeleton`, `progress`, `alert`, `avatar`, `breadcrumb`, `command`, `scroll-area`.

### Chunk 0.2 — Core Infrastructure: Axios, TanStack Query, Zustand, i18n (7 Languages + RTL) & Dexie
- **Goal**: Build the decoupled data, state, offline, and localization backbone.
- **Deliverables**:
  1. `src/types/`: Core domain contracts (`geography.types.ts`, `hierarchy.types.ts`, `permissions.types.ts`, `dynamic-fields.types.ts`, `api.types.ts`).
  2. `src/lib/db/dexie.ts`: Dexie IndexedDB database (`AfricoopersDB`) with tables for `offlineDrafts`, `syncQueue`, `customFieldDefinitions`, `translationOverrides`, and `mockCollections`.
  3. `src/lib/api/client.ts` & `src/lib/api/mock-adapter.ts`: Configured Axios client with auth/geography/locale headers and deterministic mock adapter seeded with realistic Nigerian & Pan-African cooperative datasets (34 ICA Africa countries, 38 Nigerian registration units, 40 banks, sample cooperatives, levies, disbursements, and SACCO records).
  4. `src/stores/`:
     - `use-auth-store.ts` (user profile, role persona switcher for easy testing across Super Admin, National Director, State Director, CAO, Data Clerk, Funder, Cooperative Admin, SACCO Teller, Credit Committee, Manager, Cooperator, Vendor).
     - `use-context-scope-store.ts` (active platform `coophub | coopatrix`, active Country, State/Region, LGA/Area Office, Cooperative, Branch).
     - `use-ui-store.ts` & `use-offline-sync-store.ts`.
  5. `src/lib/i18n/`: `i18next` setup for `en`, `fr`, `sw`, `ar` (with automatic `<html dir="rtl" lang="ar">` flip), `ha`, `yo`, `ig`.

### Chunk 0.3 — Universal Shared Composite Components & PDF Engine
- **Goal**: Build the reusable enterprise widgets required by Document 1, Section 8 across all 238 screens.
- **Deliverables**:
  1. `<DataTable />` (`src/components/shared/data-table/`): TanStack Table v8 wrapper with search, multi-filter toolbar, column visibility toggle, dynamic custom columns injection (`EN-10`), client/server pagination, sorting, and export dropdown (`PDF`, `Excel`, `Word`, `CSV`).
  2. **5 Standard State Boundaries** (`src/components/shared/feedback/`): `<LoadingSkeleton />`, `<EmptyState />`, `<NoResultsState />`, `<ErrorRetryState />`, `<NoAccessState />`.
  3. `<PageHeader />`, `<StatusBadge />`, `<WorkflowStatusTimeline />`, `<TurnaroundCountdownBadge />`.
  4. `<DuplicateWarningBanner />` & `<DuplicateComparisonModal />` (side-by-side field diff).
  5. `<SideBySideDocumentWorkbench />` (resizable split-pane PDF/Image scan viewer on start + form/review pane on end).
  6. `<OtpAuthorisationModal />` (6-digit phone OTP prompt for `RG-16` and high-security actions).
  7. `<PrintableDocumentModal />` (`@react-pdf/renderer` wrapper with Print, Download PDF, and Share via WhatsApp/Email actions).

---

## PHASE 1: Shared Screens — Auth, Shell, Geography, RBAC & Report Builder (`SH-01` to `SH-19`)

### Chunk 1.1 — Authentication, Application Shell, Home Dashboard & Notifications (`SH-01` to `SH-05`)
- **Screens**:
  - `SH-01` **Sign in** (`/login`): Login identifier + password, 7-language selector, link to password reset (`SH-02`), link to CoopReg applicant sign-up (`RG-01`), demo role quick-login selector.
  - `SH-02` **Password reset** (`/reset-password`): 3-state flow (Request reset -> Confirmation sent -> Set new password).
  - `SH-03` **Application shell and menus** (`src/components/layout/`):
    - Top bar with Geography/Branch Context Switcher, Platform Switcher (`CooPHuB` <-> `Coopatrix`), Demo Role Persona Switcher, Language/RTL Switcher, Offline Sync pill, Notification Bell (`SH-05`), and User Menu.
    - Permission-driven & Cooperative-Type-driven Sidebar navigation across all 15 modules.
  - `SH-04` **Home dashboard** (`/dashboard`): Role-aware and geography-scoped executive KPI tiles (Users, Cooperatives, Grants, Loans, Active Members), Recharts analytics, recent notifications, and module quick-launch shortcuts.
  - `SH-05` **Notification centre** (`/notifications` + TopBar Drawer): Bell with unread count, `All` vs `Unread` filter, mark-as-read, and deep links to target submissions/payments/escalations.

### Chunk 1.2 — Users, Maker-Checker Approvals, Roles/Groups & Audit Trail (`SH-06` to `SH-09`)
- **Screens**:
  - `SH-06` **Users** (`/admin/users`): User directory with search & filters (`role`, `status: active | pending_approval`, `country/state/lga`, `cooperative/branch`), user detail drawer, password reset action, and maker-checker approval queue for branch administrators.
  - `SH-07` **User form** (`/admin/users/new`, `/admin/users/[id]/edit`): Personal details, role assignment, and dynamic geographic/cooperative/branch scope picker; maker-checker submission state.
  - `SH-08` **Roles and groups** (`/admin/roles`): Interactive RBAC matrix listing CooPHuB and Coopatrix roles and their granular module/action permissions.
  - `SH-09` **Audit trail** (`/admin/audit-trail`): System-wide immutable log filterable by user, date range, platform, and module (`when`, `who`, `what`, `where`), with a JSON/diff entry detail inspector panel.

### Chunk 1.3 — Countries, Geographies, Banks, Configurable Values & Translation Studio (`SH-10` to `SH-14`)
- **Screens**:
  - `SH-10` **Countries** (`/admin/countries`): Seeded with the 34 ICA Africa member countries; form to configure country name, currency (`code`, `symbol`), measurement systems, and custom address hierarchy labels (`Level 1: State/Region`, `Level 2: LGA/County`, `Level 3: Ward`).
  - `SH-11` **Regions, LGAs and wards** (`/admin/geographies`): Interactive drill-down tree (`Country -> State/Region -> LGA/County -> Ward`). Includes Nigeria's 38 registration units (36 states + FCT + Federal Department of Cooperatives). Allows assigning each LGA's Area Office, State Dept **CAO**, and Federation **Cooperative Officer**.
  - `SH-12` **Banks** (`/admin/banks`): Country-scoped bank directory (pre-seeded with 40+ banks) with add/edit/remove actions.
  - `SH-13` **Configurable values** (`/admin/configurable-values`): Country & State selector to configure minimum founding members, minimum meetings, fee defaults & frequencies, supervision period (months), and minimum membership across the 4 cooperative tiers (`Primary`, `Union`, `Federation`, `Confederation` — all defaulting to `0` when blank).
  - `SH-14` **Languages and translations** (`/admin/languages`): Language list with writing direction (`LTR` / `RTL`), plus an in-app Translation Editor to search labels, edit localized text, and approve translations.

### Chunk 1.4 — Integrated Help Centre & Dynamic Multi-Parameter Report Builder (`SH-15` to `SH-19`)
- **Screens**:
  - `SH-15` **Help centre** (`/help`): Searchable knowledge base by module, article reader, contextual help drawer accessible from any screen, and an Admin TipTap Markdown/Rich-Text Article Editor.
  - `SH-16` **Reports home** (`/reports`): Central catalog of standard reports grouped across all 15 modules, saved custom reports, and CTA to launch the Query Builder.
  - `SH-17` **Report and query builder** (`/reports/builder`):
    - Select data domain (Enumeration, Registration, CooPay, Account Submission, Governance, Membership, SACCO, Finance, HR/Payroll, Non-Financial).
    - Pick columns (automatically includes dynamic fields added in `EN-10`).
    - Multi-parameter condition builder (e.g., `Loan Type = Ordinary` AND `Balance > ₦50,000` AND `Tenor >= 2 years`).
    - Group/Sort by any criterion + `Historical vs. Current vs. Projected` comparison mode + Chart type selector.
  - `SH-18` **Report results** (`/reports/results/[id]`): Interactive TanStack Table + Recharts visualization + applied query conditions badge bar + Print & Export (`PDF`, `Excel`, `Word`, `CSV`).
  - `SH-19` **Third-party view** (`/third-party`): Configurable limited/gated directory preview for external researchers/partners (`Pending clarification Q-A5` — built with modular feature-flag controls).

---

## PHASE 2: CooPHuB — Enumeration & Certification (`EN-01` to `EN-14`, `CE-01` to `CE-07`)

### Chunk 2.1 — Dynamic Questionnaire Builder, Distribution & National Data Form (`EN-10`, `EN-09`, `EN-04`)
- **Screens**:
  - `EN-10` **Questionnaire field builder** (`/coophub/enumeration/field-builder`): Super Admin studio to select a Country/State, customize the introductory background/objectives/URL text, add/edit/reorder custom fields (`text`, `number`, `date`, `select`, `file`), toggle required/optional, and preview the live online form & PDF layout.
  - `EN-09` **Questionnaire distribution** (`/coophub/enumeration/distribution`): Distribute the questionnaire in 3 formats: copyable Online Form link, dynamically generated Editable PDF download (including `EN-10` custom fields), Print-ready Hard Copy layout, and Email/WhatsApp recipient dispatch form.
  - `EN-04` **Questionnaire form** (`/coophub/enumeration/questionnaire`): Full Appendix A1 National Cooperative Data Form (19 General Info fields including Male/Female/Auto-Total membership, Cooperative Type mapped to Appendix B, Logo upload, BVN, Bank from `SH-12`; 6 Finance Info fields + Financial document upload; dynamic N-Trustee blocks [default 3: President, Secretary, Treasurer]; plus all custom fields from `EN-10`). Includes real-time `<DuplicateWarningBanner />` and Dexie offline draft auto-save.

### Chunk 2.2 — Enumeration Dashboard, Cooperative Register & 5-Step Import Wizard (`EN-01` to `EN-03`, `EN-11`)
- **Screens**:
  - `EN-01` **Enumeration dashboard** (`/coophub/enumeration`): Summary KPI tiles (Total in Register, Active vs. Inactive, Submissions by Channel: Online, Hand Delivery, Email PDF, WhatsApp), geographic breakdown by State/LGA, gender & asset charts.
  - `EN-02` **Cooperative register** (`/coophub/enumeration/register`): Master electronic register with **Database Selector** (`Verified 2nd Database` vs. `Frozen 1st Database [Read-Only]`), search by name/registration number, dynamic filters & columns for `EN-10` custom fields.
  - `EN-03` **Cooperative record** (`/coophub/enumeration/register/[id]`): 360° cooperative view (General, Finance, Trustees, Custom Fields, Scanned Documents, Follow-up Call logs from `EN-07`, linked Certificate `CE-03`, and Audit History). Enforces strict read-only lock if viewing from the Frozen 1st Database.
  - `EN-11` **Import wizard** (`/coophub/enumeration/import`): 5-step Excel/CSV migration wizard (1. Upload & template download -> 2. Interactive Column-to-Field Mapper -> 3. Automatic Duplicate Check -> 4. Preview & Confirm -> 5. Import Progress & Failed Rows CSV download).

### Chunk 2.3 — 4-Channel Inbox, Side-by-Side OCR Review, Follow-Up Calls, Duplicates & DB Freeze (`EN-05` to `EN-08`, `EN-12` to `EN-14`)
- **Screens**:
  - `EN-05` **Submissions inbox** (`/coophub/enumeration/inbox`): Consolidated working dataset across all 4 intake channels (`Online`, `Hand Delivery`, `Email PDF`, `WhatsApp`) with channel counters and processing status filters.
  - `EN-06` **Submission review (Side-by-Side OCR)** (`/coophub/enumeration/inbox/[id]`): Split-pane workbench with original PDF/scan viewer on the start pane and OCR-extracted editable questionnaire form on the end pane, plus quick triggers to flag duplicates (`EN-08`) or log a follow-up call (`EN-07`).
  - `EN-07` **Follow-up calls** (`/coophub/enumeration/follow-ups` + Drawer on `EN-03`/`EN-06`): Log and review calls made to respondents regarding omitted or unclear questionnaire fields.
  - `EN-08` **Duplicate review** (`/coophub/enumeration/duplicates`): Queue of flagged multiple registrations and fuzzy matches with side-by-side field comparison and resolution actions (`Confirm Distinct`, `Merge into Existing`, `Reject Duplicate`).
  - `EN-12` **Active and Inactive grouping** (`/coophub/enumeration/grouping`): Rule builder allowing state staff to classify cooperatives into `Active`, `Inactive`, and custom categories based on questionnaire field parameters.
  - `EN-13` **Databases and freeze** (`/coophub/enumeration/databases`): Compare counts and status between the **1st Electronic Register** and the **Verified 2nd Database** (which auto-grows from `RG-09` approvals), with an authorized action to **Freeze the 1st Database (Read-Only)**.
  - `EN-14` **Enumeration reports and analytics** (`/coophub/enumeration/reports`): Pre-configured enumeration reports by region, state, LGA/county, gender, and assets opening into `SH-16..18`.

### Chunk 2.4 — Certification, Templates, Batch/Bulk Re-Issue & Public Verification (`CE-01` to `CE-07`)
- **Screens**:
  - `CE-01` **Certification dashboard** (`/coophub/certification`): Displays the two statutory counters (`Total Certificates Re-issued per Exercise` and `Total Certificates in Circulation [Re-issued + Newly Issued]`) plus the exercise history table.
  - `CE-02` **Certificate list and search** (`/coophub/certification/list`): Instant lookup by cooperative name or alphanumeric control number; filter by state, issue type (`New` vs. `Re-issued`), and status (`Active` vs. `Nullified`); direct action to initiate De-registration (`RG-14`).
  - `CE-03` **Certificate view** (`/coophub/certification/list/[id]`): Ceremonial certificate preview and `@react-pdf/renderer` download featuring unique **Serial Number**, **Alphanumeric Control Number**, **QR Code + Barcode**, Cooperative Name, Registration Date, State Director signature block, and clear diagonal `NULLIFIED` watermark if de-registered.
  - `CE-04` **New issue** (`/coophub/certification/new-issue`): Queue of cooperatives newly approved in Registration (`RG-09`) eligible for certificate issuance using the state's active template (enforcing strict uniqueness on serial & control numbers).
  - `CE-05` **Re-issue** (`/coophub/certification/re-issue`): Run a revalidation exercise after enumeration — choose scope (`Single Cooperative`, `Selected Batch`, or `Bulk by Filter`), preview list, execute batch issuance with progress bar, and inspect any failed records.
  - `CE-06` **Certificate template** (`/coophub/certification/templates`): State template configurator supporting all 3 specification modes: `(a) Upload client's own template`, `(b) Use system-generated template`, `(c) Visual customizer for system template` with live sample data preview.
  - `CE-07` **Public certificate verification** (`/verify-certificate/[code]`): Public, unauthenticated verification portal reached by scanning a certificate's QR/barcode or entering its control number; displays verified status or prominent `NULLIFIED / DE-REGISTERED` warning.

---

## PHASE 3: CooPHuB — Registration (`CoopReg`) & De-registration (`RG-01` to `RG-18`)

### Chunk 3.1 — Public Applicant Portal, Configurable Step Tracker & Fee Linkage (`RG-01` to `RG-07`)
- **Screens**:
  - `RG-01` **Applicant sign-up** (`/coopreg/signup`): Public registration page for prospective cooperatives to create an applicant account.
  - `RG-02` **My applications** (`/coophub/registration/my-applications`): Applicant home listing in-progress and submitted applications with state, LGA, current routing stage, and save-and-resume capability.
  - `RG-03` **Application overview** (`/coophub/registration/applications/[id]`): Interactive checklist of the target State's 9 configurable registration steps (values pulled from `RG-11`, defaulting to `0`).
  - `RG-04` **Application step** (`/coophub/registration/applications/[id]/steps/[stepKey]`): Step execution workspace for:
    1. Founding members count & roster
    2. Pre-registration meetings held
    3. Obtaining Form S.1 from a chosen State Area Office (dropdown showing area office phone numbers from `RG-13`)
    4. Written application on Form S.1 to the Permanent Secretary of the named Ministry (`RG-13`)
    5. Inaugural meeting details & minutes upload
    6. Payment of prescribed fees (`RG-06`)
    7. Trustees (President, Secretary, Treasurer) induction course attendance at the named location
    8. Purchase of statutory record books
    9. Monitoring & supervision period acknowledgement
  - `RG-05` **Forms and documents** (`/coophub/registration/applications/[id]/documents`): Download Department editable PDF forms (e.g., Form S.1) and upload supporting documents.
  - `RG-06` **Fees and payment evidence** (`/coophub/registration/applications/[id]/fees`): Displays state-prescribed registration, training, inaugural, and record-book fees, prominent receiving bank accounts (`CP-04`), direct online payment trigger via CooPay (`CP-05`), or external bank deposit evidence upload (`CP-07`).
  - `RG-07` **Review and submit** (`/coophub/registration/applications/[id]/submit`): Complete application summary validation and submission into the `CAO -> State Director/Registrar` pipeline.

### Chunk 3.2 — CAO & State Director Review Pipeline + State Registration Config (`RG-08` to `RG-13`)
- **Screens**:
  - `RG-08` **Applications list** (`/coophub/registration/review`): Reviewer inbox scoped to the CAO's LGA/Area Office, the State Director's State, or the Federal Department (for multi-state cooperatives).
  - `RG-09` **Application review** (`/coophub/registration/review/[id]`): Split-pane reviewer workbench showing applicant details, step-by-step evidence, uploaded documents, payment verification status, routing timeline (`Applicant -> CAO (LGA) -> State Director/Registrar`), and decision actions (`Approve & Forward`, `Return for Correction`, `Reject`). Final Director approval automatically inserts the cooperative into the Verified Register (`EN-02`) and New Certificate Queue (`CE-04`).
  - `RG-10` **Registration dashboard and reports** (`/coophub/registration/dashboard`): Stage funnel tiles, conversion analytics, and reports by region, state, LGA, gender, and assets.
  - `RG-11` **Registration steps setup** (`/coophub/registration/settings/steps`): State administrator screen to configure the 9 statutory steps and thresholds per state (default `0`).
  - `RG-12` **Registration requirements** (`/coophub/registration/settings/requirements`): Manage generic requirements (all states) and optional state-specific requirements.
  - `RG-13` **Area offices and ministry** (`/coophub/registration/settings/offices`): Manage the state's Area Offices (with phone numbers for Form S.1) and the named Ministry for written applications.

### Chunk 3.3 — 9-Step Statutory De-registration & Certificate Nullification (`RG-14` to `RG-18`)
- **Screens**:
  - `RG-14` **De-registration: find a cooperative** (`/coophub/registration/deregistration`): Search by cooperative name or certificate control number (shared search engine with `CE-02`) with live certificate status preview.
  - `RG-15` **De-registration case** (`/coophub/registration/deregistration/[coopId]/case`): Auto-populates cooperative details; Director/Registrar/designate selects `De-register`, records the statutory gross-misconduct reason under the Cooperative Act, and uploads the mandatory PDF recording the hearing/investigation and decision.
  - `RG-16` **Authorisation** (`/coophub/registration/deregistration/[coopId]/authorise`): Security gate prompting for the One-Time Code (OTP) sent to the phone of the State Director or Registrar of Cooperatives.
  - `RG-17` **Submit and confirm** (`/coophub/registration/deregistration/[coopId]/confirm`): Processor summary verification with two-step `Submit` -> `Confirm Submission` safeguard.
  - `RG-18` **De-registration notice** (`/coophub/registration/deregistration/[coopId]/notice`): Renders the official printable/downloadable De-registration Notice/Certificate, immediately marks the cooperative's certificate (`CE-03`) as **NULLIFIED**, and displays Email & WhatsApp dispatch confirmation to the cooperative's principal officers.

---

## PHASE 4: CooPHuB — CooPay: Levies, Wallet, Disbursements, Escrow & Repayments (`CP-01` to `CP-22`)

### Chunk 4.1 — Prescribed Levies, Receiving Accounts, Wallet & Evidence Verification (`CP-01` to `CP-09`)
- **Screens**:
  - `CP-01` **CooPay dashboard** (`/coophub/coopay`): Unified financial telemetry across Levies (collected, awaiting verification), Disbursements (active, disbursed, outstanding), and Repayments (due, received) by State/LGA.
  - `CP-02` **Levy types and fees** (`/coophub/coopay/levies/setup`): Regulator configuration for levy types (`Registration`, `Training`, `Annual Account Review & Approval`, plus user-defined types) with generic amounts/frequencies and state-specific overrides.
  - `CP-03` **Published fees** (`/coophub/coopay/levies/published`): Public/field-officer prescribed fee schedule preventing arbitrary field fees, with one-click `Pay Fee` action.
  - `CP-04` **Receiving bank accounts** (`/coophub/coopay/bank-accounts`): Prominent display of official government/regulator receiving bank account cards (copyable account numbers) + regulator CRUD using `SH-12` banks.
  - `CP-05` **Pay a levy** (`/coophub/coopay/levies/pay`): Enter Cooperative Number (auto-pulls cooperative profile; or select Registration Application ID for new applicants), select prescribed fee from `CP-03`, and pay via **CooPay Wallet (`CP-06`)**, **Paystack Online Checkout**, or **Conventional Bank Deposit** (leading to `CP-07`).
  - `CP-06` **Wallet** (`/coophub/coopay/wallet`): Cooperative digital wallet balance, Paystack top-up funding modal, and credit/debit transaction ledger.
  - `CP-07` **Upload evidence of payment** (`/coophub/coopay/levies/evidence`): Upload bank teller slip / transfer proof for payments made outside CooPay and track verification status.
  - `CP-08` **Payments list** (`/coophub/coopay/payments`): Regulator & CAO view of all payments and a dedicated `Pending Verification` tab with side-by-side evidence viewer (`Approve` / `Reject with reason`).
  - `CP-09` **Payment detail and receipt** (`/coophub/coopay/payments/[id]`): Payment breakdown and official printable/downloadable CooPay Receipt (`@react-pdf/renderer`).

### Chunk 4.2 — Disbursement Setup, Rating Eligibility, Phased Payouts & Appendix A2 Biodata Upload (`CP-10` to `CP-15`)
- **Screens**:
  - `CP-10` **Disbursements list** (`/coophub/coopay/disbursements`): Active grants and revolving loan fundings with control numbers, total disbursed, and outstanding balances.
  - `CP-11` **Disbursement setup** (`/coophub/coopay/disbursements/new/setup`): Step 1 of wizard — Fund/Intervention name, Source (`Government Revolving Loan/Donation`, `Donors`, `NGOs`, `SME/Others` + custom source creator), Type (`Grant` vs. `Loan`), Tenure, Recipient Category (`Cooperative`, `Members Directly`, `Target Groups`), and Treatment Method (`Standard Institutional` vs. `Direct`).
  - `CP-12` **Eligibility** (`/coophub/coopay/disbursements/new/eligibility`): Step 2 — Filter/set minimum Cooperative Rating thresholds, mandatory registration & KYC verification cutoff date, and a restricted `Grant Waiver / Exception` override with audit reason.
  - `CP-13` **Payout plan** (`/coophub/coopay/disbursements/new/payout-plan`): Step 3 — Choose `En Bloc (All at once)` or `Phased Payout` with custom user-defined stages linked to cooperative type, plus automatic **Escrow Account (`CP-18`)** routing notice.
  - `CP-14` **Recipients** (`/coophub/coopay/disbursements/new/recipients`): Step 4 — Select eligible cooperatives (with live eligibility badge per cooperative) OR launch Direct Biodata Upload (`CP-15`).
  - `CP-15` **Biodata upload** (`/coophub/coopay/disbursements/new/biodata-upload`): Excel/CSV uploader and column validator for the **Appendix A2 26-field schema** (`COOPID`, `COOPNAME`, `DATEOFREG`, `LASTAGMDATE`, `COOPTYPE`, `REG_ADDR`, `IDENTITYDOC`, `PHONE1..3`, `EMAIL1..3`, `DISBSD_AMT`, `BANK`, `ACCOUNT`, `BVN`, and full Name/Middle/Surname/Phone for `President`, `Secretary`, and `Treasurer`).

### Chunk 4.3 — Control Numbers, Escrow Monitor, Repayments & CooPay Analytics (`CP-16` to `CP-22`)
- **Screens**:
  - `CP-16` **Review and confirm** (`/coophub/coopay/disbursements/new/confirm`): Final verification of `CP-11..15` and automatic generation of the unique **Disbursement Control Number**.
  - `CP-17` **Disbursement detail** (`/coophub/coopay/disbursements/[id]`): Master tracking console showing fund metadata, recipient payout status by phase, repayments recorded against the control number, and **live rollup totals of member-level disbursements and repayments synced from Coopatrix (`IN-02`)**.
  - `CP-18` **Escrow** (`/coophub/coopay/escrow`): Tracks funds held in escrow vs. released across primary, secondary, union, and league cooperatives by disbursement phase.
  - `CP-19` **Repayments** (`/coophub/coopay/repayments`): Repayment schedule and ledger tracked against each disbursement's unique control number (`Standard` collective repayment at end of term vs. `Direct` recipient repayment).
  - `CP-20` **Make a repayment** (`/coophub/coopay/repayments/pay`): Recipient repayment checkout against a Control Number via Wallet, Paystack, or Bank Evidence upload.
  - `CP-21` **My funding** (`/coophub/coopay/my-funding`): Cooperative operator's dedicated view of all funds received, phase release status, outstanding balance, next repayment due date, and quick `Repay` CTA.
  - `CP-22` **CooPay reports and analytics** (`/coophub/coopay/reports`): Reports by LGA, state, gender, and assets, disbursement tracking, and repayment performance charts (`SH-16..18`).

---

## PHASE 5: CooPHuB — Account Submission & Governance (`AS-01` to `AS-08`, `GV-01` to `GV-07`)

### Chunk 5.1 — Audited Annual Account Submission, Fee Gate & Turnaround Time (TAT) Escalation (`AS-01` to `AS-08`)
- **Screens**:
  - `AS-01` **Cooperative set-up** (`/coophub/account-submission/setup`): Self-onboarding form for a cooperative to register its profile on the submission portal, generating a unique Cooperative Identifier and confirmation notice.
  - `AS-02` **Cooperative profile** (`/coophub/account-submission/profile`): Manage cooperative basic info, contacts, and trustees (President, Secretary, Treasurer).
  - `AS-03` **Annual account** (`/coophub/account-submission/annual-account`): Cooperative trustee submission workspace:
    - Enforces **Review Fee Payment Gate** (Upload/Submit disabled until annual review fee is paid via `CP-05`).
    - Accepts audited account file (`PDF`, `Excel`, `Word`).
    - Displays 4-stage status tracker (`Due for Submission -> Submitted -> Pending Approval -> Approved`), downloadable Acknowledgement Receipt, live **Turnaround Time (TAT) Countdown**, Director Escalation notice if TAT is exceeded, and **AGM Clearance Badge** once approved.
  - `AS-04` **Submissions list** (`/coophub/account-submission/review`): Regulator & CAO inbox showing all submissions, remaining TAT countdown, and a dedicated **`Escalated`** tab for overdue reviews sent to the Director's office.
  - `AS-05` **Submission review** (`/coophub/account-submission/review/[id]`): Split-pane audited account viewer, recipient distribution list, TAT timer, and decision panel (`Approve — Grant AGM Clearance`, `Return for Clarification`).
  - `AS-06` **Submission recipients** (`/coophub/account-submission/settings/recipients`): Checkbox configuration specifying who receives each submission (`State Department of Cooperatives`, `State Federation [e.g. LASCOFED]`, `CAO [Area Office]`, `Federation LGA Cooperative Officer`) with their recorded emails.
  - `AS-07` **Turnaround time and escalation** (`/coophub/account-submission/settings/tat`): Configure standard review TAT duration, periodic update intervals to the cooperative, and automatic escalation routing to the Director's office.
  - `AS-08` **Account submission dashboard and reports** (`/coophub/account-submission/reports`): Status KPI tiles, compliance rate charts, and reports by LGA, state, gender, and assets.

### Chunk 5.2 — Governance Compliance, Policy Broadcasts, Alerts & Weekly Ageing (`GV-01` to `GV-07`)
- **Screens**:
  - `GV-01` **Cooperative governance dashboard** (`/coophub/governance`): At-a-glance compliance health card for a cooperative:
    1. **AGM Tracker**: Date of Last AGM, Next AGM Due Date, live countdown badge, and whether Annual Account Approval (`AS-05`) has cleared the cooperative to hold its AGM.
    2. **Executive Tenure Tracker**: Date current executive trustees were sworn in, Tenure Expiration Date, and days remaining per officer.
    3. **Annual Account Status**: Live badge linked to `AS-03`.
  - `GV-02` **Policies and documents** (`/coophub/governance/policies`): Repository of statutory policies from the **Cooperative Act** and cooperative **Bye-Laws**, with PDF document viewer and regulator upload form.
  - `GV-03` **Policy broadcast** (`/coophub/governance/broadcasts`): Regulator composer (TipTap rich text) to select a policy, filter target cooperatives by State/LGA/Type, broadcast notifications, and inspect past broadcast delivery logs.
  - `GV-04` **Compliance and infractions** (`/coophub/governance/infractions`): Regulator surveillance table flagging cooperatives with expiring/expired trustee tenures or pending/overdue annual accounts, filterable by State, LGA, infraction type, and severity, with direct escalation to De-registration (`RG-14`) for gross misconduct.
  - `GV-05` **Alerts and reminders** (`/coophub/governance/alerts`): Countdown monitor and delivery audit log of automated SMS & Email alerts sent to Regulator Officers, Trustees, and Secretaries.
  - `GV-06` **Weekly ageing report** (`/coophub/governance/ageing-report`): Structured ageing matrix (`Due in 30d`, `Due in 7d`, `1–30d Overdue`, `31–90d Overdue`, `90d+ Critical`) filterable by State and LGA with one-click export to `SH-18`.
  - `GV-07` **AGM and executive dates** (`/coophub/governance/dates`): Form to record/update Last AGM date, Next AGM due date, and Executive Trustee sworn-in & tenure end dates.
