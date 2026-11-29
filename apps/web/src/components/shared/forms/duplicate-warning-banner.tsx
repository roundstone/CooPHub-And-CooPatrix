'use client';

import * as React from 'react';
import { AlertTriangle, GitCompare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { DuplicateMatchCandidate } from '@/types';

/**
 * Real-Time Duplicate Detection Warning Banner & Side-by-Side Comparison Modal
 * Spec Ref: Section 5.1 (EN-08), Section 7 & Doc 1 Section 8 ("when a new record looks like
 * an existing one, a warning shows the possible match")
 */
export function DuplicateWarningBanner({
  candidates,
  onSelectMatch,
  onConfirmDistinct,
}: {
  candidates: DuplicateMatchCandidate[];
  onSelectMatch?: (candidate: DuplicateMatchCandidate) => void;
  onConfirmDistinct?: () => void;
}) {
  const [compareOpen, setCompareOpen] = React.useState(false);

  if (!candidates.length) return null;

  return (
    <>
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-warning-fg)]" />
          <div>
            <h4 className="text-sm font-semibold text-[var(--status-warning-fg)]">
              Possible Duplicate Registration Detected ({candidates.length}{' '}
              {candidates.length === 1 ? 'match' : 'matches'})
            </h4>
            <p className="mt-0.5 text-xs text-foreground/80">
              Matches existing record{' '}
              <span className="font-tabular font-semibold">
                {candidates[0].recordNumber}
              </span>{' '}
              ({candidates[0].primaryName} — {candidates[0].locationLabel}).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCompareOpen(true)}
          >
            <GitCompare className="h-3.5 w-3.5" />
            Compare Matches
          </Button>
          {onConfirmDistinct && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onConfirmDistinct}
            >
              Confirm Distinct
            </Button>
          )}
        </div>
      </div>

      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Side-by-Side Duplicate Comparison (EN-08)</DialogTitle>
            <DialogDescription>
              Review matching parameters before proceeding to prevent multiple registrations or duplicate certificate numbers.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {candidates.map((candidate) => (
              <div
                key={candidate.recordId}
                className="rounded-lg border border-border p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-tabular text-xs font-semibold text-primary">
                      {candidate.recordNumber}
                    </span>
                    <h5 className="text-sm font-semibold">
                      {candidate.primaryName}
                    </h5>
                    <p className="text-xs text-muted-foreground">
                      {candidate.locationLabel}
                    </p>
                  </div>
                  <Badge variant="warning">{candidate.statusLabel}</Badge>
                </div>

                <Table regionLabel={`Duplicate comparison for ${candidate.primaryName}`}>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Parameter</TableHead>
                      <TableHead>Incoming Submission</TableHead>
                      <TableHead>Existing Register Record</TableHead>
                      <TableHead>Similarity</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {candidate.matchedFields.map((mf) => (
                      <TableRow key={mf.fieldLabel}>
                        <TableCell className="font-medium">
                          {mf.fieldLabel}
                        </TableCell>
                        <TableCell className="font-tabular">
                          {mf.incomingValue}
                        </TableCell>
                        <TableCell className="font-tabular">
                          {mf.existingValue}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              mf.similarityPercent >= 90 ? 'danger' : 'warning'
                            }
                            className="font-tabular"
                          >
                            {mf.similarityPercent}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {onSelectMatch && (
                  <div className="flex justify-end pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onSelectMatch(candidate);
                        setCompareOpen(false);
                      }}
                    >
                      Open Existing Record ({candidate.recordNumber})
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCompareOpen(false)}>
              Close Comparison
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
