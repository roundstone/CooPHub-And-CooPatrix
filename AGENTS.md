# CooPHuB & Coopatrix — Workspace Agentic Rules (`AGENTS.md`)

> **MANDATORY DIRECTIVE FOR ALL AI AGENTS**: Read and follow these rules strictly before creating, modifying, or deleting any code in this repository. These rules prevent architectural drift, enforce visual and functional consistency across all 238 specified screens, and guarantee that the system remains decoupled, scalable, and maintainable.

---

## 1. Incremental ("Chunk-by-Chunk") Execution Protocol

1. **NEVER implement the entire system or multiple large modules in a single pass.**
2. **Follow the Phased Implementation Plans** in `docs/implementation_plans/`:
   - `00_MASTER_IMPLEMENTATION_PLAN.md`
   - `01_BRAND_IDENTITY_AND_UI_DESIGN_SYSTEM.md`
   - `02_DECOUPLED_FRONTEND_ARCHITECTURE.md`
   - `03_PHASED_EXECUTION_ROADMAP_COOPHUB.md`
   - `04_PHASED_EXECUTION_ROADMAP_COOPATRIX.md`
   - `05_OPEN_QUESTIONS_AND_DECISION_LOG.md`
3. **One Sub-Phase / Chunk at a time**:
   - Scope each implementation session to **one specific chunk** (typically 3–8 closely related screens or 1 core infrastructure layer).
   - Before writing code for a chunk, verify the target Screen IDs (e.g., `SH-01..05`, `EN-01..04`, `SC-01..05`) against the specification documents in `docs/frontend_specifications_flows_&_screens/`.
   - After completing a chunk, run type-checking (`tsc --noEmit`), linting, and unit/component tests, and update the progress tracker in `docs/implementation_plans/00_MASTER_IMPLEMENTATION_PLAN.md`.

---

## 2. Frontend Location & Approved Tech Stack

All frontend application code lives exclusively in **`apps/web/`**.

