# 02. Decoupled Frontend Architecture & Engineering Blueprint (`apps/web`)

**Document Purpose**: Define the exact technical architecture, folder hierarchy, state management boundaries, offline storage model, internationalization engine, and testing strategy for `apps/web` so the system can scale cleanly across **15 modules**, **238 screens**, **34+ countries**, and **7+ languages** without tight coupling.

---

## 1. Core Architectural Principles

1. **Feature-Sliced Domain Isolation**:
   - Each of the 15 domain modules (`enumeration`, `certification`, `registration`, `coopay`, `account-submission`, `governance`, `coopatrix-setup`, `membership`, `sacco`, `financial-management`, `hr-payroll`, `general-services`, `non-financial`, `shared-admin`) is an independent vertical slice under `src/features/<module>/`.
   - Adding, modifying, or disabling a cooperative type (e.g., adding Fishery or Forestry in `non-financial` later) never touches `sacco` or `enumeration`.
2. **Thin App Router Layer (`src/app/`)**:
   - Next.js `page.tsx` and `layout.tsx` files contain **zero business logic**. Their only job is route metadata, permission boundary wrapping (`<RequirePermission />`), and rendering the top-level screen view from `src/features/<module>/components/`.
3. **Adapter-Driven API & Mock Persistence Layer**:
   - Every service method talks to an abstract `ApiRepository` interface.
   - When `NEXT_PUBLIC_API_MODE=mock` (or for endpoints still under backend development), requests are intercepted by a local **Dexie.js (IndexedDB) + Seed Store Adapter** that executes realistic filtering, pagination, duplicate detection, and state transitions in the browser.
   - When `NEXT_PUBLIC_API_MODE=live`, the exact same service call routes through the configured Axios instance to the backend REST API.
4. **Configuration-Over-Code for Multi-Country & Multi-Cooperative Rules**:
   - Geographic hierarchy depths and labels (`Country -> State/Region -> LGA/County -> Ward`), currency formatting, minimum founding members, fee schedules, dynamic questionnaire fields (`EN-10`), and cooperative-type module visibility (`CS-03`) are driven by runtime configuration schemas, never hardcoded `if (country === 'Nigeria')` checks.

---

## 2. Complete Directory Structure (`apps/web`)

