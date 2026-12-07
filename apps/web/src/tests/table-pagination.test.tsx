import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  DEFAULT_TABLE_PAGE_SIZE,
  TablePagination,
  usePagination,
} from '@/components/shared/pagination';

function DemoPaginatedTable({ totalCount }: { totalCount: number }) {
  const items = React.useMemo(
    () => Array.from({ length: totalCount }, (_, i) => `Row ${i + 1}`),
    [totalCount],
  );
  const pagination = usePagination(items, DEFAULT_TABLE_PAGE_SIZE);

  return (
    <div>
      <ul>
        {pagination.paginatedItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <TablePagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        startIndex={pagination.startIndex}
        endIndex={pagination.endIndex}
        onPageChange={pagination.setPage}
        itemLabel="items"
      />
    </div>
  );
}

describe('Global TablePagination & usePagination (20 per page)', () => {
  it('defaults to 20 items per page and navigates pages cleanly', () => {
    expect(DEFAULT_TABLE_PAGE_SIZE).toBe(20);
    render(<DemoPaginatedTable totalCount={55} />);

    expect(screen.getByText('Row 1')).toBeInTheDocument();
    expect(screen.getByText('Row 20')).toBeInTheDocument();
    expect(screen.queryByText('Row 21')).not.toBeInTheDocument();
    expect(screen.getByText(/Showing/i)).toHaveTextContent('Showing 1–20 of 55 items');

    fireEvent.click(screen.getByRole('button', { name: /Next page/i }));
    expect(screen.getByText('Row 21')).toBeInTheDocument();
    expect(screen.getByText('Row 40')).toBeInTheDocument();
    expect(screen.queryByText('Row 1')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '3' }));
    expect(screen.getByText('Row 41')).toBeInTheDocument();
    expect(screen.getByText('Row 55')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next page/i })).toBeDisabled();
  });

  it('hides pagination controls when all items fit on a single page (<= 20)', () => {
    render(<DemoPaginatedTable totalCount={12} />);
    expect(screen.getByText('Row 12')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /Table pagination/i })).not.toBeInTheDocument();
  });
});
