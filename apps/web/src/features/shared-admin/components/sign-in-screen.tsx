'use client';

/**
 * Screen ID: SH-01 | Sign in | Spec Document 1, Section 7
 * Archetype A: Full-Bleed Editorial Split-Canvas Auth Portal (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 */

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SUPPORTED_LANGUAGES } from '@/lib/i18n';
import { DEMO_ROLE_PERSONAS, useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useUiStore } from '@/stores/use-ui-store';
import {
  signInSchema,
  type SignInFormValues,
} from '../schemas/auth.schema';
import { useSignInMutation } from '../hooks/use-shared-shell';

export function SignInScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, switchRolePersona, hydrateAuthSession } = useAuthStore();

  React.useEffect(() => {
    hydrateAuthSession();
  }, [hydrateAuthSession]);
  const { activePlatform, activeCountry, setActivePlatform } =
    useContextScopeStore();
  const { language, setLanguage } = useUiStore();

  const LOGIN_ROLE_GROUPS = [
    {
      role: 'SUPER_ADMIN' as const,
      label: 'System Admin',
      subtitle: 'Admin & Configs',
    },
    {
      role: 'STATE_DIRECTOR' as const,
      label: 'Regulator',
      subtitle: 'CooPHuB Oversight',
    },
    {
      role: 'SOCIETY_PRESIDENT' as const,
      label: 'Cooperative Operator',
      subtitle: 'Coopatrix ERP',
    },
    {
      role: 'COOPERATOR' as const,
      label: 'Cooperative Member',
      subtitle: 'Member Portal',
    },
  ];

  const handleSelectRoleGroup = (
    role: (typeof LOGIN_ROLE_GROUPS)[number]['role'],
  ) => {
    switchRolePersona(role);
    setActivePlatform(DEMO_ROLE_PERSONAS[role].defaultPlatform);
  };

  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const signInMutation = useSignInMutation();

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      identifier: user.email,
      password: 'Africoopers2026!',
      rememberDevice: true,
    },
  });

  // Sync identifier when evaluator switches persona via the floating DevInspectorDock
  React.useEffect(() => {
    form.setValue('identifier', user.email);
  }, [user.email, form]);

  const onSubmit = async (values: SignInFormValues) => {
    setServerError(null);
    try {
      const result = await signInMutation.mutateAsync({
        ...values,
        demoRole: user.role,
      });
      setActivePlatform(result.user.defaultPlatform);
      toast.success(`Welcome back, ${result.user.fullName}`, {
        description: `${result.user.roleLabel} · ${activeCountry.name}`,
      });
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Unable to sign in. Please verify your credentials.';
      setServerError(msg);
    }
  };

  return (
    <div
      data-screen-id="SH-01"
      className="min-h-dvh bg-background grid grid-cols-1 lg:grid-cols-12"
    >
      {/* START COLUMN (45% / 5 cols): Focused Editorial Sign-In Canvas */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-5 lg:px-14">
        {/* Top Wordmark */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold tracking-wider shadow-xs">
              AC
            </div>
            <span className="text-sm font-bold tracking-tight text-foreground">
              {t('app.brand')}
            </span>
          </div>
          <span className="rounded-full border border-border bg-card-subtle px-3 py-1 text-[11px] font-semibold text-muted-foreground">
            Role-Scoped Access
          </span>
        </div>

        {/* Center Sign-In Form */}
        <div className="mx-auto w-full max-w-[390px] py-8 space-y-6">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
              {activePlatform === 'coophub'
                ? 'Sovereign Regulatory & Funding Portal'
                : 'Cooperative Operating System & ERP'}
            </span>
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">
              Sign in to {activePlatform === 'coophub' ? 'CooPHuB' : 'Coopatrix'}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Select your account role and sign in to access only the workspace and activities assigned to your role.
            </p>
          </div>

          {/* 4-Role Access Selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">
              Account Role Type
            </Label>
            <div
              className="grid grid-cols-2 gap-2"
              role="group"
              aria-label="Select Account Role Type"
            >
              {LOGIN_ROLE_GROUPS.map((group) => {
                const isSelected = user.role === group.role;
                return (
                  <button
                    key={group.role}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectRoleGroup(group.role)}
                    className={`rounded-xl border px-3 py-2 text-start transition-all cursor-pointer ${
                      isSelected
                        ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary/30'
                        : 'border-border bg-card text-muted-foreground hover:border-input hover:text-foreground'
                    }`}
                  >
                    <span className="block text-xs font-semibold text-foreground">
                      {group.label}
                    </span>
                    <span className="block text-[10px] text-muted-foreground">
                      {group.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {serverError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Authentication Failed</AlertTitle>
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="signin-identifier" required>
                Email, Phone Number, or Cooperative / Member ID
              </Label>
              <Input
                id="signin-identifier"
                type="text"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="next"
                required
                placeholder="name@organization.coop or MB-HO-M-2026-00042"
                aria-invalid={Boolean(form.formState.errors.identifier)}
                {...form.register('identifier')}
              />
              {form.formState.errors.identifier && (
                <p
                  role="alert"
                  className="text-xs font-medium text-destructive"
                >
                  {form.formState.errors.identifier.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="signin-password" required>
                  Password
                </Label>
                <Link
                  href="/reset-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  className="pe-10"
                  aria-invalid={Boolean(form.formState.errors.password)}
                  {...form.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute end-3 top-2.5 rounded-md p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {form.formState.errors.password && (
                <p
                  role="alert"
                  className="text-xs font-medium text-destructive"
                >
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <Checkbox
                id="remember-device"
                checked={form.watch('rememberDevice')}
                onCheckedChange={(checked) =>
                  form.setValue('rememberDevice', Boolean(checked))
                }
              />
              <Label
                htmlFor="remember-device"
                className="text-xs font-normal text-muted-foreground cursor-pointer"
              >
                Keep device trusted for offline IndexedDB field & teller sync
              </Label>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={signInMutation.isPending}
            >
              <Lock className="h-4 w-4" />
              <span>
                {signInMutation.isPending ? 'Signing in...' : 'Sign In'}
              </span>
            </Button>
          </form>

          {/* Secondary Public Actions */}
          <div className="border-t border-border pt-5">
            {activePlatform === 'coophub' ? (
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Registering a new cooperative society?
                </span>
                <Link
                  href="/coopreg/signup"
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <span>Applicant Sign-Up</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Verify a certificate control number?
                </span>
                <Link
                  href="/verify-certificate/CERT-NG-LA-2026-00142"
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <span>Public Certificate Verification</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Minimalist 7-Language Bar (SH-01 / SH-14) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-1.5">
            {SUPPORTED_LANGUAGES.map((lang, idx) => (
              <React.Fragment key={lang.code}>
                {idx > 0 && <span className="opacity-30">·</span>}
                <button
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`transition-colors cursor-pointer ${
                    language === lang.code
                      ? 'font-semibold text-foreground underline underline-offset-4'
                      : 'hover:text-foreground'
                  }`}
                >
                  {lang.nativeName}
                </button>
              </React.Fragment>
            ))}
          </div>
          <span className="font-tabular text-[11px]">
            {activeCountry.name} ({activeCountry.currencySymbol})
          </span>
        </div>
      </div>

      {/* END COLUMN (55% / 7 cols): Deep Obsidian Architectural Vault Panel */}
      <div className="hidden lg:flex lg:col-span-7 p-3">
        <div className="vault-grid-pattern relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-[var(--sidebar-bg)] p-12 text-white shadow-2xl">
          {/* Ambient Radial Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -end-28 h-96 w-96 rounded-full bg-primary/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -start-28 h-80 w-80 rounded-full bg-amber-500/15 blur-3xl"
          />

          {/* Top Institutional Header */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-white/90 backdrop-blur-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>34 ICA Africa Member Countries · Unified Cooperative Infrastructure</span>
            </div>
            <span className="font-tabular text-xs text-white/60">
              {DEMO_ROLE_PERSONAS[user.role].roleLabel}
            </span>
          </div>

          {/* Center Editorial Statement & Glassmorphic Telemetry Ledger Preview */}
          <div className="relative z-10 my-auto max-w-xl space-y-8">
            <div className="space-y-3">
              <h2 className="font-editorial text-3xl font-normal leading-[1.18] tracking-tight text-white xl:text-4xl">
                {activePlatform === 'coophub'
                  ? 'Sovereign oversight, tamper-proof certification, and traceable revolving funds across Africa.'
                  : 'One unified operating system for primary societies, SACCOs, unions, and agricultural value chains.'}
              </h2>
              <p className="text-sm text-white/70 leading-relaxed">
                {activePlatform === 'coophub'
                  ? 'Replacing fragmented manual ledgers with a verified electronic register, unique barcode-authenticated certificates, prescribed CooPay levies, and automated AGM governance tracking.'
                  : 'Seamlessly connecting member passbooks, 1:1 savings-secured credit committee workflows, 7-dimension IFRS general ledger, payroll, and livestock/dairy marketing.'}
              </p>
            </div>

            {/* Glassmorphic Live Ledger Preview Card */}
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-amber-300/90">
                    {activePlatform === 'coophub'
                      ? 'Verified Second Electronic Register'
                      : 'Real-Time Passbook & GL Reconciliation'}
                  </span>
                  <p className="text-xs font-medium text-white/90">
                    {activeCountry.name} Continental Telemetry
                  </p>
                </div>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 font-tabular text-[11px] font-medium text-emerald-300">
                  ● Live Sync
                </span>
              </div>

              <div className="grid grid-cols-3 divide-x divide-white/10">
                <div className="pe-4">
                  <span className="text-[11px] text-white/60">
                    {activePlatform === 'coophub'
                      ? 'Certified Societies'
                      : 'Active Cooperators'}
                  </span>
                  <p className="mt-1 font-tabular text-xl font-bold text-white">
                    {activePlatform === 'coophub' ? '18,420' : '1,420'}
                  </p>
                </div>
                <div className="px-4">
                  <span className="text-[11px] text-white/60">
                    {activePlatform === 'coophub'
                      ? 'Revolving Funds'
                      : 'Savings & Shares'}
                  </span>
                  <p className="mt-1 font-tabular text-xl font-bold text-amber-300">
                    {activePlatform === 'coophub'
                      ? `${activeCountry.currencySymbol} 4.25B`
                      : `${activeCountry.currencySymbol} 485M`}
                  </p>
                </div>
                <div className="ps-4">
                  <span className="text-[11px] text-white/60">
                    {activePlatform === 'coophub'
                      ? 'Registration Units'
                      : 'Reconciliation'}
                  </span>
                  <p className="mt-1 font-tabular text-xl font-bold text-white">
                    {activePlatform === 'coophub' ? '38 Units' : '100.0%'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Architecture Footer */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-white/55">
            <span>Africoopers Continental Digital Architecture</span>
            <span className="font-tabular">
              CooPHuB · Coopatrix · Cooparket API Bridge
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
