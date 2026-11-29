# 04. Phased Execution Roadmap — Part 2: Coopatrix ERP Modules (Phases 6 to 12)

**Document Purpose**: Detailed chunk-by-chunk implementation guide for **Coopatrix** across **Phases 6–9 (Sprint 1 Core: Setup, Membership, Day-1 Dividends, SACCO, Financial Management, HR & Payroll)** and **Phases 10–12 (General Services, Insurance, Mart Hub, CooPHuB Integration, Non-Financial Cooperative Sector Verticals, and Offline PWA Hardening)**, covering **143 screens**.

---

## PHASE 6: Coopatrix Sprint 1A — Cooperative Setup, Branches, Membership & Day-1 Dividends (`CS-01..10`, `MB-01..14`, `GS-01..04`)

### Chunk 6.1 — Coopatrix Setup, 4-Tier Hierarchy, Maker-Checker Branches & Measurement Units (`CS-01` to `CS-10`)
- **Screens**:
  - `CS-01` **Cooperative dashboard** (`/coopatrix/setup/dashboard`): Real-time cooperative operational dashboard (members by status, active branches, share capital, savings/loan summaries, module shortcuts).
  - `CS-02` **Cooperative administrators** (`/coopatrix/setup/admins`): Super Administrator screen to provision and manage Cooperative Administrators and reset passwords.
  - `CS-03` **Cooperative type and setup** (`/coopatrix/setup/type`): Multi-step cooperative configuration wizard:
    - Choose **Hierarchy Tier**: `Primary Cooperative` (individuals), `Union` (primaries as branches), `Federation` (unions as branches), or `Confederation/League` (federations as branches), validating against country minimum membership (`SH-13`).
    - Choose **Functional Cooperative Category & Sub-Type** from the complete Appendix B catalog, plus the **"Bouquet of Preference" Module Selector** for Multipurpose Cooperatives (allowing a multipurpose society to activate any combination of sector modules, HR coverage areas, and compulsory/optional field toggles at setup).
    - Include **Day-1 Dividend & 21-Field Share Class Configuration Step** (linked to `GS-01` & `GS-03`).
  - `CS-04` **Cooperative profile** (`/coopatrix/setup/profile`): Maintain cooperative identity, bye-laws upload, registration certificate reference, contact info, and default accounting/currency settings.
  - `CS-05` **Branches** (`/coopatrix/setup/branches`): Branch Maintenance — pre-seeded with the default **`Head Office`** branch; allows creating additional branches (or linking member cooperatives as branches for Unions/Federations) with status tracking (`Awaiting Super Admin Activation` -> `Active`).
  - `CS-06` **Branch administrators and approvals** (`/coopatrix/setup/branch-approvals`): Dual-control governance workbench:
    1. Cooperative Admin creates a Branch Administrator (`Awaiting Checker Approval`).
    2. Checker approves/rejects the Branch Administrator (**Maker-Checker flow**).
    3. Super Administrator activates newly created branches.
  - `CS-07` **Measurement units** (`/coopatrix/setup/units`): Configure **Countable Units** (`quantity`, `currency`, `crates`, `heads`, `bags`) and **Uncountable Units** (`non-liquid weight [Kg, Pounds, tonnes]`, `liquid volume [Litre, Millilitre]`, `length/space [Inches, Feet, sq.m, hectares]`, `distance [km]`).
  - `CS-08` **Cooperators, non-cooperators and vendors** (`/coopatrix/setup/directory`): Unified onboarding and management directory for Cooperators, Non-Cooperators (open access for data growth & mart hub), and Vendors.
  - `CS-09` **Cooperator home** (`/coopatrix/portal`): Self-service member portal launching available cooperative activities (Savings, Loan Eligibility Check, Passbook, Dividend Statement, Mart Hub, Produce Delivery, E-Voting).
  - `CS-10` **Request and response** (`/coopatrix/portal/requests`): Universal cooperator activity request form supporting both countable and uncountable unit quantities, generating an instant system response card that is **Printable, Saveable (PDF), and Shareable (WhatsApp/Email)**.

### Chunk 6.2 — Membership Lifecycle: Register, Online Application, Board Assessment & Sequential Numbering (`MB-01` to `MB-07`)
- **Screens**:
  - `MB-01` **Membership dashboard** (`/coopatrix/membership`): Real-time metrics by status (`Active`, `Dormant`, `New`, `Past Member`, `Suspended`, `Expelled`), gender/age breakdown, branch distribution, and AGM participation rate.
  - `MB-02` **Members register** (`/coopatrix/membership/register`): Permanent statutory register where exited members are marked `Past Member (Inactivated)` and **never deleted**, with instant search by name/membership number and branch/status filters.
  - `MB-03` **Member profile** (`/coopatrix/membership/register/[id]`): 360° member dossier — Personal & Contact details, sequential Membership Number, Branch, Next of Kin / Nominee, Employer details, Scanned KYC Documents (or Certificate of Registration + Board Resolution for Secondary Cooperatives), linked Shares (`GS-03`), Savings (`SC-05`), Loans (`SC-19`), Dividends (`GS-02`), AGM Participation & Training (`MB-13`), and full historical transaction archive.
  - `MB-04` **Membership application** (`/coopatrix/membership/apply`): Soft-registration / online application form dynamically adapting document uploads for **Primary Cooperatives** (National ID, Employer Payslip, Foreign National Passport + Work/Residence Permit, optional Credit Bureau search fee) vs. **Secondary Cooperatives** (Certificate of Registration, Board Resolution).
  - `MB-05` **Applications list** (`/coopatrix/membership/applications`): Manager / Management Board queue of pending membership applications.
  - `MB-06` **Assessment and letter** (`/coopatrix/membership/applications/[id]`): Side-by-side review of application, scanned KYC documents, and creditworthiness check; Board decision panel (`Approve` / `Reject`) that automatically generates a formatted, printable **Approval or Rejection Letter** dispatched to the applicant.
  - `MB-07` **Joining payment and membership number** (`/coopatrix/membership/applications/[id]/payment`): Records payment of the **Non-Refundable Entrance Fee** and **Refundable Minimum Shares** per cooperative bye-laws. Upon confirmation, automatically generates a **Unique Sequential Membership Number** (incorporating Branch, Gender, and sequence code, e.g., `MB-HO-F-2026-00142`), enters the member into `MB-02`, and issues a Digital Passbook (`MB-08`).

