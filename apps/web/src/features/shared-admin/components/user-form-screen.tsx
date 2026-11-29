'use client';

/**
 * Screen ID: SH-07 | User form | Spec Document 1, Section 7
 * Archetype E: Focused Form Canvas with Dynamic Geographic / Branch Scope
 * Complies with modern-web-guidance `validate-input-after-interaction`:
 * - Uses `mode: 'onTouched'` so validation errors appear only after user interaction or submit
 * - Places format hints above inputs so browser autocomplete popovers never cover them
 * - Links error message IDs via `aria-describedby` only while a field is invalid
 */

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
import { Textarea } from '@/components/ui/textarea';
import {
  LoadingSkeletonState,
  PageHeader,
  RequirePermission,
} from '@/components/shared';
import { DEMO_ROLE_PERSONAS } from '@/stores/use-auth-store';
import {
  SEED_AREA_OFFICES,
  SEED_COOPERATIVE_BRANCHES,
  SEED_COUNTRIES,
  SEED_STATES_OR_REGIONS,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  useManagedUserDetail,
  useSaveUserMutation,
} from '../hooks/use-identity-audit';
import {
  userFormSchema,
  type UserFormValues,
} from '../types/identity-audit.types';
import { AdminSectionNav } from './admin-section-nav';

export function UserFormScreen({ userId }: { userId?: string }) {
  const router = useRouter();
  const globalCountry = useContextScopeStore((s) => s.activeCountry);
  const globalStateId = useContextScopeStore((s) => s.activeStateId);
  const globalLgaId = useContextScopeStore((s) => s.activeLgaId);
  const globalBranchId = useContextScopeStore((s) => s.activeBranchId);

  const { data: existingUser, isLoading } = useManagedUserDetail(userId);
  const saveUserMutation = useSaveUserMutation();

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '+234 ',
      staffOrOfficialCode: 'LASG-OFF-2026',
      role: 'LOCAL_CAO',
      platform: 'coophub',
      countryId: globalCountry.id,
      stateId: globalStateId ?? 'NG-LA',
      lgaId: globalLgaId ?? 'NG-LA-IKEJA',
      cooperativeId: 'COOP-NG-LA-0001',
      branchId: globalBranchId ?? 'BR-HO-01',
      makerNotes: '',
    },
  });

  const formSetValue = form.setValue;

  // Automatically sync with the global Top Bar Country & State when creating a new user
  React.useEffect(() => {
    if (existingUser) return;
    formSetValue('countryId', globalCountry.id);
    const firstSt =
      SEED_STATES_OR_REGIONS.find((s) => s.id === globalStateId) ??
      SEED_STATES_OR_REGIONS.find((s) => s.countryId === globalCountry.id);
    formSetValue('stateId', firstSt?.id);
  }, [globalCountry.id, globalStateId, existingUser, formSetValue]);

  React.useEffect(() => {
    if (existingUser) {
      form.reset({
        fullName: existingUser.fullName,
        email: existingUser.email,
        phone: existingUser.phone,
        staffOrOfficialCode: existingUser.staffOrOfficialCode,
        role: existingUser.role,
        platform: existingUser.platform,
        countryId: existingUser.countryId,
        stateId: existingUser.stateId,
        lgaId: existingUser.lgaId,
        cooperativeId: existingUser.cooperativeId ?? 'COOP-NG-LA-0001',
        branchId: existingUser.branchId ?? 'BR-HO-01',
        makerNotes: existingUser.makerCheckerInfo?.decisionNotes ?? '',
      });
    }
  }, [existingUser, form]);

  const selectedRole = form.watch('role');
  const selectedPlatform = form.watch('platform');
  const selectedCountryId = form.watch('countryId');
  const selectedStateId = form.watch('stateId');

  const activeCountry =
    SEED_COUNTRIES.find((c) => c.id === selectedCountryId) ?? SEED_COUNTRIES[0];
  const isBranchAdminRole = selectedRole === 'BRANCH_ADMIN';

  const onSubmit = async (values: UserFormValues) => {
    const saved = await saveUserMutation.mutateAsync({
      id: userId,
      values,
    });

    if (saved.status === 'PENDING_APPROVAL') {
      toast.warning(
        `Submitted ${saved.fullName} for Approval`,
        {
          description:
            'New Branch Administrators require verification by a second administrator before becoming active.',
        },
      );
    } else {
      toast.success(
        userId
          ? `Updated account for ${saved.fullName}`
          : `Provisioned & activated ${saved.fullName}`,
      );
    }
    router.push('/admin/users');
  };

  if (userId && isLoading) {
    return <LoadingSkeletonState rows={6} showKpiCards={false} />;
  }

  const errors = form.formState.errors;

  return (
    <RequirePermission permission="admin.users.manage">
      <div className="space-y-6">
        <AdminSectionNav />

        <PageHeader
          screenId="SH-07"
          title={userId ? 'Edit User & Jurisdiction Scope' : 'Provision New User Account'}
          description="Assign an official role and bind the user’s access strictly to their Country, State/Region, LGA/Area Office, Cooperative, or Branch."
          statusLabel={
            isBranchAdminRole
              ? 'Maker-Checker Approval Required'
              : 'Direct Activation'
          }
          statusTone={isBranchAdminRole ? 'warning' : 'info'}
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/users">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Users Directory</span>
              </Link>
            </Button>
          }
        />

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mx-auto max-w-3xl space-y-6"
          noValidate
        >
          {isBranchAdminRole && (
            <Alert variant="warning">
              <ShieldAlert className="h-4 w-4" />
              <AlertTitle>
                Maker-Checker Governance Rule (Specification Section 6.2)
              </AlertTitle>
              <AlertDescription>
                A newly created <strong>Branch Administrator</strong> enters{' '}
                <code>Pending Approval</code> status and requires verification
                by a Checker before their login becomes active.
              </AlertDescription>
            </Alert>
          )}

          {/* Section 1: Personal & Official Identity */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
            <div className="border-b border-border/70 pb-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Step 1 · Identity & Credentials
              </span>
              <h2 className="mt-0.5 text-base font-semibold text-foreground">
                Personal Details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Full Name */}
              <div className="space-y-1.5">
                <Label htmlFor="user-fullname" required>
                  Full Official Name
                </Label>
                <span
                  id="fullname-hint"
                  className="block text-xs text-muted-foreground"
                >
                  Single full name including title (e.g. Mrs. Folake Balogun)
                </span>
                <Input
                  id="user-fullname"
                  type="text"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName
                      ? 'fullname-hint fullname-error'
                      : 'fullname-hint'
                  }
                  {...form.register('fullName')}
                />
                {errors.fullName && (
                  <p
                    id="fullname-error"
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    Error: {errors.fullName.message}
                  </p>
                )}
              </div>

              {/* Staff / Official Code */}
              <div className="space-y-1.5">
                <Label htmlFor="user-code" required>
                  Official / Staff Reference Code
                </Label>
                <span
                  id="code-hint"
                  className="block text-xs text-muted-foreground"
                >
                  Unique ministry, apex, or cooperative staff ID
                </span>
                <Input
                  id="user-code"
                  type="text"
                  required
                  className="font-tabular"
                  aria-invalid={Boolean(errors.staffOrOfficialCode)}
                  aria-describedby={
                    errors.staffOrOfficialCode
                      ? 'code-hint code-error'
                      : 'code-hint'
                  }
                  {...form.register('staffOrOfficialCode')}
                />
                {errors.staffOrOfficialCode && (
                  <p
                    id="code-error"
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    Error: {errors.staffOrOfficialCode.message}
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <Label htmlFor="user-email" required>
                  Official Email Address
                </Label>
                <span
                  id="email-hint"
                  className="block text-xs text-muted-foreground"
                >
                  Format: officer@coophub.gov.ng or staff@coop.org
                </span>
                <Input
                  id="user-email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'email-hint email-error' : 'email-hint'
                  }
                  {...form.register('email')}
                />
                {errors.email && (
                  <p
                    id="email-error"
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    Error: {errors.email.message}
                  </p>
                )}
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <Label htmlFor="user-phone" required>
                  Mobile Phone Number (SMS & OTP Alerts)
                </Label>
                <span
                  id="phone-hint"
                  className="block text-xs text-muted-foreground"
                >
                  Include international country code (e.g. +234 803 000 0000)
                </span>
                <Input
                  id="user-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  className="font-tabular"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? 'phone-hint phone-error' : 'phone-hint'
                  }
                  {...form.register('phone')}
                />
                {errors.phone && (
                  <p
                    id="phone-error"
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    Error: {errors.phone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Role & Geographic / Cooperative Scope */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
            <div className="border-b border-border/70 pb-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Step 2 · Role & Jurisdiction Boundary
              </span>
              <h2 className="mt-0.5 text-base font-semibold text-foreground">
                Role Assignment & Scope (Section 3)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="user-platform" required>
                  Primary Platform Context
                </Label>
                <Select
                  value={selectedPlatform}
                  onValueChange={(v) =>
                    form.setValue('platform', v as 'coophub' | 'coopatrix')
                  }
                >
                  <SelectTrigger id="user-platform" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="coophub">
                      CooPHuB (Regulatory & Funding Portal)
                    </SelectItem>
                    <SelectItem value="coopatrix">
                      Coopatrix (Cooperative ERP & Operations)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="user-role" required>
                  Assigned Role or Group
                </Label>
                <Select
                  value={selectedRole}
                  onValueChange={(v) => {
                    form.setValue('role', v, { shouldValidate: true });
                    const persona =
                      DEMO_ROLE_PERSONAS[
                        v as keyof typeof DEMO_ROLE_PERSONAS
                      ];
                    if (persona) {
                      form.setValue('platform', persona.defaultPlatform);
                    }
                  }}
                >
                  <SelectTrigger id="user-role" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(DEMO_ROLE_PERSONAS).map((persona) => (
                      <SelectItem key={persona.role} value={persona.role}>
                        {persona.roleLabel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Active Country from Global Top Bar */}
              <div className="space-y-1.5">
                <Label>Active Country Jurisdiction (From Global Top Bar)</Label>
                <div className="flex h-10 items-center justify-between rounded-lg border border-border bg-muted/40 px-3 text-xs font-semibold text-foreground">
                  <span>
                    {activeCountry.name} ({activeCountry.currencySymbol})
                  </span>
                  <span className="font-mono text-[11px] text-primary">
                    {activeCountry.isoCode}
                  </span>
                </div>
              </div>

              {/* State / Region Unit Selector */}
              <div className="space-y-1.5">
                <Label htmlFor="user-state">
                  {activeCountry.addressLabels.level1} / Registration Unit
                </Label>
                <Select
                  value={selectedStateId ?? ''}
                  onValueChange={(v) => form.setValue('stateId', v)}
                >
                  <SelectTrigger id="user-state" className="h-10">
                    <SelectValue
                      placeholder={`Select ${activeCountry.addressLabels.level1}`}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {SEED_STATES_OR_REGIONS.filter(
                      (s) => s.countryId === selectedCountryId,
                    ).map((st) => (
                      <SelectItem key={st.id} value={st.id}>
                        {st.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedPlatform === 'coophub' ? (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="user-lga">
                    {activeCountry.addressLabels.level2} / Area Office (For CAO &
                    LGA Apex Officers)
                  </Label>
                  <Select
                    value={form.watch('lgaId') ?? ''}
                    onValueChange={(v) => form.setValue('lgaId', v)}
                  >
                    <SelectTrigger id="user-lga" className="h-10">
                      <SelectValue
                        placeholder={`All ${activeCountry.addressLabels.level2}s in ${activeCountry.addressLabels.level1}`}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {SEED_AREA_OFFICES.filter(
                        (l) => !selectedStateId || l.stateId === selectedStateId,
                      ).map((lga) => (
                        <SelectItem key={lga.id} value={lga.id}>
                          {lga.name} — {lga.areaOfficeName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="user-coop">Cooperative Society</Label>
                    <Select
                      value={form.watch('cooperativeId') ?? 'COOP-NG-LA-0001'}
                      onValueChange={(v) => form.setValue('cooperativeId', v)}
                    >
                      <SelectTrigger id="user-coop" className="h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="COOP-NG-LA-0001">
                          Unity Staff Multipurpose & SACCO Society Ltd
                        </SelectItem>
                        <SelectItem value="COOP-NG-KN-0891">
                          Kano Savannah Livestock & AMCU Marketing Union
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="user-branch">
                      Assigned Cooperative Branch (Default: Head Office)
                    </Label>
                    <Select
                      value={form.watch('branchId') ?? 'BR-HO-01'}
                      onValueChange={(v) => form.setValue('branchId', v)}
                    >
                      <SelectTrigger id="user-branch" className="h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SEED_COOPERATIVE_BRANCHES.map((br) => (
                          <SelectItem key={br.id} value={br.id}>
                            {br.name} ({br.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="user-notes">
                  Provisioning / Maker-Checker Justification Notes
                </Label>
                <Textarea
                  id="user-notes"
                  placeholder="Record appointment reference, area office deployment order, or branch board resolution..."
                  {...form.register('makerNotes')}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button asChild type="button" variant="outline">
              <Link href="/admin/users">Cancel</Link>
            </Button>
            <Button type="submit" disabled={saveUserMutation.isPending}>
              <Save className="h-4 w-4" />
              <span>
                {saveUserMutation.isPending
                  ? 'Saving...'
                  : isBranchAdminRole
                    ? 'Submit for Maker-Checker Approval'
                    : userId
                      ? 'Save User Changes'
                      : 'Create & Activate User'}
              </span>
            </Button>
          </div>
        </form>
      </div>
    </RequirePermission>
  );
}
