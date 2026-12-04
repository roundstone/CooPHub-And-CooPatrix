import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Input } from '@/components/ui/input';

describe('Formatted Number Input (thousand delimiters)', () => {
  it('formats initial numeric values with commas (e.g. 10,000 and 100,000)', () => {
    render(
      <div>
        <Input aria-label="Amount A" type="number" value={10000} onChange={() => {}} />
        <Input aria-label="Amount B" type="number" value={100000} onChange={() => {}} />
      </div>,
    );

    expect((screen.getByLabelText('Amount A') as HTMLInputElement).value).toBe('10,000');
    expect((screen.getByLabelText('Amount B') as HTMLInputElement).value).toBe('100,000');
  });

  it('displays comma delimiters while passing raw numeric string to onChange', () => {
    const onRawChange = vi.fn();

    function ControlledWrapper() {
      const [val, setVal] = React.useState<number>(1000);
      return (
        <Input
          aria-label="Loan Principal"
          type="number"
          value={val}
          onChange={(e) => {
            onRawChange(e.target.value);
            setVal(e.target.value === '' ? 0 : Number(e.target.value));
          }}
        />
      );
    }

    render(<ControlledWrapper />);
    const input = screen.getByLabelText('Loan Principal') as HTMLInputElement;
    expect(input.value).toBe('1,000');

    fireEvent.change(input, { target: { value: '250000' } });
    expect(onRawChange).toHaveBeenCalledWith('250000');
    expect(input.value).toBe('250,000');

    fireEvent.change(input, { target: { value: '250,000.5' } });
    expect(onRawChange).toHaveBeenCalledWith('250000.5');
    expect(input.value).toBe('250,000.5');
  });

  it('preserves trailing decimal point while typing', () => {
    function DecimalWrapper() {
      const [val, setVal] = React.useState<number>(10000);
      return (
        <Input
          aria-label="Decimal Amount"
          type="number"
          value={val}
          onChange={(e) => setVal(Number(e.target.value))}
        />
      );
    }

    render(<DecimalWrapper />);
    const input = screen.getByLabelText('Decimal Amount') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '10,000.' } });
    expect(input.value).toBe('10,000.');
  });

  it('skips delimiter formatting when disableGrouping is true (e.g. years)', () => {
    render(
      <Input
        aria-label="Founded Year"
        type="number"
        disableGrouping
        defaultValue={2024}
      />,
    );
    const input = screen.getByLabelText('Founded Year') as HTMLInputElement;
    expect(input.value).toBe('2024');
  });
});
