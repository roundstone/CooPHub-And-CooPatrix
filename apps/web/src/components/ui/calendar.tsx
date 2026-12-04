'use client';

import * as React from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  setMonth,
  setYear,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils/cn';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export interface CalendarProps {
  selected?: Date;
  onSelect?: (date: Date) => void;
  fromYear?: number;
  toYear?: number;
  className?: string;
}

export function Calendar({
  selected,
  onSelect,
  fromYear = 1960,
  toYear = 2045,
  className,
}: CalendarProps) {
  const [viewDate, setViewDate] = React.useState<Date>(
    () => selected ?? new Date(),
  );

  React.useEffect(() => {
    if (selected && !Number.isNaN(selected.getTime())) {
      setViewDate(selected);
    }
  }, [selected]);

  const years = React.useMemo(() => {
    const list: number[] = [];
    for (let y = fromYear; y <= toYear; y += 1) {
      list.push(y);
    }
    return list;
  }, [fromYear, toYear]);

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  return (
    <div className={cn('w-[272px] select-none space-y-3', className)}>
      <div className="flex items-center justify-between gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Previous month"
          className="h-7 w-7 shrink-0"
          onClick={() => setViewDate((d) => subMonths(d, 1))}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>

        <div className="flex flex-1 items-center gap-1">
          <Select
            value={String(viewDate.getMonth())}
            onValueChange={(val) =>
              setViewDate((d) => setMonth(d, Number(val)))
            }
          >
            <SelectTrigger
              aria-label="Select month"
              className="h-7 flex-1 px-2 text-xs font-medium"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTH_NAMES.map((name, idx) => (
                <SelectItem key={name} value={String(idx)} className="text-xs">
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={String(viewDate.getFullYear())}
            onValueChange={(val) => setViewDate((d) => setYear(d, Number(val)))}
          >
            <SelectTrigger
              aria-label="Select year"
              className="h-7 w-[76px] px-2 font-mono text-xs font-medium"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem
                  key={year}
                  value={String(year)}
                  className="font-mono text-xs"
                >
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Next month"
          className="h-7 w-7 shrink-0"
          onClick={() => setViewDate((d) => addMonths(d, 1))}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_LABELS.map((day) => (
          <div
            key={day}
            className="py-1 text-[11px] font-semibold text-muted-foreground"
          >
            {day}
          </div>
        ))}
        {days.map((day) => {
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isSelected = Boolean(selected && isSameDay(day, selected));
          const today = isToday(day);
          return (
            <button
              key={day.toISOString()}
              type="button"
              aria-label={format(day, 'PPP')}
              aria-pressed={isSelected}
              onClick={() => onSelect?.(day)}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs tabular-nums transition-colors',
                !isCurrentMonth && 'text-muted-foreground/45',
                isCurrentMonth &&
                  !isSelected &&
                  'text-foreground hover:bg-muted',
                today &&
                  !isSelected &&
                  'border border-primary/40 font-semibold text-primary',
                isSelected &&
                  'bg-primary font-semibold text-primary-foreground hover:bg-primary/90',
              )}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>
    </div>
  );
}
