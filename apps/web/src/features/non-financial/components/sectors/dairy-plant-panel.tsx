'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/shared';
import type { DairyBatch } from './sector-types';

interface DairyPlantPanelProps {
  batches: DairyBatch[];
  onImportLoggerFile: (fileName: string) => void;
  onProcessUht: (id: string) => void;
}

export function DairyPlantPanel({
  batches,
  onImportLoggerFile,
  onProcessUht,
}: DairyPlantPanelProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-foreground">
          Raw Milk Quality Testing, Data-Logger Upload &amp; UHT By-Products
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Label
            htmlFor="dairy-logger-upload"
            className="text-xs font-semibold text-muted-foreground"
          >
            Data-Logger CSV:
          </Label>
          <Input
            id="dairy-logger-upload"
            type="file"
            accept=".csv,.txt"
            className="h-8 w-52 text-xs"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              onImportLoggerFile(file.name);
              toast.success(
                `Imported milk data-logger file "${file.name}" (420L accepted).`,
              );
            }}
          />
        </div>
      </div>
      <div className="space-y-3">
        {batches.map((batch) => (
          <div
            key={batch.id}
            className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground">
                  {batch.collectionCentre}
                </span>
                <StatusBadge
                  label={batch.status}
                  tone={batch.status === 'UHT Processed' ? 'success' : 'info'}
                />
              </div>
              <p className="text-muted-foreground">
                {batch.litresAccepted}L Accepted · Butterfat:{' '}
                {batch.butterfatPct}% · {batch.byProductOutput}
              </p>
            </div>
            {batch.status === 'Chilled & Logged' && (
              <Button
                type="button"
                size="sm"
                onClick={() => onProcessUht(batch.id)}
              >
                Run UHT Pasteurisation
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
