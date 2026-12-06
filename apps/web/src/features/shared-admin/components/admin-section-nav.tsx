'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePermissions } from '@/lib/permissions/use-permissions';
import type { PermissionKey } from '@/types';

const ADMIN_NAV_LINKS: Array<{
  href: string;
  label: string;
  exact: boolean;
  permission?: PermissionKey;
}> = [
  {
    href: '/admin/users',
    label: 'Users & Maker-Checker',
    exact: false,
  },
  {
    href: '/admin/users/new',
    label: 'Provision User',
    exact: true,
  },
  {
    href: '/admin/roles',
    label: 'Roles & Privilege Matrix',
    exact: false,
  },
  {
    href: '/admin/audit-trail',
    label: 'Immutable Audit Trail',
    exact: false,
  },
  {
    href: '/admin/countries',
    label: 'Countries & Units',
    exact: false,
  },
  {
    href: '/admin/geographies',
    label: 'Regions, LGAs & Wards',
    exact: false,
  },
  {
    href: '/admin/banks',
    label: 'Banks Directory',
    exact: false,
  },
  {
    href: '/admin/configurable-values',
    label: 'Configurable Thresholds',
    exact: false,
  },
  {
    href: '/coophub/enumeration/field-builder',
    label: 'Questionnaire Field Builder',
    exact: false,
    permission: 'enumeration.field_builder.manage',
  },
];

/**
 * Semantic Administration Section Navigation (SH-06..SH-14)
 * Uses `<nav>` + `<Link aria-current="page">` with a pseudo-element border underline
 * (never `role="tablist"` for page navigation, per modern-web-guidance `tabs`).
 */
export function AdminSectionNav() {
  const pathname = usePathname();
  const { hasPermission } = usePermissions();

  const visibleLinks = ADMIN_NAV_LINKS.filter(
    (item) => !item.permission || hasPermission(item.permission),
  );

  return (
    <nav
      aria-label="Administration sections"
      className="mb-6 border-b border-border overflow-x-auto"
    >
      <ul className="flex items-center gap-6 min-w-max">
        {visibleLinks.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href ||
              (item.href === '/admin/users' &&
                pathname?.startsWith('/admin/users') &&
                pathname !== '/admin/users/new');

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center py-3 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'text-primary after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