```text
apps/web/
├── public/
│   ├── locales/                  # JSON translation bundles (en, fr, sw, ar, ha, yo, ig)
│   ├── manifest.json             # PWA Web App Manifest
│   └── assets/                   # Seals, certificate guilloche SVGs, icons
├── src/
│   ├── app/                      # Next.js App Router (thin routing layer)
│   │   ├── (public)/             # Unauthenticated public routes
│   │   │   ├── login/                        # SH-01 Sign in
│   │   │   ├── reset-password/               # SH-02 Password reset
│   │   │   ├── verify-certificate/[code]/    # CE-07 Public certificate verification
│   │   │   └── coopreg/signup/               # RG-01 Prospective cooperative sign-up
│   │   ├── (portal)/             # Authenticated shell layout (SH-03 Application Shell)
│   │   │   ├── dashboard/                    # SH-04 Home dashboard
│   │   │   ├── notifications/                # SH-05 Notification centre
│   │   │   ├── admin/                        # SH-06..14 Shared Administration
│   │   │   ├── help/                         # SH-15 Integrated Help Centre
│   │   │   ├── reports/                      # SH-16..18 Reports Home & Dynamic Query Builder
│   │   │   ├── third-party/                  # SH-19 Third-party portal view
│   │   │   ├── coophub/                      # CooPHuB Regulator & Operator Modules
│   │   │   │   ├── enumeration/              # EN-01..14
│   │   │   │   ├── certification/            # CE-01..06
│   │   │   │   ├── registration/             # RG-02..18 (CoopReg & De-registration)
│   │   │   │   ├── coopay/                   # CP-01..22 (Levies, Wallet, Disbursements, Repayments)
│   │   │   │   ├── account-submission/       # AS-01..08
│   │   │   │   └── governance/               # GV-01..07
│   │   │   └── coopatrix/                    # Coopatrix Cooperative ERP Modules
│   │   │       ├── setup/                    # CS-01..10
│   │   │       ├── membership/               # MB-01..14
│   │   │       ├── sacco/                    # SC-01..24
│   │   │       ├── finance/                  # FM-01..22
│   │   │       ├── hr-payroll/               # HR-01..24
│   │   │       ├── general-services/         # GS-01..07 (Dividends, Shares, Hire Purchase, AGM/E-Voting)
│   │   │       ├── insurance/                # IC-01
│   │   │       ├── mart-hub/                 # MH-01..04
│   │   │       ├── coophub-funding/          # IN-01..02
│   │   │       └── sectors/                  # NF-01..35 (Livestock, Produce, Crafts, Poultry, Dairy, POS, Consultancy)
│   ├── components/
│   │   ├── ui/                   # shadcn/ui primitives (Radix + Tailwind v4)
│   │   ├── layout/               # SH-03 AppSidebar, TopBar, PlatformSwitcher, GeographyScopePicker, LanguagePicker
│   │   └── shared/               # Reusable domain-agnostic composite widgets:
│   │       ├── data-table/       # TanStack Table v8 with server/client pagination, dynamic columns, export toolbar
│   │       ├── feedback/         # LoadingSkeleton, EmptyState, NoResultsState, ErrorRetryState, NoAccessState
│   │       ├── forms/            # RHF Field wrappers, DynamicFieldRenderer (EN-10), DuplicateWarningBanner, FileDropzone
│   │       ├──modals/            # OtpAuthorisationModal (RG-16), MakerCheckerModal (CS-06), SupervisorKeyModal (NF-30)
│   │       ├── split-workbench/  # SideBySideDocumentReview (OCR / PDF viewer + Form pane)
│   │       ├── workflow/         # WorkflowStatusTimeline, TurnaroundCountdownBadge (AS-03/GV-01)
│   │       └── pdf/              # @react-pdf/renderer templates (Certificates, Receipts, Passbook, Stop Orders, LPF, Payslips)
│   ├── features/                 # 15 Strictly Isolated Feature Modules
│   │   ├── shared-admin/
│   │   ├── enumeration/
│   │   ├── certification/
│   │   ├── registration/
│   │   ├── coopay/
│   │   ├── account-submission/
│   │   ├── governance/
│   │   ├── coopatrix-setup/
│   │   ├── membership/
│   │   ├── sacco/
│   │   ├── financial-management/
│   │   ├── hr-payroll/
│   │   ├── general-services/
│   │   └── non-financial/
│   ├── lib/
│   │   ├── api/                  # Axios instance, auth/tenant interceptors, error normalizer, mock adapter router
│   │   ├── db/                   # Dexie.js IndexedDB tables (offlineDrafts, syncQueue, localMockStore)
│   │   ├── i18n/                 # i18next + react-i18next config, RTL direction controller
│   │   ├── permissions/          # RBAC & geographic hierarchy scope evaluator + Cooperative-Type module matrix
│   │   └── utils/                # Currency formatter, sequential ID generator, date-fns TAT calculators
│   ├── stores/                   # Zustand global client state
│   │   ├── use-auth-store.ts             # Current user, active role, permissions array
│   │   ├── use-context-scope-store.ts    # Active platform (coophub|coopatrix), country, state, lga, cooperative, branch
│   │   ├── use-ui-store.ts               # Sidebar collapsed, active theme, active language & dir (ltr|rtl)
│   │   └── use-offline-sync-store.ts     # Network status, pending Dexie sync queue count, last synced timestamp
│   └── types/                    # Shared TypeScript contracts
│       ├── geography.types.ts
│       ├── hierarchy.types.ts
│       ├── permissions.types.ts
│       ├── dynamic-fields.types.ts
│       └── api.types.ts
├── tests/
│   ├── unit/                     # Vitest unit & component tests
│   └── e2e/                      # Playwright end-to-end user journey tests
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 3. State Management & Data Flow Architecture

We enforce a strict boundary between **Server/Domain State**, **Global Client Session State**, **Local Form State**, and **Offline Persistent State**:

```text
+-----------------------------------------------------------------------------------+
|                                 REACT COMPONENTS                                  |
|  (Pure presentation, reads hooks, dispatches form/mutation actions)               |
+-------------------+---------------------+---------------------+-------------------+
                    |                     |                     |
      [Server Data & Mutations]   [UI & Scope Context]   [Forms & Validation]
                    |                     |                     |
                    v                     v                     v
         +--------------------+  +------------------+  +--------------------+
         |  TanStack Query v5 |  |  Zustand Stores  |  | React Hook Form +  |
         |  (Domain Hooks)    |  |  (Session/Scope) |  | Zod Schemas        |
         +---------+----------+  +------------------+  +---------+----------+
                   |                                             |
                   |         [Offline Draft Persistence]         |
                   |                     |                       |
                   v                     v                       v
         +--------------------+  +------------------+            |
         | Feature Services   |<>| Dexie.js         |<-----------+
         | (*.service.ts)     |  | (IndexedDB)      |
         +---------+----------+  +------------------+
                   |
                   v
         +--------------------+
         | Axios Client       |
         | (Interceptors /    |
         |  Mock Adapter)     |
         +--------------------+
