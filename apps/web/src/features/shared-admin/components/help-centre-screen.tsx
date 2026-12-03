'use client';

/**
 * Screen ID: SH-15 | Help Centre, Role Guides & Knowledge Base Authoring
 * Searchable documentation for Regulators, Cooperative Officers, Tellers, and Cooperators,
 * with admin article authoring gated by `admin.help.author`.
 */

import * as React from 'react';
import {
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { NoResultsState, PageHeader, StatusBadge } from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { toast } from 'sonner';

type HelpCategory =
  | 'Getting Started'
  | 'Enumeration & Import'
  | 'Registration & Certificates'
  | 'CooPay & Levies'
  | 'SACCO & Loans'
  | 'AGM & Dividends';

interface HelpArticle {
  id: string;
  title: string;
  category: HelpCategory;
  audience: string;
  summary: string;
  steps: string[];
  updatedAt: string;
}

const INITIAL_HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'hlp-1',
    title: 'How Two-Tier Cooperative Registration Approval Works (Area Officer → State Director)',
    category: 'Registration & Certificates',
    audience: 'Area Officers, State Directors & Promoters',
    summary:
      'Every primary cooperative registration moves sequentially from LGA Area Officer endorsement to State Director 2FA OTP final approval before QR Certificate issuance.',
    steps: [
      'Cooperative promoters submit the 3-step application and statutory documents (Bye-Laws, Meeting Minutes, Bank Deposit Slip).',
      'The LGA Cooperative Area Officer (CAO) inspects the dossier at the local level and clicks Endorse & Forward to State Director.',
      'The State Director enters their 6-digit SMS one-time authorisation code to grant final approval and generate the QR-verifiable Registration Certificate.',
    ],
    updatedAt: '2026-12-01',
  },
  {
    id: 'hlp-2',
    title: 'Importing Cooperative Biodata via Excel (.xlsx) or CSV with Smart Header Mapping',
    category: 'Enumeration & Import',
    audience: 'Data Clerks & State Enumerators',
    summary:
      'Upload legacy spreadsheets safely without manual column renaming. Legacy shorthand headers are mapped automatically to Board of Trustees fields.',
    steps: [
      'Upload your .xlsx or .csv batch in Step 1 and select your duplicate handling policy.',
      'Verify the Smart Header Alias mappings in Step 2 (e.g., President, General Secretary, Treasurer, and Executive Election Date).',
      'Review row-level validation and executive tenure countdowns in Step 3 before committing to the register.',
    ],
    updatedAt: '2026-12-02',
  },
  {
    id: 'hlp-3',
    title: 'Understanding the 1:1 Loan-to-Savings Withdrawal Collateral Rule',
    category: 'SACCO & Loans',
    audience: 'Tellers, Loans Clerks & Cooperators',
    summary:
      'Member compulsory savings serve as primary collateral for active loans. When loan exposure equals or exceeds savings (≥ 1:1), withdrawals are automatically locked.',
    steps: [
      'Open Coopatrix SACCO Savings & Deposits and select the Cooperator.',
      'Check the Available Withdrawable Balance card: it automatically deducts active loan exposure and guarantor pledges.',
      'Once loan repayments reduce exposure below 1:1, the unencumbered surplus unlocks for teller withdrawal.',
    ],
    updatedAt: '2026-12-02',
  },
  {
    id: 'hlp-4',
    title: 'Resolving Rejected or Short-Paid CooPay Statutory Levy Evidence',
    category: 'CooPay & Levies',
    audience: 'Treasurers & Accounts Revenue Officers',
    summary:
      'Manual bank branch teller slips rejected by the Accounts/Revenue Unit carry a structured reason code (R01–R06) and can be re-uploaded immediately.',
    steps: [
      'Open CooPay Levies & Funds and filter for Rejected or Short-Paid invoices.',
      'Review the officer reason code (e.g., R01 Illegible File or R03 Short-Paid) and any supplementary balance required.',
      'Enter the corrected bank teller reference and click Submit Corrected Payment Evidence.',
    ],
    updatedAt: '2026-12-02',
  },
  {
    id: 'hlp-5',
    title: 'Running Year-End Surplus Appropriation, Dividends & Live AGM E-Voting',
    category: 'AGM & Dividends',
    audience: 'Society Presidents, Secretaries & Cooperators',
    summary:
      'Automatically deduct 25% Statutory Reserve and 5% Education Fund, simulate dividend rates, and run one-member-one-vote OTP-verified AGM ballots.',
    steps: [
      'Configure the AGM-approved share dividend rate in Year-End Dividends and select per-member payout channels.',
      'Authorize the batch payout via 2FA OTP to credit member savings or convert dividends into shares.',
      'Open AGM Notice & Live E-Voting so eligible cooperators can cast OTP-verified ballots with instant tally receipts.',
    ],
    updatedAt: '2026-12-01',
  },
];

