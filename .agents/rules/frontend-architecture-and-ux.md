# Frontend Architecture, Design System & Anti-Drift Rules

## 1. World-Class Visual Craft & Anti-AI-Slop Rules (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
- **Mandatory Style Reference**: Before building any screen, consult `docs/implementation_plans/06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`.
- **Zero Debug/Spec Clutter & Layman-Friendly Copy in Production UI**: NEVER display developer/specification codes (`SH-01`, `EN-04`, `FM-20`, `CP-01`, `CS-03`, `Q-G1`, `Section 4`, `14 Screens`, or raw 2-letter module prefix badges like `SH`, `EN`, `CE`), state simulator buttons (`Test States: Loading | Empty`), or "Evaluation Mode Persona Switchers" inside page headers, cards, descriptions, modals, or navigation bars. All user-facing copy must be written in plain, natural language for a layman user (cooperative members, farmers, clerks, tellers, and ministry officers), using only globally standard or official product abbreviations (`CooPHuB`, `Coopatrix`, `CoopReg`, `CooPay`, `SACCO`, `AGM`, `ISO`, `PDF`, `SMS`, `OTP`, `POS`, `etc.`). All persona switching, screen ID inspection, and state simulation MUST live strictly inside JSDoc comments, `data-screen-id` attributes, or the collapsible floating `<DevInspectorDock />` at the bottom-end corner.
- **Pure Typographic Headings**: Do NOT place decorative Lucide icons next to every `CardTitle` or section heading. Use clean eyebrow overlines (`11px uppercase tracking-[0.08em] text-muted-foreground`) + bold tight titles (`tracking-tight text-balance`).
- **Unified Bento Ledger Strips**: Render KPI metrics inside a single unified container divided by `1px` internal hairlines (`divide-x divide-border`) rather than 4 separate floating boxed cards.
- **5 Master Screen Archetypes**: Every screen must follow its assigned archetype (A: Editorial Split-Canvas Auth/Public, B: Bento Ledger Dashboard, C: Unified Surface Register/Inbox, D: 50/50 Split-Pane Document/OCR Workbench, E: Step-Wizard / Teller Terminal / Ceremonial Print Studio).
- **Screen ID Traceability in Code**: Every screen component MUST include a JSDoc header referencing its official Specification Screen ID and Document number (e.g., `// Screen ID: CP-17 | Disbursement Detail | Spec Doc 4, Section 5`).

## 2. Decoupled Data & Mock-First API Contract Pattern
Because backend endpoints across CooPHuB and Coopatrix may be delivered incrementally or evolve as pending clarifications (`Q-*` and `N1..N54`) are resolved:
- **Never call `axios` or `fetch` directly inside a React component.**
- Component -> calls `features/<module>/hooks/use<Action>.ts` (TanStack Query) -> calls `features/<module>/services/<module>.service.ts` -> calls `lib/api/client.ts`.
- Provide a unified **Service Adapter / Mock Interceptor** (`NEXT_PUBLIC_USE_MOCK_API=true` by default during frontend phase development) backed by realistic, persistent in-browser data (via Dexie.js / IndexedDB or structured mock stores). This guarantees that:
  1. Every workflow (creating a record, maker-checker approval, OCR review, paying a levy, issuing a certificate, posting a SACCO teller transaction, running payroll) is **100% interactive and testable end-to-end in the browser**.
  2. Switching to the live backend requires changing zero UI or hook code—only pointing the service layer to the live REST endpoints.

## 3. Dynamic Engines (No Hardcoding)
Three areas of the specification explicitly require runtime configurability without code changes:
1. **Questionnaire Field Builder (`EN-10`)**:
   - Super Admins can add custom fields (`text`, `number`, `date`, `select`, `file`) per country or state.
   - `<DynamicQuestionnaireFields />`, the Register table (`EN-02`), and the Report Builder (`SH-17`) must dynamically read the active custom field definitions and render inputs, table columns, and filter predicates automatically.
2. **Cooperative Type Module Matrix (`CS-03`, Appendix B)**:
   - Sidebar navigation in Coopatrix (`SH-03`) dynamically filters visible modules based on the active cooperative's configured type (e.g., SACCO sees `SC-*`; Livestock Cooperative sees `NF-07..16`; Dairy sees `NF-20..26`; Supermarket sees `NF-27..31`; all cooperatives see `MB-*`, `FM-*`, `HR-*`, `GS-*`).
3. **Country & State Configurable Parameters (`SH-10`, `SH-11`, `SH-13`)**:
   - Address hierarchy labels (e.g. Nigeria: `State -> LGA -> Ward`; Kenya: `County -> Sub-County -> Ward`), currency formatting (`NGN ₦`, `KES KSh`, `GHS GH₵`, `USD $`, `XOF CFA`), and registration thresholds (minimum founding members, meetings, supervision months) must be read from the active Country/State configuration context.

## 4. RTL & Multilingual Readiness (`SH-14`)
- Use Tailwind CSS v4 logical properties everywhere:
  - Use `ms-*` / `me-*` instead of `ml-*` / `mr-*`
  - Use `ps-*` / `pe-*` instead of `pl-*` / `pr-*`
  - Use `start-*` / `end-*` instead of `left-*` / `right-*`
  - Use `text-start` / `text-end` instead of `text-left` / `text-right`
- Switching the language selector to **Arabic (`ar`)** must immediately flip `<html lang="ar" dir="rtl">` and mirror the sidebar, breadcrumbs, tables, and form layouts seamlessly.
