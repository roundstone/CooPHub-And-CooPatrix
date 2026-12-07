'use client';

import * as React from 'react';
import { ArrowRight, Plus, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type { LivestockLot, LivestockStage } from './sector-types';

interface LivestockAmcuPanelProps {
  lots: LivestockLot[];
  currencySymbol: string;
  onAddLot: (lot: LivestockLot) => void;
  onAdvanceStage: (id: string, nextStage: LivestockStage) => void;
  onPrintAmcu: (lot: LivestockLot) => void;
}

const NEXT_STAGE_MAP: Partial<
  Record<LivestockStage, { next: LivestockStage; label: string }>
> = {
  'Ear-Tagged': {
    next: 'Vet Permit & Truck Sealed',
    label: 'Verify Ownership & Seal Truck',
  },
  'Vet Permit & Truck Sealed': {
    next: '21-Day Quarantine Cleared',
    label: 'Clear 21-Day Quarantine',
  },
  '21-Day Quarantine Cleared': {
    next: 'Slaughter Sheet & LPF Issued',
    label: 'Issue Slaughter Sheet & LPF',
  },
  'Slaughter Sheet & LPF Issued': {
    next: 'Tri-Party Proceeds Settled',
    label: 'Settle Proceeds (MC → AMCU → Coop → Owner)',
  },
};

export function LivestockAmcuPanel({
  lots,
  currencySymbol,
  onAddLot,
  onAdvanceStage,
  onPrintAmcu,
}: LivestockAmcuPanelProps) {
  const [ownerName, setOwnerName] = React.useState('Mallam Sani Abdullahi');
  const [species, setSpecies] = React.useState('');
  const [colorAndSex, setColorAndSex] = React.useState('Brown / Male');
  const [estimatedProceeds, setEstimatedProceeds] = React.useState('850000');

  const handleRegisterAnimal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!species.trim()) {
      toast.error('Enter livestock species or breed.');
      return;
    }
    const seq = lots.length + 1;
    const created: LivestockLot = {
      id: `LVS-${Date.now()}`,
      earTag: `KD-AMCU-2026-88${seq}`,
      species: species.trim(),
      colorAndSex: colorAndSex.trim() || 'Mixed',
      ownerName: ownerName.trim() || 'Cooperative Member',
      vetPermitNo: `VET-KD-009${seq}`,
      truckSealNo: `SEAL-KD-441${seq}`,
      quarantineStatus: 'Ear-Tagged',
      estimatedProceedsNaira: Math.max(50000, Number(estimatedProceeds) || 50000),
    };
    onAddLot(created);
    setSpecies('');
    toast.success(`Registered & ear-tagged ${created.earTag}.`);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleRegisterAnimal}
        className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3 lg:col-span-4"
      >
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-foreground">
            Register Animal &amp; Ear-Tag
          </h2>
        </div>
        <div className="space-y-2.5 text-xs">
          <div>
            <Label htmlFor="lvs-owner" className="text-[11px] font-semibold">
              Owner Name *
            </Label>
            <Input
              id="lvs-owner"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="mt-1 h-8 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="lvs-species" className="text-[11px] font-semibold">
              Species / Breed *
            </Label>
            <Input
              id="lvs-species"
              placeholder="e.g., Red Bororo Cattle (Steer)"
              value={species}
              onChange={(e) => setSpecies(e.target.value)}
              className="mt-1 h-8 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="lvs-color" className="text-[11px] font-semibold">
              Colour &amp; Sex
            </Label>
            <Input
              id="lvs-color"
              value={colorAndSex}
              onChange={(e) => setColorAndSex(e.target.value)}
              className="mt-1 h-8 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="lvs-val" className="text-[11px] font-semibold">
              Estimated Proceeds ({currencySymbol})
            </Label>
            <Input
              id="lvs-val"
              type="number"
              value={estimatedProceeds}
              onChange={(e) => setEstimatedProceeds(e.target.value)}
              className="mt-1 h-8 font-mono text-xs"
            />
          </div>
        </div>
        <Button type="submit" size="sm" className="w-full">
          Register &amp; Issue Ear-Tag
        </Button>
      </form>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4 lg:col-span-8">
        <h2 className="text-sm font-bold text-foreground">
          Livestock Traceability, 21-Day Quarantine, AMCU &amp; Tri-Party LPF Settlement
        </h2>
        <div className="space-y-3">
          {lots.map((lot) => {
            const transition = NEXT_STAGE_MAP[lot.quarantineStatus];
            return (
              <div
                key={lot.id}
                className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-primary">
                      {lot.earTag}
                    </span>
                    <span className="font-bold text-foreground">
                      {lot.species} ({lot.colorAndSex})
                    </span>
                    <StatusBadge
                      label={lot.quarantineStatus}
                      tone={
                        lot.quarantineStatus === 'Tri-Party Proceeds Settled'
                          ? 'success'
                          : 'info'
                      }
                    />
                  </div>
                  <p className="text-muted-foreground">
                    Owner: {lot.ownerName} · Vet Permit: {lot.vetPermitNo} ·
                    Seal: {lot.truckSealNo} · Est. Proceeds:{' '}
                    {formatCurrency(lot.estimatedProceedsNaira, currencySymbol)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {transition && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        onAdvanceStage(lot.id, transition.next);
                        toast.success(
                          `${lot.earTag} moved to "${transition.next}".`,
                        );
                      }}
                    >
                      {transition.label}
                      <ArrowRight className="ms-1 h-3 w-3" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onPrintAmcu(lot)}
                  >
                    <Printer className="me-1.5 h-3.5 w-3.5" />
                    Print AMCU Sheet / LPF
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
