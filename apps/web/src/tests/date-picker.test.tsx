import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DatePicker } from '@/components/ui/date-picker';

describe('shadcn DatePicker', () => {
  it('renders formatted date and updates ISO string when a day is selected', () => {
    function Wrapper() {
      const [date, setDate] = React.useState('2024-07-01');
      return (
        <div>
          <DatePicker
            aria-label="Tenure Start"
            value={date}
            onChange={setDate}
            clearable
          />
          <span data-testid="iso-value">{date}</span>
        </div>
      );
    }

    render(<Wrapper />);
    const trigger = screen.getByRole('button', { name: /Tenure Start/i });
    expect(trigger).toHaveTextContent('01 Jul 2024');

    fireEvent.click(trigger);
    const day18 = screen.getByRole('button', { name: /July 18th, 2024/i });
    fireEvent.click(day18);

    expect(screen.getByTestId('iso-value')).toHaveTextContent('2024-07-18');
    expect(trigger).toHaveTextContent('18 Jul 2024');

    const clearBtn = screen.getByRole('button', { name: /Clear date/i });
    fireEvent.click(clearBtn);
    expect(screen.getByTestId('iso-value')).toHaveTextContent('');
  });
});