export function HelpCentreScreen() {
  const { hasPermission } = usePermissions();
  const canAuthor = hasPermission('admin.help.author');

  const [articles, setArticles] = React.useState<HelpArticle[]>(
    INITIAL_HELP_ARTICLES,
  );
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('ALL');
  const [selectedId, setSelectedId] = React.useState<string>(
    INITIAL_HELP_ARTICLES[0].id,
  );
  const [showAuthorForm, setShowAuthorForm] = React.useState(false);

  const [newTitle, setNewTitle] = React.useState('');
  const [newCategory, setNewCategory] =
    React.useState<HelpCategory>('Getting Started');
  const [newAudience, setNewAudience] = React.useState('All Portal Users');
  const [newSummary, setNewSummary] = React.useState('');
  const [newStepsText, setNewStepsText] = React.useState('');

  const filteredArticles = React.useMemo(() => {
    return articles.filter((a) => {
      if (categoryFilter !== 'ALL' && a.category !== categoryFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.audience.toLowerCase().includes(q) ||
          a.steps.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [articles, categoryFilter, searchQuery]);

  const selectedArticle =
    articles.find((a) => a.id === selectedId) ?? filteredArticles[0];

  const handlePublishArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) {
      toast.error('Enter an article title and summary.');
      return;
    }
    const steps = newStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const created: HelpArticle = {
      id: `hlp-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      audience: newAudience.trim() || 'All Portal Users',
      summary: newSummary.trim(),
      steps: steps.length > 0 ? steps : [newSummary.trim()],
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setArticles((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setShowAuthorForm(false);
    setNewTitle('');
    setNewSummary('');
    setNewStepsText('');
    toast.success(`Published Help Centre guide: ${created.title}`);
  };

  return (
    <div data-screen-id="SH-15" className="space-y-6">
      <PageHeader
        screenId="SH-15"
        title="Help Centre & Knowledge Base"
        description="Step-by-step operational guides for Regulators, Area Officers, Cooperative Trustees, Tellers, and Cooperators across CooPHuB and Coopatrix."
        statusLabel={`${articles.length} Guides`}
        statusTone="info"
        actions={
          canAuthor ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setShowAuthorForm((prev) => !prev)}
            >
              <Plus className="me-1.5 h-3.5 w-3.5" />
              {showAuthorForm ? 'Close Authoring' : 'Publish New Guide'}
            </Button>
          ) : undefined
        }
      />

      {showAuthorForm && canAuthor && (
        <form
          onSubmit={handlePublishArticle}
          className="rounded-2xl border border-primary/30 bg-primary/[0.03] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-border/70 pb-3">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">
              Author Knowledge Base Guide
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="help-title">Guide Title *</Label>
              <Input
                id="help-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. How to Configure Multipurpose Bouquet of Preference"
                className="h-9 bg-card text-xs"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="help-category">Category *</Label>
              <Select
                value={newCategory}
                onValueChange={(v) => setNewCategory(v as HelpCategory)}
              >
                <SelectTrigger id="help-category" className="h-9 bg-card text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Getting Started">Getting Started</SelectItem>
                  <SelectItem value="Enumeration & Import">
                    Enumeration &amp; Import
                  </SelectItem>
                  <SelectItem value="Registration & Certificates">
                    Registration &amp; Certificates
                  </SelectItem>
                  <SelectItem value="CooPay & Levies">
                    CooPay &amp; Levies
                  </SelectItem>
                  <SelectItem value="SACCO & Loans">SACCO &amp; Loans</SelectItem>
                  <SelectItem value="AGM & Dividends">
                    AGM &amp; Dividends
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="help-audience">Target Audience</Label>
              <Input
                id="help-audience"
                value={newAudience}
                onChange={(e) => setNewAudience(e.target.value)}
                className="h-9 bg-card text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="help-summary">Short Summary *</Label>
              <Input
                id="help-summary"
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="One-sentence overview of the workflow..."
                className="h-9 bg-card text-xs"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="help-steps">
              Step-by-Step Instructions (one step per line)
            </Label>
            <textarea
              id="help-steps"
              rows={3}
              value={newStepsText}
              onChange={(e) => setNewStepsText(e.target.value)}
              placeholder="Step 1: Open...&#10;Step 2: Verify..."
              className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" size="sm">
              <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
              Publish Guide to Help Centre
            </Button>
          </div>
        </form>
      )}

      {/* Search & Category Filter */}
      <search
        aria-label="Search Help Centre Guides"
        className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guides (e.g. OTP, registration, 1:1 loan, teller, AGM)..."
              className="h-9 ps-9 text-xs"
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              value={categoryFilter}
              onValueChange={(v) => setCategoryFilter(v)}
            >
              <SelectTrigger aria-label="Filter by Help Category" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                <SelectItem value="Getting Started">Getting Started</SelectItem>
                <SelectItem value="Enumeration & Import">
                  Enumeration &amp; Import
                </SelectItem>
                <SelectItem value="Registration & Certificates">
                  Registration &amp; Certificates
                </SelectItem>
                <SelectItem value="CooPay & Levies">CooPay &amp; Levies</SelectItem>
                <SelectItem value="SACCO & Loans">SACCO &amp; Loans</SelectItem>
                <SelectItem value="AGM & Dividends">AGM &amp; Dividends</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </search>

      {filteredArticles.length === 0 ? (
        <NoResultsState
          searchQuery={searchQuery || categoryFilter}
          onResetFilters={() => {
            setSearchQuery('');
            setCategoryFilter('ALL');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 5 Cols: Guide List */}
          <div className="space-y-2.5 lg:col-span-5">
            {filteredArticles.map((art) => {
              const active = selectedArticle?.id === art.id;
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setSelectedId(art.id)}
                  className={`w-full rounded-2xl border p-4 text-start transition-all ${
                    active
                      ? 'border-primary bg-primary/[0.06] shadow-2xs'
                      : 'border-border bg-card hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge label={art.category} tone="info" />
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {formatDisplayDate(art.updatedAt, 'dd MMM yyyy')}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-bold text-foreground">
                    {art.title}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">
                    {art.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right 7 Cols: Selected Guide Detail */}
          <div className="lg:col-span-7">
            {selectedArticle && (
              <article className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
                <div className="space-y-2 border-b border-border/70 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={selectedArticle.category} tone="info" />
                    <span className="text-[11px] text-muted-foreground">
                      Audience: <strong className="text-foreground">{selectedArticle.audience}</strong>
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-foreground flex items-start gap-2">
                    <BookOpen className="mt-1 h-5 w-5 shrink-0 text-primary" />
                    <span>{selectedArticle.title}</span>
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {selectedArticle.summary}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <HelpCircle className="h-3.5 w-3.5 text-primary" />
                    Step-by-Step Procedure
                  </h3>
                  <ol className="space-y-2.5">
                    {selectedArticle.steps.map((step, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 rounded-xl border border-border/80 bg-card-subtle/40 p-3.5 text-xs"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground font-mono">
                          {index + 1}
                        </span>
                        <span className="text-foreground leading-relaxed">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
