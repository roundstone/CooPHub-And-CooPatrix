'use client';

import * as React from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils/cn';

export interface DatePickerProps {
  id?: string;
  value?: string;
  onChange?: (isoDate: string) => void;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
}

function parseIsoDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : undefined;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'Select date',
  disabled = false,
  clearable = false,
  className,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const selectedDate = React.useMemo(() => parseIsoDate(value), [value]);

  const handleSelect = (day: Date) => {
    const iso = format(day, 'yyyy-MM-dd');
    onChange?.(iso);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative flex items-center">
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-invalid={ariaInvalid}
            className={cn(
              'h-10 w-full justify-start rounded-lg border-input bg-card px-3 font-mono text-xs font-normal tabular-nums shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:bg-card/80',
              !selectedDate && 'font-sans text-muted-foreground',
              clearable && selectedDate && 'pe-8',
              ariaInvalid && 'border-destructive ring-destructive/20',
              className,
            )}
          >
            <CalendarIcon className="me-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">
              {selectedDate ? format(selectedDate, 'dd MMM yyyy') : placeholder}
            </span>
          </Button>
        </PopoverTrigger>

        {clearable && selectedDate && !disabled && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={(e) => {
              e.stopPropagation();
              onChange?.('');
            }}
            className="absolute end-2 inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <PopoverContent align="start" className="p-3">
        <Calendar selected={selectedDate} onSelect={handleSelect} />
      </PopoverContent>
    </Popover>
  );
}
