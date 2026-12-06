'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Pencil, Plus, RotateCcw, Save, SlidersHorizontal, Trash2 } from 'lucide-react';
import {
  EmptyState,
  ErrorRetryState,
  LoadingSkeletonState,
  NoAccessState,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils/formatters';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  type StatutoryFeeCategory,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { AdminSectionNav } from './admin-section-nav';
import {
  useConfigurableProfiles,
  useGeographyHierarchy,
  useResetConfigurableProfileToZeroMutation,
  useSaveConfigurableProfileMutation,
} from '../hooks/use-reference-config';
import { buildZeroInitializedConfigurableProfile } from '../mocks/reference-config.mock';
import type { ConfigurableVariableField } from '../types/reference-config.types';

const CATEGORY_TITLES: Record<ConfigurableVariableField['category'], string> = {
  FOUNDING_MEMBERS_4_TIER:
    '1. 4-Tier Minimum Founding Membership Thresholds (Primary › Union › Federation › Confederation)',
  GOVERNANCE_AND_TAT:
    '2. Pre-Registration Meetings, Supervision Period & Turnaround Time (TAT) SLAs',
  PRESCRIBED_FEES_AND_LEVIES:
    '3. Prescribed Statutory Levies, Fees & Frequencies (CooPay Integration)',
};

/**
 * Screen SH-13: Configurable Values Matrix
 * Spec Ref: Document 1 — Screen SH-13 & COOPATRIX_MODULE_AND_THEIR_FEATURES.xlsx:
 * - Country & State/Region selector to configure minimum founding members across the 4 cooperative tiers
 *   (Primary, Union, Federation, Confederation), minimum meetings, supervision period (months), TAT, and fee defaults.
 * - All variable numeric values initialize to Zero (0) when unconfigured.
 * - All variable fields include a checkbox to toggle Compulsory vs Optional.
 */
export function ConfigurableValuesScreen() {
  const { hasPermission } = usePermissions();
  const user = useAuthStore((s) => s.user);
  const activeCountry = useContextScopeStore((s) => s.activeCountry);
  const activeGlobalStateId = useContextScopeStore((s) => s.activeStateId);

  const {
    statutoryFeeCategories,
    addStatutoryFeeCategory,
    updateStatutoryFeeCategory,
    deleteStatutoryFeeCategory,
  } = useKadunaDemoStore();

  const [categoryDialogOpen, setCategoryDialogOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] =
    React.useState<StatutoryFeeCategory | null>(null);
  const [catName, setCatName] = React.useState('');
  const [catAmount, setCatAmount] = React.useState<number>(25000);
  const [catFrequency, setCatFrequency] =
    React.useState<StatutoryFeeCategory['frequency']>('Annual');
  const [catIsActive, setCatIsActive] = React.useState(true);

  const openAddCategoryDialog = () => {
    setEditingCategory(null);
    setCatName('');
    setCatAmount(25000);
    setCatFrequency('Annual');
    setCatIsActive(true);
    setCategoryDialogOpen(true);
  };

  const openEditCategoryDialog = (cat: StatutoryFeeCategory) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatAmount(cat.defaultAmount);
    setCatFrequency(cat.frequency);
    setCatIsActive(cat.isActive);
    setCategoryDialogOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      toast.error('Enter a Statutory Fee / Levy Category name.');
      return;
    }
    if (editingCategory) {
      updateStatutoryFeeCategory(editingCategory.id, {
        name: catName.trim(),
        defaultAmount: Number(catAmount) || 0,
        frequency: catFrequency,
        isActive: catIsActive,
      });
      toast.success(`Updated category "${catName.trim()}".`);
    } else {
      addStatutoryFeeCategory({
        name: catName.trim(),
        defaultAmount: Number(catAmount) || 0,
        frequency: catFrequency,
        isActive: catIsActive,
      });
      toast.success(`Added Statutory Fee / Levy Category "${catName.trim()}".`);
    }
    setCategoryDialogOpen(false);
  };

  const profilesQuery = useConfigurableProfiles();
  const geographyQuery = useGeographyHierarchy();
  const saveProfileMutation = useSaveConfigurableProfileMutation();
  const resetToZeroMutation = useResetConfigurableProfileToZeroMutation();

  const selectedCountryId = activeCountry.id;
  const [selectedStateId, setSelectedStateId] = React.useState<string>(
    activeGlobalStateId ?? 'NATIONAL',
  );
  const [editableFields, setEditableFields] = React.useState<
    ConfigurableVariableField[]
  >([]);

  // Automatically follow the Top Bar active Country & State/County context
  React.useEffect(() => {
    setSelectedStateId(activeGlobalStateId ?? 'NATIONAL');
  }, [activeCountry.id, activeGlobalStateId]);

  const profiles = React.useMemo(
    () => profilesQuery.data ?? [],
    [profilesQuery.data],
  );
  const countries = React.useMemo(
    () => geographyQuery.data?.countries ?? [],
    [geographyQuery.data?.countries],
  );
  const allStates = React.useMemo(
    () => geographyQuery.data?.statesOrRegions ?? [],
    [geographyQuery.data?.statesOrRegions],
  );

  const currentCountry =
    countries.find((c) => c.id === selectedCountryId) ?? countries[0];
  const statesForCountry = allStates.filter(
    (s) => s.countryId === selectedCountryId,
  );
  const currentState = statesForCountry.find((s) => s.id === selectedStateId);

  const activeProfileId =
    selectedStateId === 'NATIONAL'
      ? `CFG-${selectedCountryId}-DEFAULT`
      : `CFG-${selectedStateId}`;

  const activeScopeLabel =
    selectedStateId === 'NATIONAL'
      ? `${currentCountry?.name ?? selectedCountryId} — National Default Statutory Baseline`
      : `${currentCountry?.name ?? selectedCountryId} › ${currentState?.name ?? selectedStateId}`;

  const resolvedProfile = React.useMemo(() => {
    const found = profiles.find((p) => p.id === activeProfileId);
    if (found) return found;
    return buildZeroInitializedConfigurableProfile({
      id: activeProfileId,
      countryId: selectedCountryId,
      stateId: selectedStateId === 'NATIONAL' ? undefined : selectedStateId,
      scopeLabel: activeScopeLabel,
      currencySymbol: currentCountry?.currencySymbol ?? '₦',
      currencyCode: currentCountry?.currencyCode ?? 'NGN',
    });
  }, [
    profiles,
    activeProfileId,
    selectedCountryId,
    selectedStateId,
    activeScopeLabel,
    currentCountry?.currencySymbol,
    currentCountry?.currencyCode,
  ]);

  React.useEffect(() => {
    setEditableFields(resolvedProfile.fields.map((f) => ({ ...f })));
  }, [resolvedProfile]);

  const handleFieldNumberChange = (key: string, rawVal: string) => {
    const parsed = rawVal === '' ? 0 : Math.max(0, Number(rawVal) || 0);
    setEditableFields((prev) =>
      prev.map((field) =>
        field.key === key ? { ...field, numericValue: parsed } : field,
      ),
    );
  };

  const handleFieldCompulsoryToggle = (key: string, checked: boolean) => {
    setEditableFields((prev) =>
      prev.map((field) =>
        field.key === key ? { ...field, isCompulsory: checked } : field,
      ),
    );
  };

  const handleFieldFrequencyChange = (
    key: string,
    frequency: ConfigurableVariableField['frequency'],
  ) => {
    setEditableFields((prev) =>
      prev.map((field) =>
        field.key === key ? { ...field, frequency } : field,
      ),
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = await saveProfileMutation.mutateAsync({
      profileId: activeProfileId,
      countryId: selectedCountryId,
      stateId: selectedStateId === 'NATIONAL' ? undefined : selectedStateId,
      scopeLabel: activeScopeLabel,
      fields: editableFields,
      updatedBy: `${user.fullName} (${user.roleLabel})`,
    });
    toast.success(`Saved configurable thresholds for ${saved.scopeLabel}`, {
      description: `${saved.fields.filter((f) => f.isCompulsory).length} compulsory rules active • All blank values normalized to 0.`,
    });
  };

  const handleResetAllToZero = async () => {
    const resetProfile = await resetToZeroMutation.mutateAsync({
      profileId: activeProfileId,
      countryId: selectedCountryId,
      stateId: selectedStateId === 'NATIONAL' ? undefined : selectedStateId,
      scopeLabel: activeScopeLabel,
      currencySymbol: currentCountry?.currencySymbol ?? '₦',
      currencyCode: currentCountry?.currencyCode ?? 'NGN',
    });
    setEditableFields(resetProfile.fields);
    toast.info(`Reset ${activeScopeLabel} to 0-Initialized Non-Compulsory baseline`, {
      description:
        'All variable numeric parameters set to 0 and marked Optional per the Coopatrix Variable Field Rule.',
    });
  };

  // 5 Mandatory UI States
  if (!hasPermission('admin.configs.manage')) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <NoAccessState requiredRoleOrPermission="admin.configs.manage" />
      </div>
    );
  }

  if (profilesQuery.isLoading) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <LoadingSkeletonState rows={6} />
      </div>
    );
  }

  if (profilesQuery.isError) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <ErrorRetryState
          message="Unable to load statutory configurable thresholds."
          onRetry={() => profilesQuery.refetch()}
        />
      </div>
    );
  }

  if (editableFields.length === 0) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <EmptyState
          title="No configurable parameters loaded"
          description="Initialize the 0-based statutory parameter template for this jurisdiction."
          actionLabel="Initialize 0-Baseline Template"
          onAction={handleResetAllToZero}
        />
      </div>
    );
  }

  const categories: ConfigurableVariableField['category'][] = [
    'FOUNDING_MEMBERS_4_TIER',
    'GOVERNANCE_AND_TAT',
    'PRESCRIBED_FEES_AND_LEVIES',
  ];

  return (
    <div className="space-y-6">
      <AdminSectionNav />

      <PageHeader
        screenId="SH-13"
        title="Configurable Values & 4-Tier Membership Thresholds"
        description="Configure Country and State/Region statutory parameters: minimum founding members across all 4 cooperative tiers (Primary, Union, Federation, Confederation), pre-registration meetings, supervision period, TAT countdowns, and prescribed levy defaults. Unconfigured variable fields initialize to 0 and can be toggled between Compulsory and Optional."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetAllToZero}
              disabled={resetToZeroMutation.isPending}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Initialize / Reset All to Zero (0)
            </Button>
          </div>
        }
      />

      {/* Scope Selector Bar — Driven by Global Top Bar Country Context */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <Label>Active Country (From Global Top Bar)</Label>
              <div className="mt-1.5 flex h-9 items-center justify-between rounded-lg border border-border bg-muted/40 px-3 text-xs font-semibold text-foreground">
                <span>
                  {currentCountry?.name ?? activeCountry.name} (
                  {currentCountry?.currencySymbol ?? activeCountry.currencySymbol}{' '}
                  • {currentCountry?.currencyCode ?? activeCountry.currencyCode})
                </span>
                <Badge variant="success" className="text-[10px]">
                  Global Scope
                </Badge>
              </div>
            </div>

            <div className="md:col-span-5">
              <Label htmlFor="cfg-state-select">
                {currentCountry?.addressLabels.level1 ?? 'State'} Override (or National Baseline)
              </Label>
              <Select
                value={selectedStateId}
                onValueChange={(value) => setSelectedStateId(value)}
              >
                <SelectTrigger
                  id="cfg-state-select"
                  aria-label="State Override or National Baseline"
                  className="mt-1.5 h-9 text-xs font-semibold"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NATIONAL">
                    National Default Baseline (Applies to all{' '}
                    {currentCountry?.addressLabels.level1 ?? 'State'}s without override)
                  </SelectItem>
                  {statesForCountry.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.code}) — Custom Override
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col justify-end md:col-span-3">
              <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Active Rule Profile
                </p>
                <p className="mt-0.5 truncate font-semibold text-foreground">
                  {selectedStateId === 'NATIONAL'
                    ? 'National Baseline'
                    : `${currentState?.name ?? 'State'} Override`}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {editableFields.filter((f) => f.isCompulsory).length} of{' '}
                  {editableFields.length} fields Compulsory
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Configurable Parameters Form */}
      <form
        aria-label="Configurable statutory thresholds form"
        onSubmit={handleSaveProfile}
        className="space-y-6"
      >
        {categories.map((category) => {
          const groupFields = editableFields.filter(
            (f) => f.category === category,
          );
          return (
            <Card key={category}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                      {activeScopeLabel}
                    </p>
                    <CardTitle className="text-base">
                      {CATEGORY_TITLES[category]}
                    </CardTitle>
                  </div>
                  <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardDescription>
                  All numeric inputs initialize to 0 when blank. Tick the Compulsory checkbox to enforce the parameter as a mandatory statutory gate.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label={CATEGORY_TITLES[category]}
                  className="max-w-full overflow-x-auto rounded-lg border border-border"
                >
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 border-b border-border bg-muted/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-4 py-2.5">
                          Variable Parameter & Statutory Scope
                        </th>
                        <th scope="col" className="w-44 px-4 py-2.5">
                          Configured Value (0-Default)
                        </th>
                        <th scope="col" className="w-36 px-4 py-2.5">
                          Unit / Measure
                        </th>
                        <th scope="col" className="w-40 px-4 py-2.5">
                          Frequency / Gate
                        </th>
                        <th scope="col" className="w-44 px-4 py-2.5">
                          Requirement Toggle
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card">
                      {groupFields.map((field) => {
                        const inputId = `cfg-val-${field.key}`;
                        const checkboxId = `cfg-comp-${field.key}`;
                        return (
                          <tr
                            key={field.key}
                            className="transition-colors hover:bg-muted/30"
                          >
                            <th
                              scope="row"
                              className="px-4 py-3 font-medium text-foreground"
                            >
                              <Label
                                htmlFor={inputId}
                                className="cursor-pointer text-xs font-semibold text-foreground"
                              >
                                {field.label}
                              </Label>
                              <p className="mt-0.5 text-[11px] font-normal text-muted-foreground">
                                {field.helperText}
                              </p>
                            </th>
                            <td className="px-4 py-3">
                              <Input
                                id={inputId}
                                type="number"
                                min={0}
                                value={field.numericValue}
                                onChange={(e) =>
                                  handleFieldNumberChange(
                                    field.key,
                                    e.target.value,
                                  )
                                }
                                className="h-9 font-mono text-sm font-bold tabular-nums"
                              />
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                              {field.unitLabel}
                            </td>
                            <td className="px-4 py-3">
                              <Label
                                htmlFor={`cfg-freq-${field.key}`}
                                className="sr-only"
                              >
                                Frequency for {field.label}
                              </Label>
                              <Select
                                value={field.frequency ?? 'STATUTORY_GATE'}
                                onValueChange={(value) =>
                                  handleFieldFrequencyChange(
                                    field.key,
                                    value as ConfigurableVariableField['frequency'],
                                  )
                                }
                              >
                                <SelectTrigger
                                  id={`cfg-freq-${field.key}`}
                                  aria-label={`Frequency for ${field.label}`}
                                  className="h-8 text-[11px] font-medium"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="STATUTORY_GATE">
                                    Statutory Gate
                                  </SelectItem>
                                  <SelectItem value="ONE_OFF">
                                    One-Off Levy
                                  </SelectItem>
                                  <SelectItem value="ANNUAL">
                                    Annual Renewal
                                  </SelectItem>
                                  <SelectItem value="PER_SUBMISSION">
                                    Per Submission
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <input
                                  id={checkboxId}
                                  type="checkbox"
                                  checked={field.isCompulsory}
                                  onChange={(e) =>
                                    handleFieldCompulsoryToggle(
                                      field.key,
                                      e.target.checked,
                                    )
                                  }
                                  className="h-4 w-4 rounded border-input accent-primary"
                                />
                                <Label
                                  htmlFor={checkboxId}
                                  className="cursor-pointer text-xs font-medium"
                                >
                                  {field.isCompulsory ? (
                                    <Badge variant="success">Compulsory</Badge>
                                  ) : (
                                    <Badge variant="outline">Optional</Badge>
                                  )}
                                </Label>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          );
        })}


        {/* 4. Statutory Fee / Levy Categories (CooPay Dropdown Management) */}
        <Card id="statutory-fee-categories">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">
                4. Statutory Fee / Levy Categories (CooPay)
              </CardTitle>
              <CardDescription className="text-xs">
                Manage the fee and levy categories available when issuing CooPay
                invoices, including default assessment amounts and billing
                frequency.
              </CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={openAddCategoryDialog}
              className="shrink-0"
            >
              <Plus className="me-1.5 h-3.5 w-3.5" />
              Add Fee / Levy Category
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="py-2.5 pe-4 text-start font-medium">
                      Category Name
                    </th>
                    <th className="py-2.5 px-3 text-start font-medium">
                      Default Amount ({activeCountry.currencySymbol})
                    </th>
                    <th className="py-2.5 px-3 text-start font-medium">
                      Frequency
                    </th>
                    <th className="py-2.5 px-3 text-start font-medium">Status</th>
                    <th className="py-2.5 ps-3 text-end font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {statutoryFeeCategories.map((cat) => (
                    <tr key={cat.id} className="align-middle">
                      <td className="py-3 pe-4 text-xs font-semibold text-foreground">
                        {cat.name}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs tabular-nums text-foreground">
                        {formatCurrency(
                          cat.defaultAmount,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs text-muted-foreground">
                        {cat.frequency}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            updateStatutoryFeeCategory(cat.id, {
                              isActive: !cat.isActive,
                            });
                            toast.success(
                              `${cat.name} marked as ${!cat.isActive ? 'Active' : 'Inactive'}.`,
                            );
                          }}
                          className="cursor-pointer"
                        >
                          {cat.isActive ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="outline">Inactive</Badge>
                          )}
                        </button>
                      </td>
                      <td className="py-3 ps-3 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => openEditCategoryDialog(cat)}
                          >
                            <Pencil className="me-1 h-3 w-3" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={`Delete ${cat.name}`}
                            className="h-8 text-xs text-destructive hover:text-destructive"
                            disabled={statutoryFeeCategories.length <= 1}
                            onClick={() => {
                              deleteStatutoryFeeCategory(cat.id);
                              toast.success(`Removed "${cat.name}".`);
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="text-xs text-muted-foreground">
            Last updated by{' '}
            <span className="font-semibold text-foreground">
              {resolvedProfile.lastUpdatedBy}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetAllToZero}
              disabled={resetToZeroMutation.isPending}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All to 0 (Optional)
            </Button>
            <Button type="submit" disabled={saveProfileMutation.isPending}>
              <Save className="h-3.5 w-3.5" />
              {saveProfileMutation.isPending
                ? 'Saving Thresholds...'
                : 'Save Configurable Thresholds'}
            </Button>
          </div>
        </div>
      </form>

      <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCategory
                ? 'Edit Statutory Fee / Levy Category'
                : 'Add Statutory Fee / Levy Category'}
            </DialogTitle>
            <DialogDescription>
              Configure the category name, default assessment amount, and
              frequency shown in CooPay invoice generation.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div>
              <Label htmlFor="fee-cat-name" className="text-xs font-semibold">
                Category Name *
              </Label>
              <Input
                id="fee-cat-name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Annual Cooperative Inspection Levy"
                className="mt-1 h-10 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label
                  htmlFor="fee-cat-amount"
                  className="text-xs font-semibold"
                >
                  Default Amount ({activeCountry.currencySymbol}) *
                </Label>
                <Input
                  id="fee-cat-amount"
                  type="number"
                  min={0}
                  value={catAmount}
                  onChange={(e) => setCatAmount(Number(e.target.value))}
                  className="mt-1 h-10 font-mono text-xs"
                  required
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Frequency *</Label>
                <Select
                  value={catFrequency}
                  onValueChange={(val) =>
                    setCatFrequency(val as StatutoryFeeCategory['frequency'])
                  }
                >
                  <SelectTrigger
                    aria-label="Fee frequency"
                    className="mt-1 h-10 text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Annual">Annual</SelectItem>
                    <SelectItem value="One-Time">One-Time</SelectItem>
                    <SelectItem value="Per Filing">Per Filing</SelectItem>
                    <SelectItem value="Per Request">Per Request</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="fee-cat-active"
                type="checkbox"
                checked={catIsActive}
                onChange={(e) => setCatIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <Label
                htmlFor="fee-cat-active"
                className="cursor-pointer text-xs font-medium"
              >
                Active (visible in CooPay invoice dropdown)
              </Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCategoryDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingCategory ? 'Save Changes' : 'Add Category'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