| Layer | Mandatory Technology | Rules & Constraints |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) + TypeScript (Strict) | No `any`. Use server components for route shells/metadata and client components (`'use client'`) for interactive tables, forms, offline sync, and charts. |
| **Styling & UI** | Tailwind CSS v4 + `shadcn/ui` + Lucide React | Use semantic CSS variables / `@theme` tokens from `01_BRAND_IDENTITY_AND_UI_DESIGN_SYSTEM.md`. Never hardcode hex values in feature components. **Always use `shadcn/ui` `<Select>` (`@/components/ui/select`) for all select/dropdown fields—never raw HTML `<select>` tags.** Support RTL (`dir="rtl"` for Arabic) using logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`). |
| **API Client** | Axios (`src/lib/api/client.ts`) | Single configured Axios instance with request/response interceptors for Auth tokens, tenant/geography headers, language locale, and standardized error normalization. |
| **Server State** | TanStack Query v5 | All remote data fetching and mutations MUST go through custom domain hooks (`useQuery`, `useMutation`) with structured query key factories. No raw `useEffect` data fetching. |
| **Client State** | Zustand | Use ONLY for global client/session UI state (active platform context CooPHuB vs. Coopatrix, active geographic scope, active cooperative/branch switcher, sidebar state, offline queue status). Never duplicate TanStack Query server cache in Zustand. |
| **Forms & Validation** | React Hook Form + Zod | Every form schema must be defined in a dedicated `*.schema.ts` file using Zod and connected via `@hookform/resolvers/zod`. Field-level error flags are mandatory (`Section 7`). |
| **Data Tables** | TanStack Table v8 | All register, ledger, inbox, and report lists must use the shared `<DataTable />` wrapper supporting server/client pagination, sorting, multi-column filtering, dynamic custom columns (from `EN-10`), and export triggers. |
| **Charts** | Recharts | Wrapped in responsive, theme-aware chart containers with empty-state and loading-skeleton fallbacks. |
| **i18n & RTL** | `i18next` + `react-i18next` | 7 core languages: English (`en`, default), French (`fr`), Swahili (`sw`), Arabic (`ar`, RTL), Hausa (`ha`), Yoruba (`yo`), Igbo (`ig`). Never hardcode user-facing strings; use translation keys with human-readable English fallbacks. |
| **Dates** | `date-fns` | All dates, turnaround time (TAT) countdowns, and ageing reports must format through locale-aware `date-fns` helpers. |
| **Notifications** | `sonner` | Use for toast feedback on mutations, duplicate warnings, and offline queue notifications. |
| **Rich Text** | TipTap | Used for Help Centre article authoring (`SH-15`), policy broadcasts (`GV-03`), approval/rejection letters (`MB-06`), and consultancy proposals (`NF-33`). |
| **PDF Generation** | `@react-pdf/renderer` | Used for client-side printable artifacts: Certificates (`CE-03`), De-registration notices (`RG-18`), CooPay receipts (`CP-09`), Digital Passbooks (`MB-08`), Stop-Order forms (`SC-11`), Payslips (`HR-20`), Instruction Sheets & LPFs (`NF-11`, `NF-14`). |
| **Offline Storage** | Dexie.js (IndexedDB) | Used for offline draft persistence (enumeration questionnaires `EN-04`, registration steps `RG-04`, teller/POS/milk collection offline queues) with background sync. |
| **Testing** | Vitest + React Testing Library + Playwright | Unit/component tests for schemas, calculation helpers, and critical UI workflows; Playwright for E2E critical paths. |

---

## 3. Strict Decoupled Architecture (Feature-Sliced Design in `apps/web`)

To ensure the 15 modules across CooPHuB and Coopatrix remain decoupled and easy to scale:

```text
apps/web/src/
├── app/                      # Next.js App Router (thin routing layer ONLY — no business logic)
│   ├── (public)/             # SH-01, SH-02, CE-07, RG-01, public Mart preview
│   ├── (coophub)/            # CooPHuB Regulator & Operator portal routes (EN, CE, RG, CP, AS, GV)
│   ├── (coopatrix)/          # Coopatrix Cooperative ERP routes (CS, MB, SC, FM, HR, GS, IC, MH, IN, NF)
│   └── (shared)/             # Shared administration, reports builder, help centre, settings (SH-04..19)
├── components/
│   ├── ui/                   # Pure shadcn/ui primitives (Button, Dialog, Table, Input, etc.)
│   ├── shared/               # Cross-platform composite components (DataTable, PageHeader, StatusBadge, OtpModal, FileDropzone, DuplicateWarningBanner, PrintableDocumentModal, DynamicFormRenderer)
│   └── layout/               # Application Shell (SH-03): AppSidebar, TopBar, ContextSwitcher, GeographyBreadcrumb, NotificationDrawer (SH-05)
├── features/                 # Domain modules — strictly isolated by module prefix!
│   ├── shared-admin/         # SH-06..19 (Users, Roles, Audit, Countries, Geographies, Banks, Configs, Languages, Help, Report Builder)
│   ├── enumeration/          # EN-01..14
│   ├── certification/        # CE-01..07
│   ├── registration/         # RG-01..18 (includes De-registration RG-14..18)
│   ├── coopay/               # CP-01..22 (Levies, Wallet, Disbursements, Escrow, Repayments)
│   ├── account-submission/   # AS-01..08
│   ├── governance/           # GV-01..07
│   ├── coopatrix-setup/      # CS-01..10
│   ├── membership/           # MB-01..14
│   ├── sacco/                # SC-01..24
│   ├── financial-management/ # FM-01..22
│   ├── hr-payroll/           # HR-01..24
│   ├── general-services/     # GS-01..07, IC-01, MH-01..04, IN-01..02
│   └── non-financial/        # NF-01..35 (Livestock, Produce, Crafts, Poultry, Dairy, Supermarket POS, Consultancy)
├── lib/                      # Core infrastructure adapters (api, auth, i18n, db/dexie, pdf, permissions, utils)
├── stores/                   # Zustand global stores (auth-store, tenant-context-store, ui-store, offline-sync-store)
└── types/                    # Global shared TypeScript contracts (geography, hierarchy, permissions, pagination, api)
```

### Feature Module Encapsulation Rule
Every folder inside `src/features/<module>/` MUST follow this internal structure:
- `components/` — Feature-specific UI components and screen views (named with Screen IDs in JSDoc, e.g., `/** Screen EN-06: Submission Review (OCR Side-by-Side) */`).
- `hooks/` — TanStack Query hooks (`useEnumerationList`, `useSubmitQuestionnaire`, etc.).
- `services/` — Pure API service functions calling `apiClient` (or the mock adapter when `NEXT_PUBLIC_API_MODE=mock`).
- `schemas/` — Zod validation schemas and inferred form types.
- `types/` — Domain TypeScript interfaces.
- `mocks/` — Deterministic, realistic African cooperative seed data so every screen works out-of-the-box before backend endpoints are connected.
- `index.ts` — Explicit public barrel export. **Features must NEVER deep-import internal files from another feature.** Cross-feature communication happens strictly via shared types, URL search params, or public barrel exports.

---

## 4. Universal Screen & UX Standards (Section 8 Compliance)

Every single screen implemented MUST implement all 12 universal behaviours from **Document 1, Section 8**:
1. **5 Mandatory UI States**: Every data-driven screen/section MUST handle:
   - `loading` (structured shimmer skeletons matching layout geometry)
   - `empty` (illustrative empty state with primary CTA)
   - `no-results` (when filters/search match nothing, with a "Reset filters" button)
   - `error` (clear error alert with a `Retry` action button)
   - `no-access` (403 permission boundary screen when user lacks RBAC or geographic scope)
2. **Permission & Geographic Scope Gating**: Menus, tabs, and action buttons must read from the permission hook (`usePermissions()`) and geographic hierarchy context (`Super Admin -> National -> State/Region -> LGA/Area Office -> Cooperative -> Branch`).
3. **Tabular Numerals**: All financial amounts, control numbers, serial numbers, membership numbers, and metrics MUST use `font-mono tabular-nums`.
4. **Country-Dynamic Labels**: Never hardcode `"State"`, `"LGA"`, or `"₦"`. Always resolve geographic level labels (`country.addressLabels.level1`, `level2`, `level3`), currency symbol, and measurement units from the active Country context (`SH-10`).
5. **Status & Approval History**: Any record moving through a workflow (Registration, Account Submission, Maker-Checker Branch Admin, Loan Application, De-registration, Disbursement) must render a `<WorkflowStatusTimeline />` showing current status and who changed it when.
6. **Duplicate Detection Banner**: Forms creating cooperatives (`EN-04`, `RG-01`) or members (`MB-04`) must support real-time duplicate warning banners (`<DuplicateWarningBanner />`) comparing potential matches.
7. **Printable / Saveable / Shareable Responses**: Every cooperator transaction response, receipt, certificate, passbook view, and proceeds sheet must provide `Print`, `Download PDF`, and `Share` actions.
8. **Pending Clarification Resiliency**: For screens marked *"Partly specified"* or *"Pending clarification"* in the docs, build clean, extensible, config-driven UI components using the specification's stated fields, and isolate open rules in a `config.ts` or feature flag so they can be updated in one place once Mr. Ope / stakeholders confirm.
9. **Layman-Friendly Copy & Zero Developer/Spec Abbreviations in the UI**:
   - **NEVER display internal engineering or specification codes** (such as `SH-01`, `EN-04`, `CE-07`, `RG-09`, `CP-01`, `CS-03`, `MB-04`, `SC-06`, `FM-20`, `Q-G1`, `Section 4`, `14 Screens`, or raw 2-letter module prefix badges like `SH`, `EN`, `CE`) anywhere in user-facing UI text, page titles, metadata, button labels, descriptions, table cells, or toast notifications.
   - Keep specification IDs strictly inside JSDoc comments (`/** Screen EN-04 */`) or non-visual test attributes (`data-screen-id="EN-04"`).
   - Write all user-facing text for a layman user (cooperative members, farmers, clerks, tellers, and ministry officers). Only use globally standard or official product abbreviations (e.g., `CooPHuB`, `Coopatrix`, `CoopReg`, `CooPay`, `SACCO`, `AGM`, `ISO`, `PDF`, `SMS`, `OTP`, `POS`, `etc.`), and spell out domain terms clearly.
