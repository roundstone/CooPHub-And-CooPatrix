'use client';

/**
 * Screen IDs: CE-01, CE-04, CE-05 & CE-06
 * CooPHuB Phase 2 (Chunk 2.4) — Certification Re-Issue Exercise Runner, New Issue Queue,
 * and State Certificate Template Customizer.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  FileCheck2,
  Palette,
  QrCode,
  RefreshCw,
  ShieldCheck,
  UploadCloud,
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
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatDisplayDate } from '@/lib/utils/formatters';
import {
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type CertManageTab = 'reissue' | 'new-issue' | 'templates';

type TemplateMode =
  | 'SYSTEM_CEREMONIAL'
  | 'VISUAL_CUSTOMIZER'
  | 'UPLOADED_STATE_TEMPLATE';

interface ReissueExerciseLog {
  id: string;
  exerciseName: string;
  scope: string;
  reissuedCount: number;
  executedBy: string;
  executedAt: string;
}

export function CertificationManagementScreen() {
  const { hasPermission } = usePermissions();
  const canIssue = hasPermission('certification.issue');
  const canManageTemplates = hasPermission('certification.templates.manage');
  const { activeCountry, activeStateId } = useContextScopeStore();
  const { cooperatives: allCooperatives, updateRegistrationStage } =
    useKadunaDemoStore();
  const cooperatives = React.useMemo(
    () =>
      allCooperatives.filter((c) =>
        matchesContextScope(c.stateId, activeCountry.id, activeStateId),
      ),
    [allCooperatives, activeCountry.id, activeStateId],
  );

  const [activeTab, setActiveTab] = React.useState<CertManageTab>('reissue');
  const [reissueScope, setReissueScope] = React.useState<
    'SINGLE' | 'SELECTED_BATCH' | 'BULK_FILTER'
  >('SELECTED_BATCH');
  const [selectedCoopIds, setSelectedCoopIds] = React.useState<string[]>(() =>
    cooperatives
      .filter((c) => c.registrationStage === 'Approved & Certificate Issued')
      .map((c) => c.id),
  );
  const [exerciseTitle, setExerciseTitle] = React.useState(
    '2026 Kaduna State Cooperative Revalidation Exercise',
  );
  const [exercises, setExercises] = React.useState<ReissueExerciseLog[]>([
    {
      id: 'EX-2026-01',
      exerciseName: 'Q4 2026 Kaduna North Pilot Revalidation',
      scope: 'Selected Batch (Kaduna North LGA)',
      reissuedCount: 1,
      executedBy: 'Alhaji Suleiman Abdulkadir (State Director)',
      executedAt: '2026-11-24T14:20:00Z',
    },
  ]);

  // Template Customizer State (CE-06)
  const [templateMode, setTemplateMode] =
    React.useState<TemplateMode>('VISUAL_CUSTOMIZER');
  const [ministryHeader, setMinistryHeader] = React.useState(
    'Kaduna State Ministry of Agriculture — Directorate of Cooperatives',
  );
  const [signatoryName, setSignatoryName] = React.useState(
    'Alhaji Suleiman Abdulkadir',
  );
  const [signatoryTitle, setSignatoryTitle] = React.useState(
    'Director / Registrar of Cooperative Societies',
  );
  const [includeBarcode, setIncludeBarcode] = React.useState(true);
  const [uploadedTemplateName, setUploadedTemplateName] = React.useState(
    'Kaduna_Official_Seal_Template_2026.pdf',
  );

  const certifiedCoops = cooperatives.filter(
    (c) => c.registrationStage === 'Approved & Certificate Issued',
  );
  const pendingIssueCoops = cooperatives.filter(
    (c) =>
      c.registrationStage ===
      'Area Officer Endorsed — Pending State Director Approval',
  );

  const totalReissuedPerExercise = exercises.reduce(
    (sum, ex) => sum + ex.reissuedCount,
    0,
  );
  const totalInCirculation = certifiedCoops.length + totalReissuedPerExercise;

  const toggleCoopSelection = (id: string) => {
    setSelectedCoopIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleRunReissueExercise = (e: React.FormEvent) => {
    e.preventDefault();
    const count =
      reissueScope === 'BULK_FILTER'
        ? certifiedCoops.length
        : reissueScope === 'SINGLE'
          ? Math.min(1, selectedCoopIds.length || 1)
          : selectedCoopIds.length;

    if (count === 0) {
      toast.error('Select at least one certified cooperative to re-issue.');
      return;
    }

    const newLog: ReissueExerciseLog = {
      id: `EX-2026-0${exercises.length + 1}`,
      exerciseName: exerciseTitle.trim() || 'State Certificate Re-Issue Batch',
      scope:
        reissueScope === 'BULK_FILTER'
          ? `Bulk Filter (${count} societies)`
          : reissueScope === 'SINGLE'
            ? 'Single Cooperative'
            : `Selected Batch (${count} societies)`,
      reissuedCount: count,
      executedBy: signatoryName,
      executedAt: new Date().toISOString(),
    };
    setExercises((prev) => [newLog, ...prev]);
    toast.success(
      `Re-issued ${count} QR & Code-128 Barcode certificate(s) with unique control numbers.`,
    );
  };

  return (
    <RequirePermission
      anyPermissions={['certification.view', 'certification.issue']}
    >
      <div data-screen-id="CE-05" className="space-y-6">
        <PageHeader
          screenId="CE-01"
          title="Certification Re-Issue Exercises & State Template Studio"
          description="Track statutory certificate circulation counters, execute single/batch/bulk re-issue exercises after enumeration, and customize state certificate templates."
          statusLabel={`${totalInCirculation} In Circulation`}
          statusTone="success"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/certification">
                <ArrowLeft className="me-1.5 h-3.5 w-3.5" />
                Back to Certificate Registry
              </Link>
            </Button>
          }
        />

        {/* Statutory Dual Counters (CE-01) */}
        <section
          aria-label="Statutory Certification Counters"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <span className="text-xs font-medium text-muted-foreground">
              Total Re-Issued Across Exercises
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {totalReissuedPerExercise}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Across {exercises.length} revalidation exercise(s)
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <span className="text-xs font-medium text-muted-foreground">
              Total Certificates in Circulation
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {totalInCirculation}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Newly Issued ({certifiedCoops.length}) + Re-Issued ({totalReissuedPerExercise})
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <span className="text-xs font-medium text-muted-foreground">
              Pending New Certificate Queue
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-amber-600">
              {pendingIssueCoops.length}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Endorsed &amp; ready for Director sign-off
            </p>
          </div>
        </section>

        {/* Tabs */}
        <div className="rounded-2xl border border-border bg-card shadow-2xs">
          <div
            role="tablist"
            aria-label="Certification management sections"
            className="flex overflow-x-auto border-b border-border px-5"
          >
            {[
              { id: 'reissue' as const, label: 'Batch & Bulk Re-Issue Runner' },
              {
                id: 'new-issue' as const,
                label: `New Certificate Queue (${pendingIssueCoops.length})`,
              },
              {
                id: 'templates' as const,
                label: 'State Certificate Template Customizer',
              },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative shrink-0 px-4 py-3.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'text-primary after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6">
            {/* TAB 1: RE-ISSUE RUNNER */}
            {activeTab === 'reissue' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleRunReissueExercise}
                  className="rounded-xl border border-border bg-card-subtle/30 p-5 space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="exercise-title">
                        Revalidation Exercise Title *
                      </Label>
                      <Input
                        id="exercise-title"
                        value={exerciseTitle}
                        onChange={(e) => setExerciseTitle(e.target.value)}
                        className="h-9 bg-card text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="reissue-scope">Re-Issue Scope</Label>
                      <Select
                        value={reissueScope}
                        onValueChange={(v) =>
                          setReissueScope(
                            v as 'SINGLE' | 'SELECTED_BATCH' | 'BULK_FILTER',
                          )
                        }
                      >
                        <SelectTrigger
                          id="reissue-scope"
                          className="h-9 bg-card text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SINGLE">
                            Single Cooperative
                          </SelectItem>
                          <SelectItem value="SELECTED_BATCH">
                            Selected Batch
                          </SelectItem>
                          <SelectItem value="BULK_FILTER">
                            Bulk by {activeCountry.addressLabels.level1} / {activeCountry.addressLabels.level2} Filter
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block font-semibold text-foreground">
                      Eligible Certified Cooperatives ({certifiedCoops.length})
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {certifiedCoops.map((coop) => {
                        const checked = selectedCoopIds.includes(coop.id);
                        return (
                          <label
                            key={coop.id}
                            className="flex items-center gap-2.5 rounded-lg border border-border bg-card p-3 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCoopSelection(coop.id)}
                              className="h-4 w-4 accent-primary"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-foreground">
                                {coop.name}
                              </p>
                              <p className="font-mono text-[10px] text-muted-foreground">
                                {coop.certificateControlNumber} · {coop.lgaName}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {canIssue && (
                    <Button type="submit" size="sm">
                      <RefreshCw className="me-1.5 h-3.5 w-3.5" />
                      Execute Re-Issue Exercise &amp; Mint Control Numbers
                    </Button>
                  )}
                </form>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Completed Revalidation Exercises ({exercises.length})
                  </h3>
                  <div className="divide-y divide-border rounded-xl border border-border text-xs">
                    {exercises.map((ex) => (
                      <div
                        key={ex.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-3.5"
                      >
                        <div>
                          <p className="font-semibold text-foreground">
                            {ex.exerciseName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {ex.scope} · Executed by {ex.executedBy}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge
                            label={`${ex.reissuedCount} Re-Issued`}
                            tone="success"
                          />
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {formatDisplayDate(ex.executedAt, 'dd MMM yyyy')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: NEW CERTIFICATE QUEUE (CE-04) */}
            {activeTab === 'new-issue' && (
              <div className="space-y-3 text-xs">
                {pendingIssueCoops.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
                    All endorsed cooperatives have been issued their official QR Registration Certificates.
                  </div>
                ) : (
                  pendingIssueCoops.map((coop) => (
                    <div
                      key={coop.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card-subtle/30 p-4"
                    >
                      <div>
                        <p className="font-bold text-foreground">{coop.name}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {coop.registrationNumber} · {coop.lgaName} · Control:{' '}
                          {coop.certificateControlNumber}
                        </p>
                      </div>
                      {canIssue && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            updateRegistrationStage(
                              coop.id,
                              'Approved & Certificate Issued',
                              signatoryName,
                              `Certificate ${coop.certificateControlNumber} issued using active state template.`,
                            );
                            toast.success(
                              `Issued QR Certificate ${coop.certificateControlNumber} for ${coop.name}.`,
                            );
                          }}
                        >
                          <Award className="me-1.5 h-3.5 w-3.5" />
                          Issue QR Certificate
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: STATE CERTIFICATE TEMPLATE CUSTOMIZER (CE-06) */}
            {activeTab === 'templates' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 text-xs">
                <div className="space-y-4 lg:col-span-6">
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-mode-select">Template Mode</Label>
                    <Select
                      value={templateMode}
                      onValueChange={(v) => setTemplateMode(v as TemplateMode)}
                    >
                      <SelectTrigger id="tpl-mode-select" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SYSTEM_CEREMONIAL">
                          (b) System-Generated Ceremonial Template
                        </SelectItem>
                        <SelectItem value="VISUAL_CUSTOMIZER">
                          (c) Visual Customizer for System Template
                        </SelectItem>
                        <SelectItem value="UPLOADED_STATE_TEMPLATE">
                          (a) Upload State&apos;s Own Official Template
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {templateMode === 'UPLOADED_STATE_TEMPLATE' ? (
                    <div className="rounded-xl border border-dashed border-border p-5 space-y-2">
                      <p className="font-semibold text-foreground flex items-center gap-1.5">
                        <UploadCloud className="h-4 w-4 text-primary" />
                        Uploaded State Master Template
                      </p>
                      <Input
                        value={uploadedTemplateName}
                        onChange={(e) => setUploadedTemplateName(e.target.value)}
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor="tpl-ministry">
                          Supervising Ministry / Header
                        </Label>
                        <Input
                          id="tpl-ministry"
                          value={ministryHeader}
                          onChange={(e) => setMinistryHeader(e.target.value)}
                          className="h-9 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1">
                          <Label htmlFor="tpl-sig-name">
                            Director / Registrar Name
                          </Label>
                          <Input
                            id="tpl-sig-name"
                            value={signatoryName}
                            onChange={(e) => setSignatoryName(e.target.value)}
                            className="h-9 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="tpl-sig-title">Signatory Title</Label>
                          <Input
                            id="tpl-sig-title"
                            value={signatoryTitle}
                            onChange={(e) => setSignatoryTitle(e.target.value)}
                            className="h-9 text-xs"
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includeBarcode}
                          onChange={(e) => setIncludeBarcode(e.target.checked)}
                          className="h-4 w-4 accent-primary"
                        />
                        Include both QR Code &amp; Code-128 Barcode on footer
                      </label>
                    </div>
                  )}

                  {canManageTemplates && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        toast.success(
                          'Saved State Certificate Template configuration.',
                        )
                      }
                    >
                      <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                      Save Active State Template
                    </Button>
                  )}
                </div>

                {/* Live Ceremonial Preview */}
                <div className="lg:col-span-6">
                  <div className="rounded-2xl border-2 border-primary/40 bg-gradient-to-br from-primary/5 via-card to-amber-500/5 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                        <Palette className="h-4 w-4" />
                        Live Certificate Preview
                      </span>
                      <StatusBadge label="Sample Data" tone="info" />
                    </div>
                    <div className="text-center space-y-1.5 border-y border-border/70 py-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {ministryHeader}
                      </p>
                      <h3 className="text-base font-bold text-foreground">
                        CERTIFICATE OF COOPERATIVE REGISTRATION
                      </h3>
                      <p className="text-xs font-semibold text-primary">
                        Zazzau Sunrise Multipurpose Cooperative Society Ltd
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        Control No: CERT-NG-KD-2026-00142 · Reg No: KD-COOP-2026-00142
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <p className="font-semibold text-foreground">
                          {signatoryName}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {signatoryTitle}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5">
                        <QrCode className="h-6 w-6 text-primary" />
                        <div className="text-[10px] font-mono">
                          <span className="block font-bold">QR Verified</span>
                          {includeBarcode && (
                            <span className="text-muted-foreground">
                              + Code-128
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </RequirePermission>
  );
}