```

### 3.1 Query Key Factory Convention (TanStack Query)
Every feature module defines a strongly-typed Query Key Factory in `src/features/<module>/hooks/query-keys.ts` that automatically includes the active geographic or branch scope so switching states/branches in the top bar invalidates and refetches views cleanly:
```ts
export const enumerationKeys = {
  all: ['enumeration'] as const,
  registers: (scope: GeoScope, dbVersion: 'first_frozen' | 'second_verified', filters: RegisterFilters) =>
    [...enumerationKeys.all, 'register', scope, dbVersion, filters] as const,
  detail: (id: string) => [...enumerationKeys.all, 'detail', id] as const,
  inbox: (scope: GeoScope, channel?: IntakeChannel) =>
    [...enumerationKeys.all, 'inbox', scope, channel] as const,
  customFields: (countryId: string, stateId?: string) =>
    [...enumerationKeys.all, 'custom-fields', countryId, stateId] as const,
};
```

---

## 4. Geography, Hierarchy & RBAC Engine (`src/lib/permissions/`)

### 4.1 Geographic Scope Filtering (Section 3 & 4)
Every API request and client view is scoped by the active user's **Geographic Jurisdiction**:
- `SUPER_ADMIN` (Africoopers): Sees all 34+ countries, continental rollups, and can drill into any Country -> State/Region -> LGA/County -> Ward.
- `NATIONAL_REGULATOR` / `NATIONAL_APEX` (e.g., Federal Director, National Registrar, CFN President): Locked to their `countryId`; sees all states/regions (including Nigeria's 38 registration units: 36 states + FCT + Federal Dept) and national totals.
- `STATE_DIRECTOR` / `STATE_FEDERATION`: Locked to their `stateId`; sees all LGAs/Area Offices within their state.
- `LOCAL_CAO` / `LGA_APEX_OFFICER`: Locked to their `lgaId` (Area Office); sees applications, levies, and account submissions in their area.
- `COOPERATIVE_OPERATOR` (Trustees & Cooperative Admin): Locked to their `cooperativeId` (and optionally scoped to a `branchId` in Coopatrix).

### 4.2 Cooperative Type -> Coopatrix Module Visibility Matrix (`CS-03`, Appendix B)
In Coopatrix, the sidebar (`SH-03`) dynamically enables modules based on the cooperative's configured `cooperativeType` and `hierarchyLevel` (`PRIMARY`, `UNION`, `FEDERATION`, `CONFEDERATION`):
- **Core Modules (Always Enabled for All Cooperatives)**:
  - `CS` (Setup & Branches), `MB` (Membership), `FM` (Financial Management), `HR` (HR & Payroll), `GS` (Dividends, Shares, Hire Purchase, AGM & E-Voting), `MH` (Mart Hub), `IN` (CooPHuB Funding On-Lending), `SH` (Reports & Help).
- **Conditional Sector Modules**:
  - `SC` (SACCO Savings, Loans, Stop Orders, Credit Life, Funeral): Enabled for `SAVINGS_AND_CREDIT`, `THRIFT_AND_CREDIT`, `RESOURCE_SOCIETIES`, and `MULTIPURPOSE`.
  - `IC` (Insurance Cooperatives): Enabled for `INSURANCE`.
  - `NF` (Non-Financial Workflows): Dynamically mounts the sub-navigation matching the cooperative's sector (`LIVESTOCK_MARKETING`, `PRODUCE_MARKETING`, `ARTS_CRAFTS`, `POULTRY`, `SMALL_STOCK`, `PIGGERY`, `DAIRY`, `RETAIL_SUPERMARKET`, `CONSULTANCY`, plus Multipurpose access).

---

## 5. Offline-First & IndexedDB Strategy (Dexie.js)

To satisfy Section 6.1 (*"online and offline access"*) and field enumeration realities:
1. **`offlineFormDrafts` Table**:
   - Automatically persists in-progress forms (Enumeration Questionnaire `EN-04`, CoopReg Application Steps `RG-04`, Membership Application `MB-04`, Staff Record `HR-03`) on every keystroke (debounced 500ms) so field personnel never lose data if connectivity drops or the browser closes.
2. **`offlineTransactionQueue` Table**:
   - Queues front-office SACCO teller postings (`SC-06`), Treasurer small-cash collections (`SC-08`), Dairy Centre milk collection journals (`NF-20`), and Supermarket POS till sales (`NF-29`) when offline, assigning a provisional offline receipt reference and syncing automatically when connectivity returns.
3. **`referenceCache` Table**:
   - Caches the active country's States, LGAs, Wards, Banks (`SH-12`), Measurement Units (`CS-07`), Published Prescribed Fees (`CP-03`), and Custom Questionnaire Fields (`EN-10`) for offline lookup.

---

## 6. Internationalization (`i18next`) & RTL Engine (`SH-14`)

1. **7 Supported Launch Locales**:
   - `en` (English — Default, LTR)
   - `fr` (French — LTR)
   - `sw` (Swahili — LTR)
   - `ar` (Arabic — **RTL**)
   - `ha` (Hausa — LTR)
   - `yo` (Yoruba — LTR)
   - `ig` (Igbo — LTR)
2. **In-App Translation Override Store (`SH-14`)**:
   - The `SH-14` screen allows Administrators to add languages, edit any translation key in-app, and mark translations as `Approved`.
   - A custom `i18next` backend plugin merges base static JSON bundles (`/locales/{lng}/{ns}.json`) with live Admin-approved translation overrides from the API/Dexie cache.
   - Untranslated labels fall back gracefully to the English (`en`) string while displaying a subtle indicator badge when an Administrator has "Translation Inspector Mode" toggled on.
