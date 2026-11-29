import * as React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  calculateCountdown,
  formatCurrency,
  generateSequentialIdentifier,
} from '@/lib/utils/formatters';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useUiStore } from '@/stores/use-ui-store';
import { getCooperativeTypeDefinition } from '@/lib/permissions/use-permissions';
import { saveOfflineDraft, offlineDb } from '@/lib/db/dexie';
import {
  DataTable,
  DuplicateWarningBanner,
  DynamicFieldRenderer,
  NoAccessState,
} from '@/components/shared';

describe('Phase 0 Foundation — Formatters, Identifiers & TAT Countdowns', () => {
  it('formats currencies dynamically per country symbol', () => {
    expect(formatCurrency(1450000, '₦')).toBe('₦ 1,450,000.00');
    expect(formatCurrency(85200.5, 'KSh')).toBe('KSh 85,200.50');
    expect(formatCurrency(3000, 'GH₵')).toBe('GH₵ 3,000.00');
  });

  it('generates deterministic unique control and membership numbers (Section 5.2, 5.4, 6.3)', () => {
    const certNo = generateSequentialIdentifier({
      prefix: 'CERT',
      countryCode: 'NG',
      unitOrBranchCode: 'LA',
      year: 2026,
      sequence: 142,
    });
    expect(certNo).toBe('CERT-NG-LA-2026-00142');

    const memberNo = generateSequentialIdentifier({
      prefix: 'MB',
      unitOrBranchCode: 'HO',
      genderCode: 'F',
      year: 2026,
      sequence: 19,
    });
    expect(memberNo).toBe('MB-HO-F-2026-00019');
  });

  it('calculates Turnaround Time (TAT) and Governance countdown status accurately', () => {
    const refNow = new Date('2026-11-28T00:00:00Z');
    const overdue = calculateCountdown('2026-11-20T00:00:00Z', 30, refNow);
    expect(overdue.isOverdue).toBe(true);
    expect(overdue.tone).toBe('danger');

    const dueSoon = calculateCountdown('2026-12-10T00:00:00Z', 30, refNow);
    expect(dueSoon.isDueSoon).toBe(true);
    expect(dueSoon.tone).toBe('warning');

    const onTrack = calculateCountdown('2027-02-15T00:00:00Z', 30, refNow);
    expect(onTrack.isOverdue).toBe(false);
    expect(onTrack.isDueSoon).toBe(false);
    expect(onTrack.tone).toBe('success');
  });
});

describe('Phase 0 Foundation — Zustand Stores, Multi-Country, 7-Language RTL & Dexie', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useContextScopeStore.getState().setActivePlatform('coophub');
    useContextScopeStore.getState().setActiveCountry('NG');
    useUiStore.getState().setLanguage('en');
  });

  it('switches platform context between CooPHuB and Coopatrix and updates DOM data-platform', () => {
    useContextScopeStore.getState().setActivePlatform('coopatrix');
    expect(useContextScopeStore.getState().activePlatform).toBe('coopatrix');
    expect(document.documentElement.getAttribute('data-platform')).toBe(
      'coopatrix',
    );
  });

  it('resolves country-dynamic address labels and currency symbols (SH-10)', () => {
    useContextScopeStore.getState().setActiveCountry('KE');
    const ke = useContextScopeStore.getState().activeCountry;
    expect(ke.currencySymbol).toBe('KSh');
    expect(ke.addressLabels.level1).toBe('County');
    expect(ke.addressLabels.level2).toBe('Sub-County');
  });

  it('flips document direction to RTL when Arabic (ar) is selected (SH-14)', () => {
    useUiStore.getState().setLanguage('ar');
    expect(useUiStore.getState().direction).toBe('rtl');
    expect(document.documentElement.getAttribute('dir')).toBe('rtl');
    expect(document.documentElement.getAttribute('lang')).toBe('ar');
  });

  it('maps Appendix B cooperative types to enabled Coopatrix modules', () => {
    const sacco = getCooperativeTypeDefinition('SAVINGS_AND_CREDIT');
    expect(sacco.enabledCoopatrixModules).toContain('SC');
    expect(sacco.enabledCoopatrixModules).not.toContain('IC');

    const insurance = getCooperativeTypeDefinition('INSURANCE');
    expect(insurance.enabledCoopatrixModules).toContain('IC');
  });

  it('persists offline form drafts in Dexie IndexedDB', async () => {
    await saveOfflineDraft({
      id: 'EN-04:draft-test',
      screenId: 'EN-04',
      modulePrefix: 'EN',
      title: 'Kano Farmers Cooperative Draft',
      payload: { societyName: 'Kano Farmers Cooperative', maleMembers: 40 },
    });
    const saved = await offlineDb.offlineDrafts.get('EN-04:draft-test');
    expect(saved?.title).toBe('Kano Farmers Cooperative Draft');
    expect(saved?.payload.maleMembers).toBe(40);
  });
});

