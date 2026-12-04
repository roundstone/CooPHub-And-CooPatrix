'use client';

/**
 * Screen ID: SH-03 | Application shell and menus | Spec Document 1, Section 7
 * Redesigned to the Linear / Mercury / Stripe Standard (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 * - Ultra-clean Top Command Bar (Single Jurisdiction Context Pill on start, Command Search in center, Status/Locale/Bell/User on end)
 * - Distraction-free Obsidian Vault Sidebar with section overlines and zero spec-code clutter
 */

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  Award,
  Badge,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Coins,
  FileCheck2,
  FolderKanban,
  Globe2,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sun,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { NoAccessState, StatusBadge } from '@/components/shared';
import { getLanguagesForCountry } from '@/lib/i18n';
import {
  COOPERATIVE_TYPE_CATALOG,
  usePermissions,
} from '@/lib/permissions/use-permissions';
import { useAuthStore } from '@/stores/use-auth-store';
import {
  SEED_COOPERATIVE_BRANCHES,
  SEED_COUNTRIES,
  SEED_STATES_OR_REGIONS,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import { useOfflineSyncStore } from '@/stores/use-offline-sync-store';
import { useUiStore } from '@/stores/use-ui-store';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/features/shared-admin/hooks/use-shared-shell';
import { formatDisplayDate } from '@/lib/utils/formatters';
import type { CooperativeTypeCode, SupportedLanguageCode } from '@/types';
import { NAVIGATION_ITEMS, type NavItemConfig } from './navigation-config';

const MODULE_ICONS: Record<string, React.ReactNode> = {
  'nav-home': <LayoutDashboard className="h-4 w-4 shrink-0" />,
  'nav-enumeration': <ClipboardList className="h-4 w-4 shrink-0" />,
  'nav-certification': <Award className="h-4 w-4 shrink-0" />,
  'nav-registration': <FileCheck2 className="h-4 w-4 shrink-0" />,
  'nav-coopay': <Wallet className="h-4 w-4 shrink-0" />,
  'nav-accounts': <BookOpen className="h-4 w-4 shrink-0" />,
  'nav-governance': <Scale className="h-4 w-4 shrink-0" />,
  'nav-cs': <Building2 className="h-4 w-4 shrink-0" />,
  'nav-mb': <Users className="h-4 w-4 shrink-0" />,
  'nav-sc': <Landmark className="h-4 w-4 shrink-0" />,
  'nav-fm': <Coins className="h-4 w-4 shrink-0" />,
  'nav-hr': <UserCheck className="h-4 w-4 shrink-0" />,
  'nav-gs': <FolderKanban className="h-4 w-4 shrink-0" />,
  'nav-mh': <ShoppingBag className="h-4 w-4 shrink-0" />,
  'nav-nf': <FolderKanban className="h-4 w-4 shrink-0" />,
  'nav-reports': <BarChart3 className="h-4 w-4 shrink-0" />,
  'nav-third-party': <ShieldCheck className="h-4 w-4 shrink-0" />,
  'nav-admin': <Settings className="h-4 w-4 shrink-0" />,
  'nav-help': <HelpCircle className="h-4 w-4 shrink-0" />,
  'nav-governance-tenure': <Badge className="h-4 w-4 shrink-0" />,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();

  const { user, logout, hydrateAuthSession } = useAuthStore();
  const {
    activePlatform,
    activeCountry,
    activeStateId,
    activeCooperativeName,
    activeCooperativeType,
    activeBranchId,
    setActivePlatform,
    setActiveCountry,
    setActiveState,
    setActiveCooperativeType,
    activeCooperativeHierarchy,
    setActiveBranch,
    hydrateContextScope,
  } = useContextScopeStore();
  const {
    sidebarCollapsed,
    mobileSidebarOpen,
    theme,
    language,
    toggleSidebar,
    setMobileSidebarOpen,
    setTheme,
    toggleTheme,
    setLanguage,
    hydrateLanguage,
  } = useUiStore();
  const { isOnline, pendingQueueCount, setOnlineStatus, triggerManualSync } =
    useOfflineSyncStore();
  const { hasAnyPermission, isCoopatrixModuleEnabled } = usePermissions();

  const [hasHydratedScope, setHasHydratedScope] = React.useState(false);

  // Hydrate persisted role, platform, country & language context on mount
  React.useEffect(() => {
    hydrateAuthSession();
  }, [hydrateAuthSession]);

  React.useEffect(() => {
    hydrateContextScope(pathname);
    hydrateLanguage();
    if (user.role !== 'SUPER_ADMIN') {
      setActivePlatform(user.defaultPlatform);
    }
    setHasHydratedScope(true);
  }, [
    hydrateContextScope,
    hydrateLanguage,
    pathname,
    setActivePlatform,
    user.defaultPlatform,
    user.role,
  ]);

  // Ensure Light mode is the default and synchronize Zustand state with DOM on mount
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('color-scheme');
      const initialTheme: 'light' | 'dark' =
        stored === 'dark' ? 'dark' : 'light';
      setTheme(initialTheme);
    } catch {
      setTheme('light');
    }
  }, [setTheme]);

  const { data: notifications = [] } = useNotifications();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const [jurisdictionModalOpen, setJurisdictionModalOpen] = React.useState(false);
  const [commandSearchOpen, setCommandSearchOpen] = React.useState(false);
  const [commandQuery, setCommandQuery] = React.useState('');
  const [notifDrawerOpen, setNotifDrawerOpen] = React.useState(false);
  const [accountModalOpen, setAccountModalOpen] = React.useState(false);

  const unreadCount = React.useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const activeStateObj = SEED_STATES_OR_REGIONS.find(
    (s) => s.id === activeStateId && s.countryId === activeCountry.id,
  );
  const availableLanguages = React.useMemo(
    () => getLanguagesForCountry(activeCountry.id),
    [activeCountry.id],
  );

  React.useEffect(() => {
    if (!hasHydratedScope) return;
    if (!availableLanguages.some((l) => l.code === language)) {
      setLanguage('en');
    }
  }, [availableLanguages, hasHydratedScope, language, setLanguage]);
  const activeBranchObj = SEED_COOPERATIVE_BRANCHES.find(
    (b) => b.id === activeBranchId,
  );

  // Filter navigation items by Platform, RBAC Permissions, and Coopatrix Cooperative Type
  const visibleNavItems = React.useMemo(() => {
    return NAVIGATION_ITEMS.filter((item) => {
      if (item.platform !== 'both' && item.platform !== activePlatform) {
        return false;
      }
      if (
        item.platform === 'coopatrix' &&
        !isCoopatrixModuleEnabled(item.modulePrefix)
      ) {
        return false;
      }
      if (user.role === 'SUPER_ADMIN') {
        return (
          item.id === 'nav-home' ||
          item.id === 'nav-reports' ||
          item.id === 'nav-third-party' ||
          item.id === 'nav-admin' ||
          item.id === 'nav-help'
        );
      }
      if (user.role === 'COOPERATOR') {
        return (
          item.id === 'nav-home' ||
          item.id === 'nav-mb' ||
          item.id === 'nav-sc' ||
          item.id === 'nav-mh' ||
          item.id === 'nav-help'
        );
      }
      if (
        item.requiredPermissions &&
        item.requiredPermissions.length > 0 &&
        !hasAnyPermission(item.requiredPermissions)
      ) {
        return false;
      }
      return true;
    });
  }, [activePlatform, hasAnyPermission, isCoopatrixModuleEnabled, user.role]);

  const routeRestrictionReason = React.useMemo(() => {
    if (user.role === 'SUPER_ADMIN') {
      if (pathname.startsWith('/coophub') || pathname.startsWith('/coopatrix')) {
        return 'Operational regulatory and cooperative workflows are restricted to Regulator and Cooperative accounts. System Administrators manage platform setup, countries, users, and governance.';
      }
      return null;
    }

    if (user.defaultPlatform === 'coophub') {
      if (pathname.startsWith('/coopatrix')) {
        return 'This workspace belongs to Coopatrix Cooperative Operations. Your Regulator account is restricted to CooPHuB.';
      }
      if (
        pathname.startsWith('/admin') &&
        !hasAnyPermission([
          'admin.users.manage',
          'admin.roles.manage',
          'admin.countries.manage',
          'admin.configs.manage',
          'admin.audit.view',
        ])
      ) {
        return 'System Administration settings are restricted to authorized System Administrators.';
      }
    }

    if (user.defaultPlatform === 'coopatrix') {
      if (pathname.startsWith('/coophub') || pathname.startsWith('/admin')) {
        return 'This workspace belongs to CooPHuB Regulatory / System Administration. Your account is restricted to Coopatrix.';
      }
      if (user.role === 'COOPERATOR') {
        const memberBlockedPrefixes = [
          '/coopatrix/setup',
          '/coopatrix/hr-payroll',
          '/coopatrix/finance',
          '/coopatrix/sectors',
          '/coopatrix/membership/operations',
          '/coopatrix/sacco/operations',
        ];
        if (memberBlockedPrefixes.some((p) => pathname.startsWith(p))) {
          return 'This operational module is restricted to Cooperative Officers & Staff.';
        }
      }
    }

    return null;
  }, [hasAnyPermission, pathname, user.defaultPlatform, user.role]);

  const primaryDomainItems = visibleNavItems.filter(
    (i) =>
      i.id !== 'nav-reports' &&
      i.id !== 'nav-third-party' &&
      i.id !== 'nav-admin' &&
      i.id !== 'nav-help',
  );
  const systemSharedItems = visibleNavItems.filter(
    (i) =>
      i.id === 'nav-reports' ||
      i.id === 'nav-third-party' ||
      i.id === 'nav-admin' ||
      i.id === 'nav-help',
  );

  const handleSignOut = () => {
    logout();
    toast.info('Signed out of Africoopers session.');
    router.push('/login');
  };

  const renderNavGroup = (
    groupLabel: string,
    items: NavItemConfig[],
    onItemClick?: () => void,
  ) => {
    if (!items.length) return null;
    return (
      <div className="space-y-0.5">
        {!sidebarCollapsed && (
          <div className="px-3.5 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--sidebar-muted)]/75">
            {groupLabel}
          </div>
        )}
        <ul className="space-y-0.5 px-2.5">
          {items.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname?.startsWith(item.href));

            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={onItemClick}
                  aria-current={isActive ? 'page' : undefined}
                  title={t(item.translationKey, item.fallbackLabel)}
                  className={`group relative flex items-center gap-3 rounded-lg px-3 py-1.5 text-[13px] transition-all ${
                    isActive
                      ? 'bg-[var(--sidebar-accent)] text-white font-semibold shadow-2xs before:absolute before:inset-y-1.5 before:start-0 before:w-1 before:rounded-e-full before:bg-[var(--accent-gold)]'
                      : 'text-[var(--sidebar-fg)]/75 font-medium hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span
                    className={
                      isActive
                        ? 'text-amber-400'
                        : 'text-[var(--sidebar-muted)] group-hover:text-white'
                    }
                  >
                    {MODULE_ICONS[item.id]}
                  </span>
                  {!sidebarCollapsed && (
                    <span className="truncate">
                      {t(item.translationKey, item.fallbackLabel)}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  return (
    <div
      data-screen-id="SH-03"
      className="flex min-h-dvh bg-background text-foreground"
    >
      {/* Desktop Obsidian Vault Sidebar — Fixed in viewport & Non-Scrollable */}
      <aside
        aria-label="Application Sidebar"
        className={`hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:shrink-0 lg:flex-col lg:justify-between lg:overflow-hidden border-e border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] text-[var(--sidebar-fg)] transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-16' : 'lg:w-64'
        }`}
      >
        <div className="space-y-3 py-3.5">
          {/* Brand Emblem & Collapse Button */}
          <div className="flex items-center justify-between px-4">
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs tracking-wider shadow-xs">
                AC
              </div>
              {!sidebarCollapsed && (
                <div>
                  <span className="block text-sm font-bold tracking-tight text-white">
                    {t('app.brand')}
                  </span>
                  <span className="block text-[11px] text-[var(--sidebar-muted)]">
                    {activePlatform === 'coophub'
                      ? 'CooPHuB Regulatory'
                      : 'Coopatrix ERP'}
                  </span>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="rounded-md p-1 text-[var(--sidebar-muted)] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Role-Scoped Workspace Badge (Strict Portal Isolation) */}
          {!sidebarCollapsed && (
            <div className="px-3.5">
              <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-[11px]">
                <span className="block text-[10px] uppercase tracking-wider text-[var(--sidebar-muted)]">
                  Assigned Workspace
                </span>
                <span className="font-semibold text-white">
                  {user.role === 'SUPER_ADMIN'
                    ? 'System Administration'
                    : user.role === 'COOPERATOR'
                      ? 'Member Self-Service'
                      : activePlatform === 'coophub'
                        ? 'CooPHuB Regulatory'
                        : 'Coopatrix Operations'}
                </span>
              </div>
            </div>
          )}

          {/* Primary Navigation Tree */}
          <nav aria-label="Primary" className="space-y-2.5">
            {renderNavGroup(
              activePlatform === 'coophub'
                ? 'Regulatory & Funding'
                : 'Cooperative Operations',
              primaryDomainItems,
            )}
            {renderNavGroup('Analytics & System', systemSharedItems)}
          </nav>
        </div>

        {/* Sidebar Footer: Authenticated Operator Card + Dedicated Logout Menu */}
        <div className="space-y-1.5 border-t border-[var(--sidebar-border)] p-2.5">
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-start transition-colors hover:bg-white/[0.08] cursor-pointer"
            >
              <div className="truncate">
                <p className="truncate text-xs font-semibold text-white">
                  {user.fullName}
                </p>
                <p className="truncate text-[11px] text-[var(--sidebar-muted)]">
                  {user.roleLabel}
                </p>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            title="Logout"
            aria-label="Logout"
            className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-rose-300/90 transition-colors hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0 text-rose-400 group-hover:text-rose-200" />
            {!sidebarCollapsed && (
              <span className="truncate">{t('nav.logout', 'Logout')}</span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-2xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-dvh w-72 flex-col justify-between overflow-hidden bg-[var(--sidebar-bg)] text-[var(--sidebar-fg)] p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  {t('app.brand')} ·{' '}
                  {activePlatform === 'coophub' ? 'CooPHuB' : 'Coopatrix'}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-md p-1 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav aria-label="Mobile Primary" className="space-y-2.5">
                {renderNavGroup(
                  activePlatform === 'coophub'
                    ? 'Regulatory & Funding'
                    : 'Cooperative Operations',
                  primaryDomainItems,
                  () => setMobileSidebarOpen(false),
                )}
                {renderNavGroup('Analytics & System', systemSharedItems, () =>
                  setMobileSidebarOpen(false),
                )}
              </nav>
            </div>

            <div className="border-t border-[var(--sidebar-border)] pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileSidebarOpen(false);
                  handleSignOut();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{t('nav.logout', 'Logout')}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Command Bar (56px height — Linear / Mercury Standard) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border/80 bg-card/90 px-4 backdrop-blur-md sm:px-6">
          {/* Zone 1 (Start): Mobile Trigger + Unified Jurisdiction & Branch Switcher Pill */}
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8 lg:hidden"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </Button>

            <button
              type="button"
              onClick={() => setJurisdictionModalOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-border bg-card-subtle/70 px-3 text-xs font-medium text-foreground transition-colors hover:border-input hover:bg-card cursor-pointer"
            >
              <Globe2 className="h-3.5 w-3.5 text-primary" />
              <span className="font-semibold">{activeCountry.name}</span>
              <span className="text-muted-foreground">/</span>
              <span className="max-w-[180px] truncate text-muted-foreground">
                {activePlatform === 'coophub'
                  ? (activeStateObj?.name ??
                    `All ${activeCountry.addressLabels.level1}s`)
                  : (activeBranchObj?.name ?? 'Head Office')}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </div>

          {/* Zone 2 (Center): Sleek Command Search Trigger */}
          <div className="hidden md:flex flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setCommandSearchOpen(true)}
              className="flex h-8 w-full items-center justify-between rounded-lg border border-border bg-card-subtle/60 px-3 text-xs text-muted-foreground transition-colors hover:border-input hover:bg-card cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span>Search cooperatives, control numbers, or jump to module...</span>
              </span>
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-tabular text-[10px] text-muted-foreground">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Zone 3 (End): Sync Dot, Compact Language Select, Notification Bell, Theme, Profile */}
          <div className="flex items-center gap-2">
            {/* Online / Offline IndexedDB Sync Indicator */}
            <button
              type="button"
              onClick={() => {
                const next = !isOnline;
                setOnlineStatus(next);
                if (next) triggerManualSync();
              }}
              title="Toggle Online / Offline IndexedDB Sync Mode"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium cursor-pointer"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isOnline ? 'bg-emerald-500' : 'bg-purple-500'
                }`}
              />
              <span className="hidden sm:inline text-muted-foreground">
                {isOnline ? 'Synced' : `Offline (${pendingQueueCount})`}
              </span>
            </button>

            {/* Compact Language & RTL Switcher (SH-14) */}
            <Select
              value={language}
              onValueChange={(val) => setLanguage(val as SupportedLanguageCode)}
            >
              <SelectTrigger
                className="h-8 w-[108px] text-xs"
                aria-label="Select Language"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableLanguages.map((l) => (
                  <SelectItem key={l.code} value={l.code}>
                    {l.nativeName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Notification Bell with Unread Count (SH-05) */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="relative h-8 px-2.5"
              onClick={() => setNotifDrawerOpen(true)}
              aria-label={`Notifications (${unreadCount} unread)`}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="font-tabular ms-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {unreadCount}
                </span>
              )}
            </Button>

            {/* Theme Toggle (Single-Click Light / Dark Switcher) */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </header>

        {/* Main Screen Container */}
        <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-7 sm:px-6">
          {routeRestrictionReason ? (
            <NoAccessState
              requiredRoleOrPermission={routeRestrictionReason}
              onSwitchPersona={() => router.push('/dashboard')}
            />
          ) : (
            children
          )}
        </main>
      </div>

      {/* Unified Jurisdiction, Cooperative Type & Branch Scope Modal */}
      <Dialog
        open={jurisdictionModalOpen}
        onOpenChange={setJurisdictionModalOpen}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Jurisdiction & Operational Scope</DialogTitle>
            <DialogDescription>
              Switch active Country, {activeCountry.addressLabels.level1}, or Cooperative Branch context.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-foreground">
                Country (34 ICA Africa Launch Countries)
              </span>
              <Select value={activeCountry.id} onValueChange={setActiveCountry}>
                <SelectTrigger aria-label="Active Country">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEED_COUNTRIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} ({c.currencyCode} {c.currencySymbol})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {activePlatform === 'coophub' ? (
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-foreground">
                  Active {activeCountry.addressLabels.level1} / Registration Unit
                </span>
                <Select
                  value={activeStateId ?? 'ALL'}
                  onValueChange={(v) =>
                    setActiveState(v === 'ALL' ? undefined : v)
                  }
                >
                  <SelectTrigger aria-label="Active Registration Unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">
                      All {activeCountry.addressLabels.level1}s (National Rollup)
                    </SelectItem>
                    {SEED_STATES_OR_REGIONS.filter(
                      (s) => s.countryId === activeCountry.id,
                    ).map((st) => (
                      <SelectItem key={st.id} value={st.id}>
                        {st.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-foreground">
                    Cooperative Functional Type
                  </span>
                  <Select
                    value={activeCooperativeType}
                    onValueChange={(v) =>
                      setActiveCooperativeType(v as CooperativeTypeCode)
                    }
                  >
                    <SelectTrigger aria-label="Active Cooperative Type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COOPERATIVE_TYPE_CATALOG.map((ct) => (
                        <SelectItem key={ct.code} value={ct.code}>
                          {ct.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-foreground">
                    Active Cooperative Branch
                  </span>
                  {activeCooperativeHierarchy === 'UNION' ||
                  user.role === 'UNION_CLUSTER_MANAGER' ? (
                    <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                      <p className="font-semibold">
                        Union Legal Tenant Isolation Active
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed">
                        Affiliated primary societies within a Secondary Union are
                        ring-fenced legal entities with separate accounts and
                        officer logins. Cross-switching into primary society
                        ledgers from a Union session is blocked by governance
                        policy.
                      </p>
                    </div>
                  ) : (
                    <Select value={activeBranchId} onValueChange={setActiveBranch}>
                      <SelectTrigger aria-label="Active Cooperative Branch">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SEED_COOPERATIVE_BRANCHES.map((br) => (
                          <SelectItem key={br.id} value={br.id}>
                            {br.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setJurisdictionModalOpen(false)}>
              Apply Jurisdiction Scope
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Command Search Dialog (⌘K) */}
      <Dialog open={commandSearchOpen} onOpenChange={setCommandSearchOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Quick Module & Record Jump</DialogTitle>
            <DialogDescription>
              Jump directly to any permitted module across CooPHuB and Coopatrix.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              type="search"
              placeholder="Type a module name (e.g. Enumeration, CooPay, SACCO)..."
              value={commandQuery}
              onChange={(e) => setCommandQuery(e.target.value)}
            />
            <div className="max-h-64 overflow-y-auto divide-y divide-border rounded-xl border border-border">
              {visibleNavItems
                .filter((i) =>
                  t(i.translationKey, i.fallbackLabel)
                    .toLowerCase()
                    .includes(commandQuery.toLowerCase()),
                )
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCommandSearchOpen(false);
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs hover:bg-card-subtle cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 font-medium text-foreground">
                      {MODULE_ICONS[item.id]}
                      {t(item.translationKey, item.fallbackLabel)}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {item.platform === 'coophub'
                        ? 'CooPHuB'
                        : item.platform === 'coopatrix'
                          ? 'Coopatrix'
                          : 'Shared'}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* SH-05 Quick Notification Drawer Modal */}
      <Dialog open={notifDrawerOpen} onOpenChange={setNotifDrawerOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <div className="flex items-center justify-between pe-6">
              <DialogTitle className="flex items-center gap-2.5">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <StatusBadge
                    label={`${unreadCount} unread`}
                    tone="warning"
                  />
                )}
              </DialogTitle>
              {unreadCount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => markAllReadMutation.mutate()}
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all as read
                </Button>
              )}
            </div>
            <DialogDescription>
              Real-time workflow alerts, TAT escalations, and SMS/Email/WhatsApp dispatch logs.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-96 overflow-y-auto divide-y divide-border rounded-xl border border-border">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 transition-colors ${
                  n.isRead ? 'bg-card' : 'bg-primary-muted/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    label={n.category.replace('_', ' ')}
                    tone={n.priorityTone}
                  />
                  <span className="font-tabular text-[11px] text-muted-foreground">
                    {formatDisplayDate(n.createdAt, 'dd MMM · HH:mm')}
                  </span>
                </div>
                <h4 className="mt-1.5 text-xs font-semibold text-foreground">
                  {n.title}
                </h4>
                <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                  {n.message}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-tabular text-[11px] text-muted-foreground">
                    Ref: {n.targetRecordRef}
                  </span>
                  <div className="flex items-center gap-2">
                    {!n.isRead && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => markReadMutation.mutate(n.id)}
                      >
                        Mark as read
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => {
                        markReadMutation.mutate(n.id);
                        setNotifDrawerOpen(false);
                        router.push(n.targetHref);
                      }}
                    >
                      Open Item
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter className="flex items-center justify-between sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setNotifDrawerOpen(false)}
            >
              Close
            </Button>
            <Button
              type="button"
              onClick={() => {
                setNotifDrawerOpen(false);
                router.push('/notifications');
              }}
            >
              Open Full Notification Centre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* My Account & Session Profile Modal */}
      <Dialog open={accountModalOpen} onOpenChange={setAccountModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>My Account & Session Profile</DialogTitle>
            <DialogDescription>
              Authenticated operator details and active jurisdiction scope.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 rounded-xl border border-border bg-card-subtle p-4 text-xs">
            <div>
              <span className="text-muted-foreground">Operator Name</span>
              <p className="mt-0.5 font-semibold text-foreground">
                {user.fullName}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Role & Jurisdiction</span>
              <p className="mt-0.5 font-semibold text-primary">
                {user.roleLabel} · {activeCountry.name}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Contact</span>
              <p className="mt-0.5 font-tabular text-foreground">
                {user.email} · {user.phone}
              </p>
            </div>
            {activePlatform === 'coopatrix' && (
              <div>
                <span className="text-muted-foreground">Active Cooperative</span>
                <p className="mt-0.5 font-medium text-foreground">
                  {activeCooperativeName}
                </p>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setAccountModalOpen(false);
                router.push('/reset-password');
              }}
            >
              Change Password
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setAccountModalOpen(false);
                handleSignOut();
              }}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
