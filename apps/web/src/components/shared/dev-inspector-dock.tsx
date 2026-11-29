'use client';

import * as React from 'react';
import {
  ChevronUp,
  Layers,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { DEMO_ROLE_PERSONAS, useAuthStore } from '@/stores/use-auth-store';
import {
  SEED_COUNTRIES,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { COOPERATIVE_TYPE_CATALOG } from '@/lib/permissions/use-permissions';
import type { CooperativeTypeCode, UserRoleCode } from '@/types';

/**
 * Floating Evaluator & Dev Inspector Dock (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 * Keeps all role persona switching, cooperative-type simulation, and spec screen inspection
 * out of the production UI so every screen looks 100% like a live enterprise product.
 */
export function DevInspectorDock() {
  const [open, setOpen] = React.useState(false);
  const { user, switchRolePersona } = useAuthStore();
  const {
    activePlatform,
    activeCountry,
    activeCooperativeType,
    setActivePlatform,
    setActiveCountry,
    setActiveCooperativeType,
  } = useContextScopeStore();

  return (
    <div className="fixed bottom-4 end-4 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/90 px-3.5 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md transition-transform hover:scale-[1.02] cursor-pointer"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>{user.roleLabel}</span>
          <span className="text-white/40">•</span>
          <span className="font-tabular text-[11px] text-amber-300">
            {activePlatform === 'coophub' ? 'CooPHuB' : 'Coopatrix'}
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-white/60" />
        </button>
      ) : (
        <div className="w-80 rounded-2xl border border-white/15 bg-slate-950/95 p-4 text-xs text-slate-100 shadow-2xl backdrop-blur-xl space-y-3.5">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-semibold tracking-tight">
                Persona & Context Inspector
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Minimize Inspector"
              className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Platform Switch */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Platform Portal
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setActivePlatform('coophub')}
                className={`rounded-md py-1 text-xs font-medium cursor-pointer ${
                  activePlatform === 'coophub'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                CooPHuB
              </button>
              <button
                type="button"
                onClick={() => setActivePlatform('coopatrix')}
                className={`rounded-md py-1 text-xs font-medium cursor-pointer ${
                  activePlatform === 'coopatrix'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Coopatrix
              </button>
            </div>
          </div>

          {/* 17 Specification Role Personas */}
          <div className="space-y-1">
            <label
              htmlFor="inspector-role-select"
              className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400"
            >
              <Shield className="h-3 w-3 text-amber-400" />
              Active Role Persona (17 Roles)
            </label>
            <Select
              value={user.role}
              onValueChange={(value) =>
                switchRolePersona(value as UserRoleCode)
              }
            >
              <SelectTrigger
                id="inspector-role-select"
                className="h-8 border-white/15 bg-slate-900 text-xs text-white"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(DEMO_ROLE_PERSONAS).map((p) => (
                  <SelectItem key={p.role} value={p.role} className="text-xs">
                    {p.roleLabel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Country Context */}
          <div className="space-y-1">
            <label
              htmlFor="inspector-country-select"
              className="text-[10px] font-semibold uppercase tracking-wider text-slate-400"
            >
              Country Jurisdiction
            </label>
            <Select
              value={activeCountry.id}
              onValueChange={(value) => setActiveCountry(value)}
            >
              <SelectTrigger
                id="inspector-country-select"
                className="h-8 border-white/15 bg-slate-900 text-xs text-white"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SEED_COUNTRIES.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="text-xs">
                    {c.name} ({c.currencySymbol})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Cooperative Type Matrix */}
          <div className="space-y-1">
            <label
              htmlFor="inspector-cooptype-select"
              className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400"
            >
              <Layers className="h-3 w-3 text-teal-400" />
              Coopatrix Cooperative Type
            </label>
            <Select
              value={activeCooperativeType}
              onValueChange={(value) =>
                setActiveCooperativeType(value as CooperativeTypeCode)
              }
            >
              <SelectTrigger
                id="inspector-cooptype-select"
                className="h-8 border-white/15 bg-slate-900 text-xs text-white"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COOPERATIVE_TYPE_CATALOG.map((ct) => (
                  <SelectItem key={ct.code} value={ct.code} className="text-xs">
                    {ct.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
}
