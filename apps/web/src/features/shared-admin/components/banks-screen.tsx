'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Landmark, Plus } from 'lucide-react';
import {
  EmptyState,
  ErrorRetryState,
  LoadingSkeletonState,
  NoAccessState,
  NoResultsState,
  PageHeader,
} from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { AdminSectionNav } from './admin-section-nav';
import {
  bankFormSchema,
  type BankFormValues,
} from '../schemas/reference-config.schema';
import {
  useBanksDirectory,
  useSaveBankMutation,
  useToggleBankStatusMutation,
} from '../hooks/use-reference-config';
import type { BankDirectoryRecord } from '../types/reference-config.types';

const CATEGORY_LABELS: Record<BankDirectoryRecord['category'], string> = {
  COMMERCIAL: 'Commercial Bank',
  COOPERATIVE_BANK: 'Cooperative Bank',
  DEVELOPMENT_FINANCE: 'Development Finance (DFI)',
  MICROFINANCE: 'Microfinance Bank (MFB)',
};

/**
 * Screen SH-12: Country-Scoped Banks Directory
 * Spec Ref: Document 1 — Screen SH-12 (40+ banks directory referenced across EN-04, CooPay CP-01..22, SACCO SC-07..18, and Finance FM-14..20)
 */
export function BanksScreen() {
  const { hasPermission } = usePermissions();
  const activeCountry = useContextScopeStore((s) => s.activeCountry);

  const banksQuery = useBanksDirectory();
  const saveBankMutation = useSaveBankMutation();
  const toggleBankMutation = useToggleBankStatusMutation();

  const [categoryFilter, setCategoryFilter] = React.useState<string>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  const form = useForm<BankFormValues>({
    resolver: zodResolver(bankFormSchema),
    mode: 'onBlur',
    defaultValues: {
      countryId: activeCountry.id,
      code: '',
      name: '',
      category: 'COMMERCIAL',
      cbnOrSortCode: '',
      supportsCoopayDirectCollection: true,
    },
  });

  const formSetValue = form.setValue;

  // Automatically bind Institution Onboarding to the global Top Bar activeCountry
  React.useEffect(() => {
    formSetValue('countryId', activeCountry.id);
  }, [activeCountry.id, formSetValue]);

  const allBanks = banksQuery.data ?? [];
  const banks = React.useMemo(
    () => allBanks.filter((b) => b.countryId === activeCountry.id),
    [allBanks, activeCountry.id],
  );

  const handleEditBank = (bank: BankDirectoryRecord) => {
    form.reset({
      countryId: bank.countryId,
      code: bank.code,
      name: bank.name,
      category: bank.category,
      cbnOrSortCode: bank.cbnOrSortCode,
      supportsCoopayDirectCollection: bank.supportsCoopayDirectCollection,
    });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    const saved = await saveBankMutation.mutateAsync(values);
    toast.success(`Saved ${saved.name} (${saved.code})`, {
      description: `Jurisdiction: ${saved.countryName} • Sort/SWIFT: ${saved.cbnOrSortCode}`,
    });
    form.reset({
      countryId: values.countryId,
      code: '',
      name: '',
      category: 'COMMERCIAL',
      cbnOrSortCode: '',
      supportsCoopayDirectCollection: true,
    });
  });

  // 5 Mandatory UI States
  if (!hasPermission('admin.banks.manage')) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <NoAccessState requiredRoleOrPermission="admin.banks.manage" />
      </div>
    );
  }

  if (banksQuery.isLoading) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <LoadingSkeletonState rows={6} />
      </div>
    );
  }

  if (banksQuery.isError) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <ErrorRetryState
          message="Unable to load the approved settlement banks directory."
          onRetry={() => banksQuery.refetch()}
        />
      </div>
    );
  }

  if (banks.length === 0) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <EmptyState
          title="No financial institutions registered"
          description="Add commercial, cooperative, development finance, or microfinance banks for Enumeration, CooPay, and SACCO settlement."
        />
      </div>
    );
  }

  const filteredBanks = banks.filter((bank) => {
    const matchesCategory =
      categoryFilter === 'ALL' || bank.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      bank.name.toLowerCase().includes(q) ||
      bank.code.toLowerCase().includes(q) ||
      bank.cbnOrSortCode.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <AdminSectionNav />

      <PageHeader
        screenId="SH-12"
        title="Approved Financial Institutions & Banks Directory"
        description="Manage country-scoped Commercial Banks, Cooperative Banks, Development Finance Institutions, and Microfinance Banks used across Cooperative Enumeration, CooPay Levies & Escrow, SACCO Teller Deposits, and Cheque Printing."
      />

      {/* Unified 4-Column Hairline Bento KPI Strip */}
      <section
        aria-label="Banking directory summary metrics"
        className="grid grid-cols-1 divide-y divide-border rounded-xl border border-border bg-card shadow-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
      >
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total Approved Institutions
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
            {banks.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {banks.filter((b) => b.isActive).length} active for settlement
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            CooPay Direct Collection Ready
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-primary">
            {banks.filter((b) => b.supportsCoopayDirectCollection).length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Integrated for levy & disbursement rails
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Development & Coop Banks
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
            {
              banks.filter(
                (b) =>
                  b.category === 'DEVELOPMENT_FINANCE' ||
                  b.category === 'COOPERATIVE_BANK',
              ).length
            }
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            BOA, BOI, Co-op Bank Kenya, ABE, LBA
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Active Country Institutions
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
            {banks.filter((b) => b.countryId === activeCountry.id).length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Registered in {activeCountry.name}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left 8 Columns: Responsive Banks Table */}
        <div className="xl:col-span-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Settlement Institutions Ledger
                  </p>
                  <CardTitle className="text-base">
                    National & Regional Banks Directory
                  </CardTitle>
                </div>
                <Badge variant="outline" className="w-fit font-mono text-xs">
                  {filteredBanks.length} institutions
                </Badge>
              </div>

              <search aria-label="Filter banks directory" className="pt-2">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <Label htmlFor="bank-search-input" className="sr-only">
                      Search bank name, Central Bank code, or SWIFT BIC
                    </Label>
                    <Input
                      id="bank-search-input"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search ${activeCountry.name} banks by name, code, or SWIFT BIC...`}
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <Label htmlFor="bank-category-filter" className="sr-only">
                      Filter by institution category
                    </Label>
                    <Select
                      value={categoryFilter}
                      onValueChange={(value) => setCategoryFilter(value)}
                    >
                      <SelectTrigger
                        id="bank-category-filter"
                        aria-label="Filter by institution category"
                        className="h-9 text-xs font-medium"
                      >
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All Categories</SelectItem>
                        <SelectItem value="COMMERCIAL">Commercial Bank</SelectItem>
                        <SelectItem value="COOPERATIVE_BANK">
                          Cooperative Bank
                        </SelectItem>
                        <SelectItem value="DEVELOPMENT_FINANCE">
                          Development Finance
                        </SelectItem>
                        <SelectItem value="MICROFINANCE">
                          Microfinance Bank
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </search>
            </CardHeader>

            <CardContent>
              {filteredBanks.length === 0 ? (
                <NoResultsState
                  searchQuery={searchQuery || categoryFilter}
                  onResetFilters={() => {
                    setSearchQuery('');
                    setCategoryFilter('ALL');
                  }}
                />
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Approved financial institutions table"
                  className="max-w-full overflow-x-auto rounded-lg border border-border"
                >
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 border-b border-border bg-muted/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur-xs">
                      <tr>
                        <th scope="col" className="px-3.5 py-2.5">
                          Code
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Financial Institution
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Country & Category
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Sort Code / SWIFT BIC
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Status
                        </th>
                        <th scope="col" className="px-3.5 py-2.5 text-end">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card">
                      {filteredBanks.map((bank) => (
                        <tr
                          key={bank.id}
                          className="transition-colors hover:bg-muted/40"
                        >
                          <td className="px-3.5 py-3 font-mono font-bold tabular-nums text-foreground">
                            {bank.code}
                          </td>
                          <th
                            scope="row"
                            className="px-3.5 py-3 font-semibold text-foreground"
                          >
                            <div>{bank.name}</div>
                            {bank.supportsCoopayDirectCollection && (
                              <span className="text-[11px] font-normal text-primary">
                                CooPay Direct Settlement Rail
                              </span>
                            )}
                          </th>
                          <td className="px-3.5 py-3">
                            <div className="font-medium text-foreground">
                              {bank.countryName}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {CATEGORY_LABELS[bank.category]}
                            </div>
                          </td>
                          <td className="px-3.5 py-3 font-mono text-[11px] tabular-nums text-muted-foreground">
                            {bank.cbnOrSortCode}
                          </td>
                          <td className="px-3.5 py-3">
                            <Badge variant={bank.isActive ? 'success' : 'warning'}>
                              {bank.isActive ? 'Active' : 'Suspended'}
                            </Badge>
                          </td>
                          <td className="px-3.5 py-3 text-end">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditBank(bank)}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={async () => {
                                  const toggled =
                                    await toggleBankMutation.mutateAsync(bank.id);
                                  toast.info(
                                    `${toggled?.name} is now ${
                                      toggled?.isActive ? 'Active' : 'Suspended'
                                    }`,
                                  );
                                }}
                              >
                                {bank.isActive ? 'Suspend' : 'Activate'}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right 4 Columns: Add / Edit Bank Form */}
        <div className="xl:col-span-4">
          <Card className="sticky top-20">
            <CardHeader className="pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Institution Onboarding
              </p>
              <CardTitle id="bank-form-heading" className="text-base">
                Register or Update Financial Institution
              </CardTitle>
              <CardDescription>
                Banks registered here become immediately selectable across Cooperative Enumeration, CooPay Payments, SACCO Savings & Loans, and Financial Management.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                aria-labelledby="bank-form-heading"
                onSubmit={onSubmit}
                noValidate
                className="space-y-4"
              >
                <fieldset className="space-y-3 rounded-lg border border-border p-3.5">
                  <legend className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Landmark className="h-3.5 w-3.5" />
                    <span>Institution Identification</span>
                  </legend>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <Label>Active Country Jurisdiction</Label>
                      <input type="hidden" {...form.register('countryId')} />
                      <div className="mt-1 flex h-9 items-center justify-between rounded-lg border border-border bg-muted/40 px-3 text-xs font-semibold text-foreground">
                        <span>{activeCountry.name}</span>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {activeCountry.isoCode}
                        </Badge>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="code">Bank / Central Bank Code *</Label>
                      <Input
                        id="code"
                        {...form.register('code')}
                        placeholder="e.g. 011 or BOA-401"
                        autoCorrect="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        aria-invalid={!!form.formState.errors.code}
                        className="mt-1 font-mono uppercase"
                      />
                      {form.formState.errors.code && (
                        <p className="mt-1 text-xs text-destructive">
                          {form.formState.errors.code.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="bank-name">Official Institution Name *</Label>
                    <Input
                      id="bank-name"
                      {...form.register('name')}
                      placeholder="e.g. Bank of Agriculture (BOA) Limited"
                      aria-invalid={!!form.formState.errors.name}
                      className="mt-1"
                    />
                    {form.formState.errors.name && (
                      <p className="mt-1 text-xs text-destructive">
                        {form.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="category">Institution Category *</Label>
                    <Select
                      value={form.watch('category')}
                      onValueChange={(value) =>
                        form.setValue(
                          'category',
                          value as BankFormValues['category'],
                          { shouldValidate: true },
                        )
                      }
                    >
                      <SelectTrigger
                        id="category"
                        aria-label="Institution Category"
                        className="mt-1 h-9 text-xs font-medium"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="COMMERCIAL">
                          Commercial Bank
                        </SelectItem>
                        <SelectItem value="COOPERATIVE_BANK">
                          Cooperative Bank
                        </SelectItem>
                        <SelectItem value="DEVELOPMENT_FINANCE">
                          Development Finance Institution (DFI)
                        </SelectItem>
                        <SelectItem value="MICROFINANCE">
                          Microfinance Bank (MFB)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="cbnOrSortCode">
                      Central Bank Sort Code / SWIFT BIC *
                    </Label>
                    <Input
                      id="cbnOrSortCode"
                      {...form.register('cbnOrSortCode')}
                      placeholder="e.g. 011151003 / FBNINGLA"
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      aria-invalid={!!form.formState.errors.cbnOrSortCode}
                      className="mt-1 font-mono text-xs"
                    />
                    {form.formState.errors.cbnOrSortCode && (
                      <p className="mt-1 text-xs text-destructive">
                        {form.formState.errors.cbnOrSortCode.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      id="supportsCoopayDirectCollection"
                      type="checkbox"
                      {...form.register('supportsCoopayDirectCollection')}
                      className="h-4 w-4 rounded border-input accent-primary"
                    />
                    <Label
                      htmlFor="supportsCoopayDirectCollection"
                      className="cursor-pointer text-xs font-medium"
                    >
                      Enabled for CooPay Direct Levy & Escrow Settlement
                    </Label>
                  </div>
                </fieldset>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={saveBankMutation.isPending}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {saveBankMutation.isPending
                    ? 'Saving Institution...'
                    : 'Save Financial Institution'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