### Chunk 6.3 — Digital Passbook, Teller Barcode/Biometric Lookup, Member Exit, Nominee Takeover & Day-1 Dividends/Shares (`MB-08..14`, `GS-01..04`)
- **Screens**:
  - `MB-08` **Digital passbook** (`/coopatrix/membership/passbook/[memberId]`): Interactive digital passbook displaying all accounts held by the member, running balances, fees, and printable passbook statement.
  - `MB-09` **Teller member lookup** (`/coopatrix/membership/teller-lookup`): High-speed front-office lookup supporting **Barcode Scanner input**, **Biometric verification hook (WebAuthn / fingerprint device adapter)**, or Membership Number, displaying member photo, signature specimen, and one-click jump to Transaction Posting (`SC-06`).
  - `MB-10` **Member exit (De-registration)** (`/coopatrix/membership/exit/[memberId]`): Processes member exit via **Death**, **Expulsion (by Management Board)**, or **Voluntary Withdrawal**:
    - Automatically computes net settlement due: `(Refundable Shares + Savings + Dividends/Money Owed to Member) - (Outstanding Loans & Advances)`.
    - Records payout to member/family (or routes Death cases to **Nominee Takeover `MB-11`**).
    - Transitions member to `Past Member (Inactivated)` and permanently locks their Membership Number from re-allocation.
  - `MB-11` **Nominee takes over** (`/coopatrix/membership/exit/[memberId]/nominee-takeover`): Zero-payout succession flow on a member's death where the registered Next of Kin / Nominee elects to join: transfers 100% of deceased's Savings, Shares, Loans, and Advances to the nominee and issues the nominee a **brand-new sequential Membership Number**.
  - `MB-12` **Suspension (Process #3)** (`/coopatrix/membership/suspensions`): Full procedural workflow: `Identify Cause/Trigger (Variants A–E: Board cause, Member request, Disqualification, General-Meeting special resolution, Pending investigation) -> Serve Written Notice -> Record Member Oral/Written Response -> Board Hearing Resolution -> Secretary 7-Day Written Notice -> Automated Privilege Restriction (Blocks voting, nomination & new services while retaining capital credits) -> 7-Day General Meeting Appeal Tracker -> Automatic Lift on Rectification or Expiry`.
  - `MB-13` **Participation and training** (`/coopatrix/membership/participation`): Tracks AGM & Special General Meeting (SGM) attendance and manages the **Training Recommender & Exposure Registry** across `Leadership`, `Management`, and `Member Trainings` (capturing **Training Agency Name, Dates, Participants List, Location, and Cost**).
  - `MB-14` **Membership reports** (`/coopatrix/membership/reports`): All 19 statutory Membership & Governance analysis reports (Age, Gender, Status, Contact, Next-of-Kin analysis, De-registered with reasons, Suspended, Expelled, Suspensions awaiting approval, All Members, By Branch, Share Contributions, AGM/SGM Attendance, Leadership & Training) linked to `SH-16..18`.
  - **Day-1 Dividends & Shares (`GS-01` to `GS-04` — Processes #2 & #4)**:
    - `GS-01` **Dividend setup & declaration** (`/coopatrix/general-services/dividends/setup`): Full year-end surplus & statutory reserve waterfall, supporting `Full-Year Patronage`, `Fractional-Year Patronage`, and **Calculation Variants A–C** (`Straight-line on share capital`, `Blended on shares + savings`, `Time-weighted pro-rata average`) and **7 Lifecycle Views** (`Declare Dividend`, `Declared List`, `Updated`, `Approved by AGM`, `Rejected/Loop back`, `Cancelled`, `Paid`).
    - `GS-02` **Member dividends & distribution** (`/coopatrix/general-services/dividends/ledger`): Per-member dividend ledger with tax withholding calculation and **Distribution Variants D–F** (`Cash payout with tax statement`, `Credit to savings/prime account`, `Reinvestment as additional shares`).
    - `GS-03` **Share register & 21-field class configurator** (`/coopatrix/general-services/shares/register`): Implements the **21-field "Add Shares" schema** (`Name`, `Registration`, `Is Default Member Shares`, `Members Only`, `Is Repurchasable`, `Par Value`, `Can Earn Dividend`, `Priority`, `Minimum/Maximum Value`, `Has Voting Right`, `Vote Right Formula`, `Enjoys Patronage Refund`, `Unit Cost`, `Total Threshold/Available`, and the 4 GL Accounts: `Cash`, `Legal Capital`, `Excess`, `Treasury`), the 4 approval queues (`Add Shares`, `List New Shares`, `Shares Awaiting Approval`, `Approved Shares`), and **Lifecycle Variants A–F** (Admission minimum gate, Additional subscription with 20% cap check, Board-approved transfer, Transmission on death/insolvency, 14-day calls on unpaid shares, and Capital-adequacy-checked redemption).
    - `GS-04` **Share reports** (`/coopatrix/general-services/shares/reports`): Share Contributions and Share Performance reports.

---

## PHASE 7: Coopatrix Sprint 1B — SACCO Module (`SC-01` to `SC-24`)

### Chunk 7.1 — Savings Products, Creditworthiness Gate, 1:1 Ratio Teller Posting & Passbook Reconciliation (`SC-01` to `SC-09`)
- **Screens**:
  - `SC-01` **SACCO dashboard** (`/coopatrix/sacco`): Executive monitor of Total Savings Pool, Active Loans Portfolio, Loan-to-Savings Ratio, Overdrawn Accounts, Dormant Accounts, and New Accounts by branch.
  - `SC-02` **Savings products** (`/coopatrix/sacco/savings/products`): Configure Compulsory Savings and branded products (`Save-As-You-Earn`, `Christmas Savings`, `Target Deposit`) with management-set Minimum Balance and Annual Interest Rate (calculated automatically on lowest monthly balance and paid at financial year-end).
  - `SC-03` **Savings accounts** (`/coopatrix/sacco/savings/accounts`): Filterable directory of member savings accounts (`Active`, `Dormant`, `Overdrawn`, `Closed`) with Institutional vs. Community SACCO mode badges.
  - `SC-04` **Open a savings account** (`/coopatrix/sacco/savings/accounts/new`): Enforces the two statutory gates: (1) Applicant MUST be an active member in `MB-02`, and (2) Built-in **Creditworthiness Criteria Validation Check** must pass. Automatically generates a sequential account number (branch/gender encoded).
  - `SC-05` **Savings account detail** (`/coopatrix/sacco/savings/accounts/[id]`): Complete ledger & digital passbook mirror showing balance, minimum balance lock, accrued lowest-monthly-balance interest, fees, and transaction history.
  - `SC-06` **Post a transaction (Teller Workbench)** (`/coopatrix/sacco/teller`): Rapid deposit/withdrawal posting linked to Barcode/Biometric Member Lookup (`MB-09`). **Enforces the strict 1:1 Security Rule**: blocks any savings withdrawal if the member's outstanding loan balance exceeds a 1:1 ratio against remaining savings, displaying a clear visual ratio gauge.
  - `SC-07` **Bank deposit slip and receipt** (`/coopatrix/sacco/deposits/bank-slip`): Records member bank deposit slips for extra deposits (Institutional SACCO) or regular savings/loan instalments (Community SACCO), updates the digital passbook, and prints an official SACCO Receipt.
  - `SC-08` **Treasurer collections** (`/coopatrix/sacco/deposits/treasurer`): Community-based SACCO workflow for the Treasurer to record small cash collections from members, issue instant receipts, update passbooks, and log subsequent batch bank deposits.
  - `SC-09` **Passbook reconciliation** (`/coopatrix/sacco/reconciliation`): Real-time reconciliation monitor comparing Member Passbook balances against the General Ledger (`FM-17`), highlighting any discrepancy for immediate one-click investigation and clearance.

### Chunk 7.2 — Institutional Stop Orders & Employer Deduction Allocation (`SC-10` to `SC-12`)
- **Screens**:
  - `SC-10` **Stop orders** (`/coopatrix/sacco/stop-orders`): Registry of active, new, and modified employer salary stop orders covering Savings, Loans, and Funeral Scheme premiums.
  - `SC-11` **Stop-order form** (`/coopatrix/sacco/stop-orders/new`): Generates a printable/signable Employer Stop-Order Authorization Form (standalone for savings/funeral, or bundled jointly with an Institutional Loan Application `SC-15`) and tracks dispatch status to the employer.
  - `SC-12` **Employer deductions** (`/coopatrix/sacco/employer-deductions`): Batch payroll deduction workbench — upload the employer's monthly deduction soft copy (CSV/Excel) alongside the printout reference, auto-match employees to SACCO members, automatically split and allocate each deduction across the member's **Savings Account**, **Loan Repayment**, and **Funeral Scheme Premium**, flag unmatched exceptions, and batch-update all member passbooks.

### Chunk 7.3 — Loans Eligibility, Credit Committee vs. Manager Decisions, Upfront Insurance & Offsetting (`SC-13` to `SC-19`)
- **Screens**:
  - `SC-13` **Loan products** (`/coopatrix/sacco/loans/products`): Configure `Ordinary Loans`, `Emergency Loans`, `Quick Loans`, and custom products with interest rates, max tenor, and **Loan-to-Savings Multiplier Ratio**.
  - `SC-14` **Loan eligibility check** (`/coopatrix/sacco/loans/eligibility`): Instant calculator for members, Loans Clerks (Institutional), or Credit Committee (Community): computes Maximum Qualified Loan Amount based on savings ratio, Monthly Instalment, **Upfront Credit Life Insurance / Admin Fee**, and (for Institutional SACCOs) **Projected Take-Home Pay After Repayment**.
  - `SC-15` **Loan application** (`/coopatrix/sacco/loans/apply`): Full loan application bundled with the **Loan Stop-Order Form (`SC-11`)** for institutional members. Includes the **Loans Clerk Lower-Qualification Advisory State** (where a member who qualifies for less than requested can accept the lower advised amount or ask the clerk to discard the application).
  - `SC-16` **Loans Application Register** (`/coopatrix/sacco/loans/register`): Statutory queue routing Ordinary & Community loans to the **Credit Committee** and Emergency/Quick loans to the **SACCO Manager**.
  - `SC-17` **Loan decision** (`/coopatrix/sacco/loans/register/[id]`): Role-gated approval workbench:
    - **Credit Committee Mode**: Reviews eligibility, instalment, and savings security for Ordinary/Community loans; records committee decision and communicates rejections.
    - **Manager Mode**: Rapid approval/rejection for Emergency/Quick loans.
  - `SC-18` **Loan disbursement** (`/coopatrix/sacco/loans/disbursement/[id]`): Deducts the **Credit Life Insurance & Loan Administration Fee** upfront (crediting the dedicated Insurance/Credit Life GL Account), computes Net Payout, captures **Manager Electronic Funds Transfer (EFT) Authorisation**, and disburses the loan.
  - `SC-19` **Loan account** (`/coopatrix/sacco/loans/accounts/[id]`): Active loan dossier with amortization schedule, repayment history (via Employer Stop Order `SC-12` or Bank Slip `SC-07`), **Multi-Mode Loan Offsetting** (offset against shares/savings, top-up refinancing, guarantor offset), and **Inter-Cooperative Code-less Loan Repayment Intake** (accepting repayments on behalf of partner cooperatives without codes).

### Chunk 7.4 — Credit Life Insurance Events, Funeral Scheme & 29 SACCO Reports (`SC-20` to `SC-24`)
- **Screens**:
  - `SC-20` **Loan insurance settings** (`/coopatrix/sacco/insurance/settings`): Configure all loan insurance fields with per-field toggles to make each `Optional` or `Compulsory`, plus credit life rate %.
  - `SC-21` **Loan insurance events** (`/coopatrix/sacco/insurance/events`): Processes the two statutory credit life events:
    1. **Member Death or Permanent Incapacity**: Clears 100% of the outstanding loan balance from the Credit Life Insurance Account so the family/guarantors bear zero debt.
    2. **Early Loan Repayment**: Automatically computes and refunds the pro-rata unearned insurance premium for the remaining loan period back to the member.
  - `SC-22` **Funeral scheme setup** (`/coopatrix/sacco/funeral-scheme/setup`): Configure the Funeral Scheme (`Compulsory` or `Optional` per cooperative), monthly premium amount (integrated with Employer Stop Orders `SC-12`), and benefit tiers for the Member, Immediate Spouse/Children, and Dependants.
  - `SC-23` **Funeral claim** (`/coopatrix/sacco/funeral-scheme/claims`): Claim intake and payout workbench — member or next-of-kin submits claim form with uploaded **ID Document** and **Death Certificate**; tracks verification, approval, and claim payout.
  - `SC-24` **SACCO reports** (`/coopatrix/sacco/reports`): Complete catalog of all **29 statutory SACCO reports & registers** specified in Section 6.6 (Uncleared cheques, New overdrawn accounts, Savings posting journal, Savings portfolio analysis, Large movements, Changes, Dormant accounts, Product posting journals, New stop orders & charges, Member postings, New savings accounts, New & disbursed loans, Bad loan postings, Customer statements, Share performance, Withdrawal notices, Cash-out register, Lock-away register, Daily posting summaries, Vouchers, Cash teller reports, Cash registers, Treasury register, Cash-from-bank security register, Branch cash delivery register, Monthly statistics by branch, Budget/workplan targets vs. achievements, Electronic transfers, Cash specification, Closed accounts).

---

## PHASE 8: Coopatrix Sprint 1C — Financial Management (`FM-01` to `FM-22`)

### Chunk 8.1 — Finance Core, 7-Dimension Chart of Accounts, Multi-Currency & Period Close (`FM-01` to `FM-04`)
- **Screens**:
  - `FM-01` **Finance dashboard** (`/coopatrix/finance`): Real-time financial health console — Cash & Bank Liquidity, Profitability, Cost-to-Income Ratio, Budget vs. Actual % Variance, Receivables/Payables Ageing, and Revenue vs. Expenditure trend charts across branches.
  - `FM-02` **Chart of accounts and dimensions** (`/coopatrix/finance/chart-of-accounts`): Interactive hierarchical Chart of Accounts tree + manager for the **7 Mandatory Transaction Dimensions** (`Branch`, `Unit of Measurement`, `Cost Centre`, `Department`, `Section`, `Account`, `Product`) against one unified database.
  - `FM-03` **Currencies** (`/coopatrix/finance/currencies`): Multi-currency accounting configurator linked to `SH-10` with exchange rate table and revaluation history.
  - `FM-04` **Period close** (`/coopatrix/finance/period-close`): Pre-close checklist and lock manager to close **Months, Quarters, and Financial Years** accurately across all branches.

### Chunk 8.2 — Fixed Assets, Procurement Lifecycle & Warehouse/Stores (`FM-05` to `FM-13`)
- **Screens**:
  - `FM-05` **Fixed asset categories** (`/coopatrix/finance/assets/categories`): Define asset categories & sub-categories, useful life span, residual/disposal values, depreciation methods (`Straight Line`, `Reducing Balance`, custom), and **Ownership Groups** with affected GL ledgers and parent groups.
  - `FM-06` **Asset register** (`/coopatrix/finance/assets/register`): Full fixed asset register with automated depreciation schedule calculator, valuation, and asset disposal workflow.
  - `FM-07` **Purchase requisitions** (`/coopatrix/finance/procurement/requisitions`): Raise departmental purchase requisitions with real-time **Vote Book / Budget-Exceeded Check** before approval.
  - `FM-08` **Quotations** (`/coopatrix/finance/procurement/quotations`): Issue RFQs to approved suppliers (`FM-10`), enter received quotations, and evaluate them in a **Side-by-Side Supplier Quotation Comparison Matrix** to select the winning bid.
  - `FM-09` **Purchase orders** (`/coopatrix/finance/procurement/orders`): Generate official Local Purchase Orders (LPOs) to the winning supplier and track delivery status.
  - `FM-10` **Suppliers** (`/coopatrix/finance/procurement/suppliers`): Approved vendor/supplier registry with tax ID, bank details, order history, and ledger balance.
  - `FM-11` **Stock items and movements** (`/coopatrix/finance/stores/stock`): Multi-store inventory catalog with live quantities, unit valuations, **Re-Order Level Alert Badges**, and movement audit logs.
  - `FM-12` **Goods received notes (GRN)** (`/coopatrix/finance/stores/grn`): Match incoming deliveries against Purchase Orders (`FM-09`); posting a GRN **automatically updates warehouse stock (`FM-11`) and posts the corresponding General Ledger inventory/creditor entries (`FM-17`)**.
  - `FM-13` **Stock issues, requisitions and counts** (`/coopatrix/finance/stores/operations`): Record stock issues by staff/item/quantity/date, manage sub-store requisitions, generate **Quarterly, Half-Yearly & Annual Stock Sheets**, and enter manual physical stock counts with variance adjustment.

### Chunk 8.3 — AP, AR, Electronic Matching, General Ledger, Imprest, Cheque Printing, Budgets & IFRS Reports (`FM-14` to `FM-22`)
- **Screens**:
  - `FM-14` **Payments and vouchers (Accounts Payable)** (`/coopatrix/finance/ap/payments`): Supplier & non-supplier cash/bank payments, Purchase Vouchers, Payment Vouchers, Sales Invoice Clearance, and handoff to Cheque Printing (`FM-20`).
  - `FM-15` **Electronic matching** (`/coopatrix/finance/matching`): Dual-mode **Electronic Creditor Matching** (matching supplier invoices, GRNs, and payment vouchers) and **Electronic Customer Matching** (matching customer invoices and bank/cash receipts).
  - `FM-16` **Receipts and sales vouchers (Accounts Receivable)** (`/coopatrix/finance/ar/receipts`): Customer & non-customer cash/bank receipts, bank deposits, sales vouchers, and **automatic receipt/invoice printing**.
  - `FM-17` **Journals and notes (General Ledger)** (`/coopatrix/finance/gl/journals`): Multi-branch GL journal entry workbench ( enforcing 7-dimension tagging and balanced debits/credits), **Recurring Journal Vouchers**, Credit Notes, Debit Notes, and Invoice Posting.
  - `FM-18` **Bank deposit slips and reconciliation** (`/coopatrix/finance/gl/reconciliation`): Daily bank deposit slips, automated **Bank Statement vs. Ledger Reconciliation**, Daily Cash Reconciliation, and Suspense Account Reconciliation.
  - `FM-19` **Petty cash and imprest** (`/coopatrix/finance/gl/imprest`): Petty cash voucher disbursement and **Imprest Issue & Surrender/Retirement** workflow.
  - `FM-20` **Cheque printing** (`/coopatrix/finance/ap/cheque-printing`): Automated cheque printing queue with bank-aligned MICR/cheque leaf print template preview (`@react-pdf/renderer`).
  - `FM-21` **Budgets** (`/coopatrix/finance/budgets`): Supports both **Top-Down** and **Bottom-Up** budgeting methodologies, formula-driven budget allocations across branches/cost centres, vote-book controls, and live variance analysis.
  - `FM-22` **Finance reports** (`/coopatrix/finance/reports`): All **30+ statutory and IFRS financial reports** (Monthly Performance [Budget vs. Actual, % Variance, Profit Margin, Cost-Income Ratio], Trial Balance, Income & Expenditure Statement, IFRS Balance Sheet, Cash Flow & Cash Flow Forecasts, Liquidity, Suspense/Bank/Daily Cash Reconciliations, Chart of Accounts, Voucher & Imprest Reports, Debtors & Creditors [Daily/Monthly/Annual], Stock/Inventory, Obsolete/Expired Stock, Budget-Exceeded Report, Fixed Asset Register, Budget/Vote Book, Payroll Summary, Tax Reports [VAT, PAYE], Posting Journals, Large Movements, Overdrawn Accounts, Tellers' Journal, Cheque Deposits, and the statutory **Withdrawal Notice Register** with signatures).

---

## PHASE 9: Coopatrix Sprint 1D — HR & Payroll (`HR-01` to `HR-24`)

### Chunk 9.1 — Workforce Dashboard, 10-Section Staff Dossier & 15 Standardized HR Process Workbenches (`HR-01` to `HR-18`)
- **Screens**:
  - `HR-01` **HR dashboard** (`/coopatrix/hr`): Workforce headcount by branch/department, active leave count, open vacancies, turnover rate, and monthly payroll cost trend.
  - `HR-02` **Staff list** (`/coopatrix/hr/staff`): Searchable employee directory shared dynamically with Payroll (`HR-19`).
  - `HR-03` **Staff record** (`/coopatrix/hr/staff/[id]`): Comprehensive 10-section employee master file shared with Payroll:
    1. Personal Information (with Photo & Certificates upload)
    2. Recruitment & Appointment
    3. Previous Service History
    4. Professional Body Memberships
    5. Research Records
    6. Work Permits (for expatriate/cross-border staff)
    7. Seminar & Conference Attendance
    8. Publications
    9. Pension & Statutory IDs
    10. Compensation, Allowances & Bank Details
  - **15 Standardized HR Process Workbenches (`HR-04` to `HR-18`)** — built with a unified, extensible `<HrProcessWorkbench />` architecture (KPI header + filterable list + process form + approval status + link to `HR-03` staff record):
    - `HR-04` **Performance management and evaluation** (`/coopatrix/hr/performance`)
    - `HR-05` **Medical scheme administration** (`/coopatrix/hr/medical-scheme`)
    - `HR-06` **HR budgeting** (`/coopatrix/hr/budgeting`)
    - `HR-07` **Manpower planning** (`/coopatrix/hr/manpower-planning`)
    - `HR-08` **Recruitment and selection** (`/coopatrix/hr/recruitment`)
    - `HR-09` **Salary administration and reward** (`/coopatrix/hr/salary-administration`)
    - `HR-10` **Skills inventories and audits** (`/coopatrix/hr/skills-inventory`)
    - `HR-11` **Promotion** (`/coopatrix/hr/promotions`)
    - `HR-12` **Training** (`/coopatrix/hr/training`)
    - `HR-13` **Career management** (`/coopatrix/hr/career-management`)
    - `HR-14` **Employee turnover** (`/coopatrix/hr/turnover`)
    - `HR-15` **Health and safety** (`/coopatrix/hr/health-safety`)
    - `HR-16` **Discipline and termination** (`/coopatrix/hr/discipline`)
    - `HR-17` **Employee scheduling** (`/coopatrix/hr/scheduling`)
    - `HR-18` **Leave and sabbatical leave** (`/coopatrix/hr/leave`)

### Chunk 9.2 — Monthly Payroll Engine, Instant Payslips, Statutory Deductions, Staff Loans & Reports (`HR-19` to `HR-24`)
- **Screens**:
  - `HR-19` **Payroll run and summary** (`/coopatrix/hr/payroll/run`): Select payroll period, pull live employee salaries/allowances (`HR-03`/`HR-09`), apply user-defined statutory deductions (`HR-21`) and active staff loan instalments (`HR-22`), review the **Monthly Payroll Summary**, approve, and post the consolidated payroll voucher to Finance GL (`FM-17`).
  - `HR-20` **Payslips** (`/coopatrix/hr/payroll/payslips`): Instant digital and printable PDF Payslips (`@react-pdf/renderer`) itemizing basic pay, allowances, statutory deductions (PAYE, Pension, NHF/NSSF), staff loan deductions, and net pay.
  - `HR-21` **Statutory deduction rates** (`/coopatrix/hr/payroll/deductions`): User-defined statutory deduction rules engine supporting percentage rates, progressive tax bands, fixed fees, and employer/employee split ratios per country.
  - `HR-22` **Staff loans** (`/coopatrix/hr/payroll/staff-loans`): Staff loan issuance, automated amortization schedules, and direct payroll deduction linkage.
  - `HR-23` **Salary budgeting** (`/coopatrix/hr/payroll/salary-budgets`): Departmental salary budget builder comparing projected payroll vs. actual monthly payroll runs (`HR-19`) and syncing with Finance Budgets (`FM-21`).
  - `HR-24` **HR and payroll reports** (`/coopatrix/hr/reports`): All **20 statutory HR & Payroll reports** (Personnel records, Medical scheme, HR budget, Manpower planning, Recruitment & selection, Salary & reward, Skills, Performance, Training, Career management, Health & safety, Discipline & termination, Leave, Payslips, Interdepartmental transfers, Tax [PAYE], Monthly deductions, Statutory deductions, Staff loans, Staff allowances).

---

## PHASE 10: Coopatrix — Extended General Services, Insurance, Mart Hub & CooPHuB Integration (`GS-05..07`, `IC-01`, `MH-01..04`, `IN-01..02`)

### Chunk 10.1 — Hire Purchase, Online AGM & Live E-Voting, and Insurance Cooperatives (`GS-05..07`, `IC-01`)
- **Screens**:
  - `GS-05` **Hire purchase (Process #5)** (`/coopatrix/general-services/hire-purchase`): Complete 9-step lifecycle (`Submit HP Request with pro-forma invoice -> Validate eligibility & debt-service limit -> Approve & issue Letter of Offer -> Deposit & Disbursement -> Single Repayment -> Bulk Repayment -> Single vs Bulk Approval of Repayments -> Cancel HP -> Final payment ownership transfer & Reports`) across **4 Variants A–D** (Direct coop-funded, Third-party asset finance intermediary, Group/chit-fund bidding, Deposit-backed savings pledge freeze).
  - `GS-06` **AGM management (Process #8)** (`/coopatrix/general-services/agm`): Schedule Annual & Special General Meetings with 15–28 day notice rules (syncing dates with CooPHuB Governance `GV-07`), publish agenda & audited financial statements, validate quorum, track live digital & in-person member attendance (auto-feeding `MB-13`), and manage floor motions.
  - `GS-07` **E-voting (Process #8)** (`/coopatrix/general-services/e-voting`): Secure one-member-one-vote ballot console for executive trustee elections and AGM resolutions with simple/special majority logic across **5 Voting Modes A–E** (`Physical in-person`, `Hybrid in-room e-voting`, `Fully online video + e-voting with verification receipt`, `Pre-AGM early online voting opening 7–14 days prior`, and `Proxy voting with max proxy cap`).
  - `IC-01` **Insurance cooperative (Process #9)** (`/coopatrix/insurance`): Dedicated workbench for both the **Cooperative Insurance Company** (Life & General underwriting) and **Cooperatives acting as Brokers**: policy product setup, member policy underwriting, **3 Premium Collection Variants A–C** (`Annual`, `Fixed-deposit interest funding where withdrawal terminates cover`, `Group policy with 6-month waiting period`), and **3 Claims Settlement Variants D–F** (`Direct reimbursement`, `Cashless hospital/garage provider network`, and `Two-stage Independent Claims Assessment Board` with blue book/title deed/death certificate).

### Chunk 10.2 — Cooperators' Mart Hub (Processes #6 & #7) & CooPHuB Loan On-Lending Integration (`MH-01..04`, `IN-01..02`)
- **Screens**:
  - `MH-01` **Mart hub (Process #6)** (`/coopatrix/mart-hub`): Virtual marketplace supporting **4 Actor Flows**:
    1. **Coopatrix Cooperators**: Browse and buy at discounted member prices.
    2. **Non-Coopatrix Cooperators**: Register cooperative & board details + pay platform access fee to unlock member pricing.
    3. **Non-Cooperators**: View both **Discounted Member Price** and **Marginally Higher Market Price** side-by-side (can purchase at market price or apply to join a virtual cooperative).
    4. **Vendors**: Verified external and member sellers.
    Supports **5 Selling Variants A–E** (`Open auction/bidding`, `Sealed e-tender`, `Direct contract sale`, `Consignment`, `Advance payment against delivery`).
  - `MH-02` **Listing detail** (`/coopatrix/mart-hub/[id]`): Product/service showcase with dual Member vs. Market pricing, vendor verification badge, countable/uncountable unit selector, cart checkout, and order tracking code dispatch.
  - `MH-03` **Vendor set-up, KYC and item approval (Process #7)** (`/coopatrix/mart-hub/admin/approvals`): Two-stage Administrator moderation workbench: (1) Review and approve/reject multi-window Vendor KYC registrations (`CS-08`), and (2) **Approve or reject uploaded vendor goods & services before they can be displayed publicly** on `MH-01`.
  - `MH-04` **Vendor listings & procurement (Process #7)** (`/coopatrix/mart-hub/vendor`): Dedicated portal for Vendors to upload product/service listings (with unit prices, quantities, and delivery options) and manage **4 Procurement Variants A–D** (`Centralised bulk buying`, `Vendor-Managed Inventory [VMI]`, `Horizontal delivery consolidation`, and `Vendor-financed consignment`).
  - `IN-01` **Funds received from CooPHuB** (`/coopatrix/coophub-funding`): Displays institutional government/donor revolving loans and grants disbursed to the cooperative on CooPHuB (`CP-17`/`CP-21`), including Control Number, tenure, escrow phases, and agreed lending terms.
  - `IN-02` **Lending funds to members (On-Lending Bridge)** (`/coopatrix/coophub-funding/[controlNumber]/on-lending`): Dedicated workflow (sitting outside the standard SACCO loan flow per Section 6.11) where members apply for sub-loans from a CooPHuB intervention fund under the cooperative's bye-laws or funder terms; tracks member disbursements and repayments and **automatically syncs aggregate cooperative-level disbursement & repayment totals back to CooPHuB (`CP-17`)**.

---

## PHASE 11: Coopatrix — Non-Financial Cooperative Sector Verticals (`NF-01` to `NF-46`)

### Chunk 11.1 — Common Produce Marketing, Arts & Crafts, Poultry, Hatchery, Small Stock & Piggery (`NF-01..06`, `NF-17..19`)
- **Screens**:
  - `NF-01` **Member deliveries** (`/coopatrix/sectors/marketing/deliveries`): Record member produce/product deliveries (sorghum, beans, millet, groundnuts, watermelon, maize, horticulture, fish, broilers, graded eggs, pigs), assign owner item codes (and **tamper-proof member tags** for broilers), and credit member produce accounts.
  - `NF-02` **Product register and coding** (`/coopatrix/sectors/marketing/product-coding`): Specialized registry for **Arts, Crafts & Natural Resources** (basket-weaving, grass works, pottery, stone cutting, leather works, knitting/sewing, forestry/tree nurseries) capturing Member Name, ID Number, Contact, Size, and unique item barcode.
  - `NF-03` **Weighing, grading and pricing** (`/coopatrix/sectors/marketing/pricing`): Weigh and sort items by quality grade, set cost price and bye-law commission %, apply retail markup, or apply member-agreed **Price per Kg** (for small stock and piggery).
  - `NF-04` **Sales** (`/coopatrix/sectors/marketing/sales`): Market and sell member produce, buy-and-resell stock, value-added items (where members receive cost price), and cross-border stock; record buyer receipts.
  - `NF-05` **Member payments and statements** (`/coopatrix/sectors/marketing/payouts`): Periodic (weekly/monthly) member settlement engine deducting **Transport/Collection Fees, Cash Advances, Farm Inputs, Packaging, and Cooperative Commission**, generating printable Member Produce Statements.
  - `NF-06` **Stock and daily inspection** (`/coopatrix/sectors/marketing/inspection`): Daily floor inspection logger recording **Weight Loss, Price Reductions, Expiry Dates, and Damaged Products per Member**.
  - `NF-17` **Producer-model operations** (`/coopatrix/sectors/livestock-poultry/producer-model`): For Poultry (Broilers & Layers) and Piggery cooperatives running the **Producer Model** — track cooperative bulk purchases of chicks/layers/pigs and feed, allocate flocks/herds to member caretakers, process **Monthly Member Wages**, and record slaughter/weighing/egg-grading/packaging for sale.
  - `NF-18` **Hatchery** (`/coopatrix/sectors/livestock-poultry/hatchery`): Breeder flock management, egg incubation batch tracking, hatch rate analytics, and day-old chick sales to broiler farmers.
  - `NF-19` **Small stock orders and advances** (`/coopatrix/sectors/livestock-poultry/small-stock`): Goats & sheep marketing workflow — source buyer quotas/orders, mobilize farmers, issue instruction sheets & tags on delivery, disburse farmer cash advances, verify buyer delivery, and settle farmer payouts with **differential commission rates (higher commission for non-members)**.

### Chunk 11.2 — Livestock Marketing: Farmers -> Cooperative -> AMCU -> Meat Commission (`NF-07` to `NF-16`)
- **Screens**:
  - `NF-07` **Notice and quota** (`/coopatrix/sectors/cattle/quotas`): Track Meat Commission (MC) public notices, submit cooperative cattle quota requests, and record allocated quotas.
  - `NF-08` **Collection and offers** (`/coopatrix/sectors/cattle/collections`): Broadcast collection dates to members and non-members, capture farmer animal sale offers, and issue cooperative acceptance responses.
  - `NF-09` **Animal registration and ear-tagging** (`/coopatrix/sectors/cattle/ear-tagging`): Register each delivered animal with Owner Name, Colour, Sex, Cooperative Name, Brand Mark, Planned Deductions, and **Ministry of Agriculture Cattle Identification Ear-Tag Code + Cooperative Code** for end-to-end traceability.
  - `NF-10` **Ownership and permits** (`/coopatrix/sectors/cattle/permits`): Record statutory ownership verification by a **Veterinary Officer, Police Officer, or Traditional Chief**, capture the **Veterinary Movement Permit**, and log **Truck Seal Number**.
  - `NF-11` **Instruction sheet for AMCU** (`/coopatrix/sectors/cattle/instruction-sheet`): Generate and print the statutory **AMCU Instruction Sheet** (Owner, Colour, Sex, Cooperative, Brand, Transport Cost, Insurance, Government Levy).
  - `NF-12` **Quarantine** (`/coopatrix/sectors/cattle/quarantine`): 21-day quarantine tracker for disease diagnosis & treatment, logging quarantine expenses (**Herders, Water, Feed**) per batch/animal.
  - `NF-13` **Movements** (`/coopatrix/sectors/cattle/movements`): Track and print multi-level animal movement manifests (`Collection Centre -> Quarantine -> AMCU -> Meat Commission`, or `Direct to MC`).
  - `NF-14` **Slaughter sheet and Livestock Proceeds Form (LPF)** (`/coopatrix/sectors/cattle/slaughter-lpf`): Record the MC **Slaughter Sheet / Kill Sheet** (Date Received, Date Slaughtered, Carcass Weight, Gov Levy, Animal ID) and automatically generate a printable **Livestock Proceeds Form (LPF) per animal per member** (calculating Gross Value, Gov Levy, Transport/Quarantine deductions, **AMCU Commission**, **Cooperative Commission** [or Cooperative-only commission on Direct MC sales], and **Net Amount Due to Farmer**).
  - `NF-15` **Proceeds and payments** (`/coopatrix/sectors/cattle/settlements`): Track cascading settlement (`MC pays AMCU -> AMCU pays Cooperative -> Cooperative pays Cattle Owner with LPF`, or `MC -> Cooperative -> Owner` direct).
  - `NF-16` **Reconciliation and performance** (`/coopatrix/sectors/cattle/reconciliation`): Automated 3-way record validation and reconciliation across **Cooperative, AMCU, and Meat Commission**, plus Member vs. Non-Member performance analytics.

### Chunk 11.3 — Dairy Collection & Processing Plant, Supermarket Retail POS & Consultancy (`NF-20` to `NF-35`)
- **Screens**:
  - **Dairy Cooperative Suite (`NF-20` to `NF-26`)**:
    - `NF-20` **Milk collection and testing** (`/coopatrix/sectors/dairy/collection`): Log raw milk intake at regional collection centres and main plant; record quality testing results (lactometer/butterfat/acidity), weight/litres, and cooling tank assignment.
    - `NF-21` **Milk journals, notes and uploads** (`/coopatrix/sectors/dairy/journals`): Manage Collection Journals, Centre Delivery Notes, Credit Sales to Processors, Rejected/Returned Milk Notes, Inter-Salesman Transfers, Delivery Payments, and **Milk Data-Logger CSV/Device Upload** (consolidating member deliveries automatically).
    - `NF-22` **Member milk accounts and proceeds sheet** (`/coopatrix/sectors/dairy/member-accounts`): Price consolidated monthly deliveries using the cooperative's pricing model, deduct inputs/AI/transport/commission, and generate monthly payouts with printable **Member Milk Proceeds Sheets**.
    - `NF-23` **Dairy stores** (`/coopatrix/sectors/dairy/stores`): Dairy-specific LPOs, stock receipts, damaged goods, stock-taking valuation, store/cashier parameters, and periodic reconciliation.
    - `NF-24` **AI service** (`/coopatrix/sectors/dairy/ai-service`): Artificial Insemination (AI) semen straw stock issue, technician dispatch, and conception/service monitoring per farmer herd.
    - `NF-25` **Transport** (`/coopatrix/sectors/dairy/transport`): Milk fleet Vehicle Records, Work Tickets, and Fuel/Consumables/Service cost ledger.
    - `NF-26` **Processing and products** (`/coopatrix/sectors/dairy/processing`): Track UHT Pasteurisation/Sterilisation runs and value-added by-product manufacturing (**Yoghurt, Ghee, Butter**) and wholesale/retail sales.
  - **Supermarket Retail Suite (`NF-27` to `NF-31`)**:
    - `NF-27` **Re-order and receiving** (`/coopatrix/sectors/retail/receiving`): Main stock sheet monitor with automated re-order alerts to approver, supplier ordering, **Debit Note generator for rejected damaged/expired goods**, Delivery Note verification, Goods Received Note (GRN), and POS stock sync.
    - `NF-28` **Pricing** (`/coopatrix/sectors/retail/pricing`): Cost-plus-markup Pricing Sheet calculator and authorized **Supervisor Price Override** log.
    - `NF-29` **Point of sale (POS)** (`/coopatrix/sectors/retail/pos`): High-speed Cashier Till Terminal supporting barcode scanning, Cash & Member Credit sales, automated Receipt / Credit Invoice printing, Goods Exchanges, **Teller Shift Changes**, and an **Exit Security Gate Verification Screen** flagging unpaid goods at exit.
    - `NF-30` **Close of business** (`/coopatrix/sectors/retail/close-of-business`): Cashier till clearing, **Till Roll Summary Printout**, and **Supervisor Key Cash Verification & Variance Sign-Off Modal**.
    - `NF-31` **Loyalty points** (`/coopatrix/sectors/retail/loyalty`): Digital replacement for paper bonus stamps — tracks points earned per member purchase, year-end profitability bonus redemption rules, and printable **Member Loyalty Point Statements**.
  - **Consultancy & Sector Reports (`NF-32` to `NF-35`)**:
    - `NF-32` **Services and rates** (`/coopatrix/sectors/consultancy/services`): Supports both **Primary Model** (member consultants & qualifications directory) and **Secondary/Union Model** (salaried staff offering audit, inspection, bookkeeping, member education, and strategic planning to primary cooperatives), plus service rate cards.
    - `NF-33` **Requests, quotations and tenders** (`/coopatrix/sectors/consultancy/tenders`): Client service requests, secondary-model **Needs Assessments**, TipTap Proposal/Quotation builder, and Tender Award tracker.
    - `NF-34` **Assignments and billing** (`/coopatrix/sectors/consultancy/assignments`): Assign member consultants or salaried employees to awarded projects, track deliverable completion, bill clients, and process member consultant payouts at agreed rates.
    - `NF-35` **Non-financial reports** (`/coopatrix/sectors/reports`): Complete sector reporting suite across Livestock (Cattle collected, LPF, MC Summary, Kill Sheet, 3-Way Reconciliation, Quarantine Expenses), Produce/Crafts, Poultry, Piggery, Dairy, Supermarket, Consultancy, and the 11 newly mapped sector verticals (`SH-16..18`).

### Chunk 11.4 — Newly Mapped Hybrid Coopatrix Sector Verticals (`NF-36` to `NF-46` — Processes #1 & #10–#19)
- **Screens**:
  - `NF-36` **Members' deposits workbench (Process #1)** (`/coopatrix/sectors/members-deposits`): Multi-channel deposit intake and allocation across `Compulsory Savings`, `Voluntary/Demand Deposits`, `Fixed/Term Deposits`, and `Target/Special Savings` supporting **Variants A–F** (`Over-the-counter cash`, `Mobile money M-Pesa/OPay/USSD callback`, `Bank transfer & suspense upload`, `Employer payroll check-off`, `Field-agent mobile collection sheet with dual control`, and `Member portal pending declaration`).
  - `NF-37` **Fishery cooperative (Process #10)** (`/coopatrix/sectors/fishery`): Input procurement (boats, engines, nets, ice/cold-chain) & fishing credit, landing site catch intake (weighed/graded by species & quality with landing receipt), cold storage/filleting/smoking/drying processing, wholesale/export/auction sales, and periodic payout settlement across **Variants A–C** (`Capture fisheries`, `Aquaculture pond/cage farming`, and `Shared vessel & gear leasing`).
  - `NF-38` **Tourism cooperative (Process #11)** (`/coopatrix/sectors/tourism`): Member tourism asset onboarding (homestays, lodges, guides, transport, cultural troupes, crafts), itinerary & tour package design, multi-channel booking & escrow payment collection, duty roster rotation & quality feedback, and payout settlement across **Variants A–C** (`Community-Based Tourism [CBT]`, `Tour guides & operators pool`, and `Hospitality & eco-lodge marketing`).
  - `NF-39` **Forestry & tree nursery cooperative (Process #12)** (`/coopatrix/sectors/forestry`): Seed & nursery stock raising, seedling distribution & member woodlot/forest plot GIS mapping, sustainable harvesting plans & government forestry/transit permits, timber/pole/non-timber aggregation & grading, and sales/carbon-credit revenue distribution across **Variants A–C** (`Commercial tree nursery`, `Sustainable timber & pole marketing`, and `Carbon-credit & ecosystem-services aggregation`).
  - `NF-40` **Entertainment & creative cooperative (Process #13)** (`/coopatrix/sectors/entertainment`): Creative member & IP catalog registration (music, film, theatre, events, equipment), booking/production contracting & shared studio/gear scheduling, event ticketing & streaming/licensing royalty collection, and royalty split payout across **Variants A–C** (`Performing arts & event booking`, `Shared production studio & equipment pool`, and `Copyright/royalty collection`).
  - `NF-41` **Manufacturing & industrial cooperative (Process #14)** (`/coopatrix/sectors/manufacturing`): Bulk raw material procurement & QC, production planning & work-order scheduling (linking member artisans/workers to machines & shifts), multi-stage manufacturing & batch QA inspection, finished goods warehousing & B2B/CoopMart order fulfilment, and piece-rate/patronage settlement across **Variants A–C** (`Worker-owned factory`, `Shared-facility/common-service centre`, and `Cottage-industry decentralized assembly`).
  - `NF-42` **Butchery & meat processing cooperative (Process #15)** (`/coopatrix/sectors/butchery`): Live animal/carcass sourcing & veterinary ante/post-mortem inspection, abattoir slaughter & cold-room dressing (recording hot/cold carcass weight, hides, offal), carcass breakdown into prime/retail cuts & processed meats (sausages, minced meat, biltong) with batch barcode pricing, retail counter/institutional cold-chain sales, and daily yield vs. carcass weight reconciliation across **Variants A–C** (`Retail butchery & meat shop`, `Cooperative abattoir & slaughterhouse`, and `Value-added meat processing`).
  - `NF-43` **Bakery & cafeteria cooperative (Process #16)** (`/coopatrix/sectors/bakery-cafeteria`): Standardized recipe/Bill-of-Materials (BOM) setup & ingredient store requisition, daily baking batch & kitchen production tracking (dough/portion counts, oven cycles, finished loaves/meals, wastage), counter POS/canteen meal-voucher/wholesale van route distribution, unsold perishable return/discount clearance, and daily shift cash & ingredient variance reconciliation across **Variants A–C** (`Commercial cooperative bakery`, `Institutional/workplace cafeteria`, and `Decentralized women/youth baking groups`).
  - `NF-44` **Truck hire & transport cooperative (Process #17)** (`/coopatrix/sectors/truck-hire`): Member truck & driver fleet onboarding (tonnage, insurance, roadworthiness, GPS), client haulage request quotation & dispatch scheduling (waybills, route fuel advances, loading manifests), in-transit trip tracking & Proof of Delivery (POD) upload, client freight invoicing, and member truck-owner net settlement across **Variants A–C** (`Member-owned trucks dispatched by coop`, `Cooperative-owned fleet operated by member drivers`, and `Agricultural haulage & backhaul pooling`).
  - `NF-45` **Filling station & petroleum cooperative (Process #18)** (`/coopatrix/sectors/filling-station`): End-to-end wet-stock, forecourt, and drop-in safe management:
    - Fuel stock procurement & ordering (reorder thresholds, metered vs. non-metered tanker calibration, transit insurance).
    - Tanker offloading & wet-stock intake (`Pre-offload tank dip`, `Pre/post pump meter readings if sales continue during offloading`, `Waybill verification`, `Temperature/density check`, `15–30 min settling & post-offload dip`, and `Variance reconciliation`).
    - Forecourt shift & attendant management (`Opening pump totalizers`, `Opening underground tank dips`, `Attendant pump tags`, and `Driveway Shift Sheet`).
    - Retail & member sales (`Cash`, `POS card`, `Mobile money`, `Prepaid fuel vouchers`, and `Member credit accounts` for transport/farmer cooperators), plus lube bay & LPG/shop inventory.
    - Drop-in safe cash control (`Cash-up bags dropped whenever cash reaches threshold`, dual-custody safe clearing) and end-of-shift wet-stock reconciliation (`Pump Meter Litres Sold vs. Physical Tank Dip Depletion` flagging evaporation/leakage beyond ±0.25% tolerance).
    - **Variants A–C**: `Full-service retail & member station`, `Bulk agricultural/transport depot`, and `LPG & lubricants micro-station`.
  - `NF-46` **Housing & property management cooperative (Process #19)** (`/coopatrix/sectors/housing`): Two-phase lifecycle:
    - **Phase I — Formation & Development**: Member housing equity contributions, land acquisition (title search, survey, transfer), project financing, architectural design/subdivision approvals, contractor tendering & milestone supervision, and unit allocation (`Balloting`, `Points/Seniority`, or `Financial Readiness`).
    - **Phase II — Ongoing Lease, Tenancy & Estate Management**: Property/unit listing, tenant vetting & Lease Agreement execution (collecting **1-month rent security deposit** + first rent), monthly rent & service-charge billing, maintenance ticket & vendor work-order dispatch, lease renewal, and move-out inspection & security-deposit refund settlement.
    - **Variants A–D**: `Tenant-ownership (individual title transfer)`, `Co-ownership / limited-equity`, `Cooperative rental & estate management`, and `Site-and-service land subdivision`.

---

## PHASE 12: Offline PWA Hardening, Accessibility, RTL & Playwright E2E Suite

### Chunk 12.1 — PWA Offline Sync, Quality Gates & E2E Automation
- **Deliverables**:
  1. Next.js PWA Service Worker & `manifest.json` caching static assets and critical field routes (`/coophub/enumeration/questionnaire`, `/coopatrix/sacco/teller`, `/coopatrix/sectors/retail/pos`, `/coopatrix/sectors/dairy/collection`).
  2. Offline Sync Manager Drawer allowing users to inspect queued IndexedDB (Dexie) mutations, replay them against the API, and resolve any version conflicts.
  3. Playwright E2E test suites verifying:
     - **Journey 1**: CooPHuB Enumeration -> Side-by-Side OCR Review -> Certificate Issuance -> Public QR Verification.
     - **Journey 2**: CoopReg Public Application -> CooPay Levy Payment -> CAO & State Director Approval -> Statutory OTP De-registration.
     - **Journey 3**: Coopatrix Membership Onboarding -> SACCO Savings & 1:1 Loan Ratio Check -> Credit Committee Approval -> Employer Stop-Order Deduction Allocation.
     - **Journey 4**: Arabic (`ar`) RTL layout switch & Dynamic Multi-Parameter Report Builder export.
