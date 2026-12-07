'use client';

import * as React from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  EmptyState,
  ErrorRetryState,
  LoadingSkeletonState,
  NoResultsState,
} from '@/components/shared/feedback/state-boundaries';
import type { DynamicQuestionnaireField } from '@/types';

export type ExportFormat = 'PDF' | 'EXCEL' | 'WORD' | 'CSV';

export interface DataTableProps<TData extends Record<string, unknown>> {
  caption: string;
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  /** Dynamic fields added by Super Admin via EN-10 automatically become table columns */
  dynamicCustomFields?: DynamicQuestionnaireField[];
  searchPlaceholder?: string;
  isLoading?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  filterToolbarSlot?: React.ReactNode;
  onExport?: (format: ExportFormat) => void;
  pageSize?: number;
}

/**
 * Universal Enterprise DataTable (TanStack Table v8)
 * Complies with:
 * - Doc 1, Section 8: search, filter, sort, pages, dynamic added fields (EN-10), 5 states, export
 * - modern-web-guidance (responsive-table & sortable-table):
 *   - `<button type="button">` inside sortable `<th scope="col">`
 *   - `aria-sort="ascending" | "descending"` set ONLY on the sorted `<th>`
 *   - visually hidden `role="status"` element announcing sort state
 */
export function DataTable<TData extends Record<string, unknown>>({
  caption,
  columns,
  data,
  dynamicCustomFields = [],
  searchPlaceholder = 'Search records...',
  isLoading = false,
  errorMessage,
  onRetry,
  emptyTitle = 'No records available yet',
  emptyDescription = 'Records added or imported into this register will appear here.',
  emptyActionLabel,
  onEmptyAction,
  filterToolbarSlot,
  onExport,
  pageSize = 20,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [sortStatusAnnouncement, setSortStatusAnnouncement] = React.useState('');
  const captionId = React.useId();

  // Merge static columns with dynamic custom fields added in EN-10
  const mergedColumns = React.useMemo<ColumnDef<TData, unknown>[]>(() => {
    if (!dynamicCustomFields.length) return columns;
    const dynamicCols: ColumnDef<TData, unknown>[] = dynamicCustomFields.map(
      (field) => ({
        id: `custom_${field.key}`,
        accessorFn: (row) => {
          const customBag = row.customFields as Record<string, unknown> | undefined;
          return customBag?.[field.key] ?? row[field.key] ?? '—';
        },
        header: field.label,
        cell: ({ getValue }) => {
          const v = getValue();
          return (
            <span className={field.type === 'number' ? 'font-tabular' : undefined}>
              {v !== undefined && v !== null && v !== '' ? String(v) : '—'}
            </span>
          );
        },
      }),
    );
    return [...columns, ...dynamicCols];
  }, [columns, dynamicCustomFields]);

  const table = useReactTable({
    data,
    columns: mergedColumns,
    state: {
      sorting,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize,
      },
    },
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      setSorting(next);
      if (next.length > 0) {
        const dir = next[0].desc ? 'descending' : 'ascending';
        setSortStatusAnnouncement(
          `Sorted by ${next[0].id}, ${dir}, ${data.length} rows`,
        );
      } else {
        setSortStatusAnnouncement('');
      }
    },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleExport = (format: ExportFormat) => {
    if (onExport) {
      onExport(format);
      return;
    }
    toast.success(`Exporting ${caption} as ${format}`, {
      description: `${table.getFilteredRowModel().rows.length} records queued for ${format} download.`,
    });
  };

  if (isLoading) {
    return <LoadingSkeletonState showKpiCards={false} rows={6} />;
  }

  if (errorMessage) {
    return <ErrorRetryState message={errorMessage} onRetry={onRetry} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  const filteredRows = table.getFilteredRowModel().rows;
  const paginatedRows = table.getRowModel().rows;

  return (
    <Card className="overflow-hidden">
      {/* Visually hidden status element for screen reader sort announcements (sortable-table guide) */}
      <div
        role="status"
        className="sr-only"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          clipPath: 'inset(50%)',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
        }}
      >
        {sortStatusAnnouncement}
      </div>

      {/* Top Search, Custom Filters & Multi-Format Export Toolbar */}
      <div className="flex flex-col gap-3 border-b border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={searchPlaceholder}
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="ps-9"
              aria-label={searchPlaceholder}
            />
          </div>
          {filterToolbarSlot}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['PDF', 'EXCEL', 'CSV'] as ExportFormat[]).map((fmt) => (
            <Button
              key={fmt}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleExport(fmt)}
              title={`Export table as ${fmt}`}
            >
              {fmt === 'EXCEL' || fmt === 'CSV' ? (
                <FileSpreadsheet className="h-3.5 w-3.5 text-primary" />
              ) : (
                <FileText className="h-3.5 w-3.5 text-primary" />
              )}
              <span>{fmt}</span>
            </Button>
          ))}
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="p-6">
          <NoResultsState
            searchQuery={globalFilter}
            onResetFilters={() => setGlobalFilter('')}
          />
        </div>
      ) : (
        <>
          <Table regionLabelledBy={captionId}>
            <TableCaption id={captionId} className="sr-only">
              {caption}
            </TableCaption>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const sortDir = header.column.getIsSorted();
                    const ariaSort =
                      sortDir === 'asc'
                        ? 'ascending'
                        : sortDir === 'desc'
                          ? 'descending'
                          : undefined;

                    return (
                      <TableHead
                        key={header.id}
                        scope="col"
                        aria-sort={ariaSort}
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="flex h-10 min-h-[24px] w-full items-center justify-between gap-1.5 px-3.5 text-start text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring cursor-pointer"
                          >
                            <span>
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                            </span>
                            {sortDir === 'asc' ? (
                              <ArrowUp
                                className="h-3.5 w-3.5 text-primary"
                                aria-hidden="true"
                              />
                            ) : sortDir === 'desc' ? (
                              <ArrowDown
                                className="h-3.5 w-3.5 text-primary"
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowUpDown
                                className="h-3.5 w-3.5 opacity-40"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        ) : (
                          flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {paginatedRows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-card-subtle/50 px-4 py-3 text-xs text-muted-foreground sm:flex-row">
            <div className="font-tabular">
              Showing{' '}
              <strong className="text-foreground">
                {table.getState().pagination.pageIndex *
                  table.getState().pagination.pageSize +
                  1}
              </strong>{' '}
              to{' '}
              <strong className="text-foreground">
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) *
                    table.getState().pagination.pageSize,
                  filteredRows.length,
                )}
              </strong>{' '}
              of <strong className="text-foreground">{filteredRows.length}</strong>{' '}
              records
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <span className="font-tabular text-xs font-medium text-foreground">
                Page {table.getState().pagination.pageIndex + 1} of{' '}
                {Math.max(1, table.getPageCount())}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
