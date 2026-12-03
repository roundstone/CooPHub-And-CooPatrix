'use client';

/**
 * Screen IDs: RG-11, RG-12 & RG-13
 * CooPHuB Phase 3 (Chunk 3.2) — Configurable State Registration Steps,
 * Super Admin Step Waiver, Unstaffed LGA Fallback, and Multi-State FDC Routing (Unit #38).
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Building2,
  CheckCircle2,
  Plus,
  ShieldAlert,
  SlidersHorizontal,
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
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { toast } from 'sonner';

interface RegistrationStepRule {
  id: string;
  order: number;
  title: string;
  origin: 'Federal Spine' | 'State Custom';
  completionType: 'Applicant Declaration' | 'Document Upload' | 'Officer Confirmation';
  mandatory: boolean;
  superAdminWaived: boolean;
}

const INITIAL_STEPS: RegistrationStepRule[] = [
  {
    id: 'st-1',
    order: 1,
    title: 'Founding Members Roster & Minimum Count Verification',
    origin: 'Federal Spine',
    completionType: 'Applicant Declaration',
    mandatory: true,
    superAdminWaived: false,
  },
  {
    id: 'st-2',
    order: 2,
    title: 'Pre-Registration General Meetings Held (Min 3)',
    origin: 'Federal Spine',
    completionType: 'Document Upload',
    mandatory: true,
    superAdminWaived: false,
  },
  {
    id: 'st-3',
    order: 3,
    title: 'Obtain Form S.1 from Assigned LGA Area Office',
    origin: 'Federal Spine',
    completionType: 'Officer Confirmation',
    mandatory: true,
    superAdminWaived: false,
  },
  {
    id: 'st-4',
    order: 4,
    title: 'Written Application & Proposed Bye-Laws to Ministry',
    origin: 'Federal Spine',
    completionType: 'Document Upload',
    mandatory: true,
    superAdminWaived: false,
  },
  {
    id: 'st-5',
    order: 5,
    title: 'Prescribed Registration & Seal Fee Payment (CooPay)',
    origin: 'Federal Spine',
    completionType: 'Officer Confirmation',
    mandatory: true,
    superAdminWaived: false,
  },
  {
    id: 'st-6',
    order: 6,
    title: 'Trustees Induction Course Attendance (State Coop Institute)',
    origin: 'State Custom',
    completionType: 'Officer Confirmation',
    mandatory: true,
    superAdminWaived: false,
  },
];

export function RegistrationSettingsScreen() {
  const { role } = usePermissions();
  const isSuperAdmin = role === 'SUPER_ADMIN';
  const { activeCountry } = useContextScopeStore();

  const [steps, setSteps] = React.useState<RegistrationStepRule[]>(INITIAL_STEPS);
  const [newStepTitle, setNewStepTitle] = React.useState('');
  const [newStepType, setNewStepType] =
    React.useState<RegistrationStepRule['completionType']>('Document Upload');
  const [unstaffedLgaFallback, setUnstaffedLgaFallback] = React.useState(
    'ESCALATE_ZONAL_THEN_STATE',
  );
  const [multiStateRoutingUnit, setMultiStateRoutingUnit] = React.useState(
    'Federal Department of Cooperatives (Abuja — Unit #38)',
  );

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepTitle.trim()) return;
    const created: RegistrationStepRule = {
      id: `st-${Date.now()}`,
      order: steps.length + 1,
      title: newStepTitle.trim(),
      origin: 'State Custom',
      completionType: newStepType,
      mandatory: true,
      superAdminWaived: false,
    };
    setSteps((prev) => [...prev, created]);
    setNewStepTitle('');
    toast.success(`Added State registration step "${created.title}"`);
  };

  const moveStep = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy.map((s, idx) => ({ ...s, order: idx + 1 }));
    });
  };

  const toggleWaiver = (id: string) => {
    if (!isSuperAdmin) {
      toast.error('Only Platform Super Admin can grant a statutory step waiver.');
      return;
    }
    setSteps((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, superAdminWaived: !s.superAdminWaived } : s,
      ),
    );
  };

  return (
    <RequirePermission permission="registration.settings.manage">
      <div data-screen-id="RG-11" className="space-y-6">
        <PageHeader
          screenId="RG-11"
          title="Configurable Registration Steps & Multi-State FDC Routing"
          description="Manage sequential Federal Spine and State-added registration steps, Super Admin step waivers, unstaffed LGA escalation fallbacks, and Federal Department of Cooperatives (Unit #38) multi-state routing."
          statusLabel={`${steps.length} Sequential Steps`}
          statusTone="info"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/registration">
                <ArrowLeft className="me-1.5 h-3.5 w-3.5" />
                Back to Registration Queue
              </Link>
            </Button>
          }
        />

        {/* Multi-State FDC Routing & Unstaffed LGA Fallback */}
        <section
          aria-label="Jurisdiction Routing & Escalation Policy"
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <Building2 className="h-4 w-4 text-primary" />
              Multi-State &amp; National Union Routing (Unit #38)
            </div>
            <p className="text-muted-foreground">
              Applications spanning 2+ {activeCountry.addressLabels.level1}s or National Apex bodies bypass State queues and route directly to:
            </p>
            <Input
              value={multiStateRoutingUnit}
              onChange={(e) => setMultiStateRoutingUnit(e.target.value)}
              className="h-9 font-medium text-xs"
            />
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <ShieldAlert className="h-4 w-4 text-amber-600" />
              Unstaffed {activeCountry.addressLabels.level2} Fallback Policy
            </div>
            <p className="text-muted-foreground">
              When an area office has no assigned Cooperative Area Officer (CAO), incoming files automatically route via:
            </p>
            <Select
              value={unstaffedLgaFallback}
              onValueChange={setUnstaffedLgaFallback}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ESCALATE_ZONAL_THEN_STATE">
                  Escalate to Zonal Coordinator → State Director
                </SelectItem>
                <SelectItem value="DIRECT_TO_STATE_DIRECTOR">
                  Direct to State Director Queue (No CAO Badge)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>

        {/* Sequential Steps Builder */}
        <section
          aria-label="Sequential Registration Steps"
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground">
                Sequential Registration Pipeline ({steps.length} Mandatory Steps)
              </h2>
            </div>
            <StatusBadge label="Sequential Execution Enforced" tone="success" />
          </div>

          <form
            onSubmit={handleAddStep}
            className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-border p-4 sm:grid-cols-12 sm:items-end text-xs"
          >
            <div className="sm:col-span-6 space-y-1">
              <Label htmlFor="new-step-title">Add State-Specific Step</Label>
              <Input
                id="new-step-title"
                value={newStepTitle}
                onChange={(e) => setNewStepTitle(e.target.value)}
                placeholder="e.g. Pre-Registration Physical Site Inspection Report"
                className="h-9 text-xs"
              />
            </div>
            <div className="sm:col-span-4 space-y-1">
              <Label htmlFor="new-step-type">Completion Mode</Label>
              <Select
                value={newStepType}
                onValueChange={(v) =>
                  setNewStepType(v as RegistrationStepRule['completionType'])
                }
              >
                <SelectTrigger id="new-step-type" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Applicant Declaration">
                    Applicant Declaration
                  </SelectItem>
                  <SelectItem value="Document Upload">Document Upload</SelectItem>
                  <SelectItem value="Officer Confirmation">
                    Officer Confirmation
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" size="sm" className="w-full h-9">
                <Plus className="me-1 h-3.5 w-3.5" />
                Add Step
              </Button>
            </div>
          </form>

          <div className="space-y-2.5">
            {steps.map((s, idx) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card-subtle/30 p-3.5 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-primary">
                      Step {s.order}
                    </span>
                    <span className="font-semibold text-foreground">
                      {s.title}
                    </span>
                    <StatusBadge
                      label={s.origin}
                      tone={s.origin === 'Federal Spine' ? 'info' : 'warning'}
                    />
                    {s.superAdminWaived && (
                      <StatusBadge label="Super Admin Waived" tone="danger" />
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Completion Mode: {s.completionType} · Mandatory:{' '}
                    {s.mandatory ? 'Yes' : 'Optional'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={idx === 0}
                    onClick={() => moveStep(idx, -1)}
                    aria-label={`Move ${s.title} up`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={idx === steps.length - 1}
                    onClick={() => moveStep(idx, 1)}
                    aria-label={`Move ${s.title} down`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  {isSuperAdmin && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-[11px]"
                      onClick={() => toggleWaiver(s.id)}
                    >
                      {s.superAdminWaived ? 'Revoke Waiver' : 'Grant Waiver'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="button"
              size="sm"
              onClick={() =>
                toast.success(
                  `Saved ${steps.length} sequential registration steps and FDC routing policy.`,
                )
              }
            >
              <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
              Save Registration Pipeline Rules
            </Button>
          </div>
        </section>
      </div>
    </RequirePermission>
  );
}
