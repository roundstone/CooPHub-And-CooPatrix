'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { CheckCircle2, Globe, Languages, Save } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import type { SupportedLanguageCode } from '@/types';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { useAuthStore } from '@/stores/use-auth-store';
import { useUiStore } from '@/stores/use-ui-store';
import { AdminSectionNav } from './admin-section-nav';
import {
  useLanguagesAndTranslations,
  useUpdateTranslationEntryMutation,
} from '../hooks/use-reference-config';
import type { TranslationStudioEntry } from '../types/reference-config.types';

const MODULE_READABLE_NAMES: Record<
  TranslationStudioEntry['modulePrefix'],
  string
> = {
  SH: 'Shared Platform',
  EN: 'Enumeration & Register',
  CE: 'Certification',
  RG: 'Cooperative Registration',
  CP: 'CooPay Payments & Funds',
  AS: 'Annual Account Submission',
  GV: 'Governance & Compliance',
  CS: 'Cooperative Setup',
  MB: 'Membership & Passbooks',
  SC: 'SACCO Savings & Loans',
  FM: 'Financial Management',
  HR: 'HR & Payroll',
  GS: 'Dividends, Shares & AGM',
  MH: 'CoopMart Marketplace',
  NF: 'Sector Operations',
};

/**
 * Screen SH-14: Languages & In-App Translation Studio
 * Spec Ref: Document 1 — Screen SH-14 (7 core languages: English, French, Swahili, Arabic [RTL], Hausa, Yoruba, Igbo;
 * writing direction LTR/RTL, search labels, edit localized text, and approve translations)
 */