describe('Phase 0 Foundation — Shared Enterprise UI Components', () => {
  it('renders DataTable with accessible sortable header buttons, dynamic EN-10 columns, and aria-sort', () => {
    type Row = { id: string; name: string; members: number; customFields: Record<string, unknown> };
    const cols: ColumnDef<Row, unknown>[] = [
      { accessorKey: 'name', header: 'Cooperative Name' },
      { accessorKey: 'members', header: 'Members' },
    ];
    const rows: Row[] = [
      { id: '1', name: 'Zaria Agro Society', members: 120, customFields: { water_source: 'Borehole' } },
      { id: '2', name: 'Abeokuta Cassava Union', members: 450, customFields: { water_source: 'River Irrigation' } },
    ];

    render(
      <DataTable
        caption="Test Register"
        columns={cols}
        data={rows}
        dynamicCustomFields={[
          {
            id: 'cf-1',
            key: 'water_source',
            label: 'Water Source',
            type: 'text',
            required: false,
            position: 1,
            countryId: 'NG',
            createdAt: '2026-11-25T00:00:00Z',
          },
        ]}
      />,
    );

    // Dynamic column from EN-10 appears automatically
    expect(screen.getByText('Water Source')).toBeInTheDocument();
    expect(screen.getByText('River Irrigation')).toBeInTheDocument();

    // Sortable header button uses <button type="button"> inside <th scope="col">
    const nameSortBtn = screen.getByRole('button', { name: /Cooperative Name/i });
    const th = nameSortBtn.closest('th');
    expect(th).not.toHaveAttribute('aria-sort');

    fireEvent.click(nameSortBtn);
    expect(th).toHaveAttribute('aria-sort', 'ascending');
  });

  it('renders DynamicFieldRenderer inputs and triggers onChange', () => {
    const changes: Record<string, unknown> = {};
    render(
      <DynamicFieldRenderer
        fields={[
          {
            id: 'f1',
            key: 'storage_capacity_tonnes',
            label: 'Storage Capacity (Tonnes)',
            type: 'number',
            required: true,
            position: 1,
            countryId: 'NG',
            createdAt: '2026-11-25T00:00:00Z',
          },
        ]}
        values={{ storage_capacity_tonnes: 250 }}
        onChange={(k, v) => {
          changes[k] = v;
        }}
      />,
    );

    const input = screen.getByLabelText(/Storage Capacity \(Tonnes\)/i);
    fireEvent.change(input, { target: { value: '500' } });
    expect(changes.storage_capacity_tonnes).toBe(500);
  });

  it('renders DuplicateWarningBanner and NoAccessState boundary', () => {
    render(
      <>
        <DuplicateWarningBanner
          candidates={[
            {
              recordId: 'r1',
              recordNumber: 'CERT-NG-LA-2026-00010',
              primaryName: 'Lagos Mainland Artisans Cooperative',
              locationLabel: 'Lagos State',
              statusLabel: 'Active',
              matchedFields: [],
            },
          ]}
        />
        <NoAccessState requiredRoleOrPermission="enumeration.database.freeze" />
      </>,
    );

    expect(
      screen.getByText(/Possible Duplicate Registration Detected/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Access Restricted for Current Role or Jurisdiction/i),
    ).toBeInTheDocument();
  });
});