export function LanguagesTranslationsScreen() {
  const { hasPermission } = usePermissions();
  const user = useAuthStore((s) => s.user);
  const activeLocale = useUiStore((s) => s.language);
  const setLocale = useUiStore((s) => s.setLanguage);

  const languagesQuery = useLanguagesAndTranslations();
  const updateTranslationMutation = useUpdateTranslationEntryMutation();

  const [targetLocale, setTargetLocale] = React.useState<SupportedLanguageCode>('fr');
  const [moduleFilter, setModuleFilter] = React.useState<string>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedEntryId, setSelectedEntryId] = React.useState<string>('tr-01');
  const [draftText, setDraftText] = React.useState<string>('');

  const languages = languagesQuery.data?.languages ?? [];
  const entries = languagesQuery.data?.entries ?? [];

  const targetLangMeta =
    languages.find((l) => l.code === targetLocale) ?? languages[0];
  const selectedEntry: TranslationStudioEntry | undefined =
    entries.find((e) => e.id === selectedEntryId) ?? entries[0];

  React.useEffect(() => {
    if (selectedEntry) {
      setDraftText(selectedEntry.values[targetLocale] ?? '');
    }
  }, [selectedEntry, targetLocale]);

  const handleSaveTranslation = async (
    nextStatus: 'APPROVED' | 'PENDING_REVIEW',
  ) => {
    if (!selectedEntry) return;
    await updateTranslationMutation.mutateAsync({
      entryId: selectedEntry.id,
      locale: targetLocale,
      localizedText: draftText,
      status: nextStatus,
      updatedBy: user.fullName,
    });
    toast.success(
      `${nextStatus === 'APPROVED' ? 'Approved' : 'Saved'} ${targetLangMeta?.name} translation for "${selectedEntry.translationKey}"`,
      {
        description: draftText,
      },
    );
  };

  // 5 Mandatory UI States
  if (!hasPermission('admin.languages.manage')) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <NoAccessState requiredRoleOrPermission="admin.languages.manage" />
      </div>
    );
  }

  if (languagesQuery.isLoading) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <LoadingSkeletonState rows={6} />
      </div>
    );
  }

  if (languagesQuery.isError) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <ErrorRetryState
          message="Unable to load the 7-language translation catalog."
          onRetry={() => languagesQuery.refetch()}
        />
      </div>
    );
  }

  if (languages.length === 0) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <EmptyState
          title="No languages configured"
          description="Initialize the 7 African & international localization catalogs."
        />
      </div>
    );
  }

  const filteredEntries = entries.filter((entry) => {
    const matchesModule =
      moduleFilter === 'ALL' || entry.modulePrefix === moduleFilter;
    const matchesStatus =
      statusFilter === 'ALL' || entry.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      entry.translationKey.toLowerCase().includes(q) ||
      entry.englishSource.toLowerCase().includes(q) ||
      (entry.values[targetLocale] ?? '').toLowerCase().includes(q);
    return matchesModule && matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <AdminSectionNav />

      <PageHeader
        screenId="SH-14"
        title="Languages & In-App Translation Studio"
        description="Manage the 7 core platform languages — English (Default), French, Swahili, Arabic (with automatic Right-to-Left layout mirroring), Hausa, Yoruba, and Igbo. Search UI labels, edit localized terminology, and approve translations."
      />

      {/* 7 Core Languages Grid */}
      <section aria-label="Supported platform languages" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {languages.map((lang) => {
          const isTarget = targetLocale === lang.code;
          const isLiveSession = activeLocale === lang.code;
          return (
            <div
              key={lang.code}
              onClick={() => setTargetLocale(lang.code)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setTargetLocale(lang.code);
                }
              }}
              className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                isTarget
                  ? 'border-primary bg-primary/[0.06] shadow-xs'
                  : 'border-border bg-card hover:bg-muted/40'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex h-6 items-center rounded border border-border bg-muted px-1.5 font-mono text-[11px] font-bold uppercase">
                  {lang.code}
                </span>
                <Badge
                  variant={lang.dir === 'rtl' ? 'warning' : 'outline'}
                  className="font-mono text-[10px] uppercase"
                >
                  {lang.dir}
                </Badge>
              </div>

              <p className="mt-2 text-sm font-bold text-foreground">
                {lang.name}
              </p>
              <p
                dir={lang.dir}
                className="text-xs font-medium text-muted-foreground"
              >
                {lang.nativeName}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2 text-[11px]">
                <span className="font-mono font-bold tabular-nums text-primary">
                  {lang.approvedPercentage}%
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLocale(lang.code);
                    toast.success(
                      `Switched live UI locale to ${lang.name} (${lang.dir.toUpperCase()})`,
                    );
                  }}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                    isLiveSession
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground hover:bg-primary/15'
                  }`}
                >
                  {isLiveSession ? 'Live UI' : 'Preview UI'}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left 7 Columns: Searchable Translation Keys Table */}
        <div className="xl:col-span-7">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Localization String Catalog
                  </p>
                  <CardTitle className="text-base">
                    English Source vs. {targetLangMeta?.name} ({targetLangMeta?.nativeName})
                  </CardTitle>
                </div>
                <Badge variant="outline" className="w-fit font-mono text-xs">
                  {filteredEntries.length} keys
                </Badge>
              </div>

              <search aria-label="Search and filter translation keys" className="pt-2">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <Label htmlFor="translation-search-input" className="sr-only">
                      Search translation key or localized phrase
                    </Label>
                    <Input
                      id="translation-search-input"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search key (sacco.security_rule), English, or translation..."
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Label htmlFor="translation-module-filter" className="sr-only">
                      Filter by module prefix
                    </Label>
                    <Select
                      value={moduleFilter}
                      onValueChange={(value) => setModuleFilter(value)}
                    >
                      <SelectTrigger
                        id="translation-module-filter"
                        aria-label="Filter by module prefix"
                        className="h-9 text-xs font-medium"
                      >
                        <SelectValue placeholder="All Modules" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All Modules</SelectItem>
                        <SelectItem value="SH">Shared Platform</SelectItem>
                        <SelectItem value="EN">
                          Enumeration & Register
                        </SelectItem>
                        <SelectItem value="CE">Certification</SelectItem>
                        <SelectItem value="RG">
                          Cooperative Registration
                        </SelectItem>
                        <SelectItem value="CP">
                          CooPay Payments & Funds
                        </SelectItem>
                        <SelectItem value="SC">
                          SACCO Savings & Loans
                        </SelectItem>
                        <SelectItem value="MH">
                          CoopMart Marketplace
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-3">
                    <Label htmlFor="translation-status-filter" className="sr-only">
                      Filter by approval status
                    </Label>
                    <Select
                      value={statusFilter}
                      onValueChange={(value) => setStatusFilter(value)}
                    >
                      <SelectTrigger
                        id="translation-status-filter"
                        aria-label="Filter by approval status"
                        className="h-9 text-xs font-medium"
                      >
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All Statuses</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="PENDING_REVIEW">
                          Pending Review
                        </SelectItem>
                        <SelectItem value="DRAFT">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </search>
            </CardHeader>

            <CardContent>
              {filteredEntries.length === 0 ? (
                <NoResultsState
                  searchQuery={searchQuery || moduleFilter}
                  onResetFilters={() => {
                    setSearchQuery('');
                    setModuleFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                />
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Translation strings table"
                  className="max-w-full overflow-x-auto rounded-lg border border-border"
                >
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 border-b border-border bg-muted/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-3.5 py-2.5">
                          Key & Module
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          English Source (en)
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          {targetLangMeta?.name} ({targetLocale.toUpperCase()})
                        </th>
                        <th scope="col" className="px-3.5 py-2.5 text-end">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card">
                      {filteredEntries.map((entry) => {
                        const isSelected = selectedEntry?.id === entry.id;
                        return (
                          <tr
                            key={entry.id}
                            onClick={() => setSelectedEntryId(entry.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-primary/[0.06]'
                                : 'hover:bg-muted/40'
                            }`}
                          >
                            <th
                              scope="row"
                              className="px-3.5 py-3 text-xs font-semibold text-foreground"
                            >
                              <div className="space-y-0.5">
                                <span className="block text-[11px] font-medium text-primary">
                                  {MODULE_READABLE_NAMES[entry.modulePrefix]}
                                </span>
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  {entry.translationKey}
                                </span>
                              </div>
                            </th>
                            <td className="px-3.5 py-3 text-muted-foreground">
                              {entry.englishSource}
                            </td>
                            <td
                              dir={targetLangMeta?.dir}
                              className="px-3.5 py-3 font-medium text-foreground"
                            >
                              {entry.values[targetLocale]}
                            </td>
                            <td className="px-3.5 py-3 text-end">
                              <Badge
                                variant={
                                  entry.status === 'APPROVED'
                                    ? 'success'
                                    : 'warning'
                                }
                              >
                                {entry.status === 'APPROVED'
                                  ? 'Approved'
                                  : 'Pending Review'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right 5 Columns: Side-by-Side Translation Editor & Approval Workbench */}
        <div className="xl:col-span-5">
          {selectedEntry && (
            <Card className="sticky top-20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    In-App Translation Editor
                  </p>
                  <Badge
                    variant={
                      selectedEntry.status === 'APPROVED' ? 'success' : 'warning'
                    }
                  >
                    {selectedEntry.status === 'APPROVED'
                      ? 'Approved'
                      : 'Pending Review'}
                  </Badge>
                </div>
                <CardTitle className="font-mono text-sm">
                  {selectedEntry.translationKey}
                </CardTitle>
                <CardDescription>{selectedEntry.contextNote}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Target language selector inside editor */}
                <div>
                  <Label htmlFor="editor-target-language">
                    Target Editing Language
                  </Label>
                  <Select
                    value={targetLocale}
                    onValueChange={(value) =>
                      setTargetLocale(value as SupportedLanguageCode)
                    }
                  >
                    <SelectTrigger
                      id="editor-target-language"
                      aria-label="Target Editing Language"
                      className="mt-1.5 h-9 text-xs font-semibold"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((l) => (
                        <SelectItem key={l.code} value={l.code}>
                          {l.name} — {l.nativeName} ({l.dir.toUpperCase()})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Read-Only English Source Reference */}
                <div className="rounded-lg border border-border bg-muted/30 p-3.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <span>English Reference Source (en • LTR)</span>
                    <Globe className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-foreground">
                    {selectedEntry.englishSource}
                  </p>
                </div>

                {/* Editable Localized Value */}
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="localized-translation-textarea">
                      {targetLangMeta?.name} ({targetLangMeta?.nativeName}) Translation *
                    </Label>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Direction: {targetLangMeta?.dir.toUpperCase()}
                    </span>
                  </div>
                  <Textarea
                    id="localized-translation-textarea"
                    dir={targetLangMeta?.dir}
                    rows={4}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    className="mt-1.5 text-sm font-medium"
                  />
                </div>

                {/* Quick Cross-Language Comparison Matrix for this Key */}
                <div className="rounded-lg border border-border p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Languages className="h-3.5 w-3.5" />
                    <span>All 7 Languages Snapshot for Key</span>
                  </div>
                  <dl className="mt-2 divide-y divide-border/60 text-xs">
                    {languages.map((lang) => (
                      <div
                        key={lang.code}
                        className="flex items-center justify-between gap-3 py-1.5"
                      >
                        <dt className="font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                          {lang.code} ({lang.name})
                        </dt>
                        <dd
                          dir={lang.dir}
                          className="truncate font-medium text-foreground"
                        >
                          {selectedEntry.values[lang.code]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={updateTranslationMutation.isPending}
                    onClick={() => handleSaveTranslation('PENDING_REVIEW')}
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Draft for Review
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={updateTranslationMutation.isPending}
                    onClick={() => handleSaveTranslation('APPROVED')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve & Publish Translation
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
