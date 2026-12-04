import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Disable thousand-separator comma formatting when type="number" (e.g. years). */
  disableGrouping?: boolean;
}

const INPUT_BASE_CLASS =
  'flex h-10 w-full rounded-lg border border-input bg-card px-3.5 py-2 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-all file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/75 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20';

function sanitizeRawNumber(raw: string): string {
  const cleaned = raw.replace(/,/g, '').replace(/\s+/g, '');
  let result = '';
  let hasDot = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (ch === '-' && i === 0) {
      result += ch;
    } else if (ch >= '0' && ch <= '9') {
      result += ch;
    } else if (ch === '.' && !hasDot) {
      hasDot = true;
      result += ch;
    }
  }

  return result;
}

function formatNumberWithDelimiters(raw: string): string {
  if (!raw || raw === '-') return raw;
  const isNegative = raw.startsWith('-');
  const unsigned = isNegative ? raw.slice(1) : raw;
  const dotIdx = unsigned.indexOf('.');
  const intPart = dotIdx === -1 ? unsigned : unsigned.slice(0, dotIdx);
  const decPart = dotIdx === -1 ? null : unsigned.slice(dotIdx + 1);
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return `${isNegative ? '-' : ''}${formattedInt}${decPart !== null ? `.${decPart}` : ''}`;
}

function toRawString(
  val: string | number | readonly string[] | undefined,
): string {
  if (val === undefined || val === null) return '';
  return sanitizeRawNumber(String(val));
}

function countRawCharsBefore(text: string, caretPos: number): number {
  let count = 0;
  for (let i = 0; i < Math.min(caretPos, text.length); i += 1) {
    const ch = text[i];
    if ((ch >= '0' && ch <= '9') || ch === '.' || ch === '-') {
      count += 1;
    }
  }
  return count;
}

function findCaretForRawCount(formatted: string, rawCount: number): number {
  if (rawCount <= 0) return 0;
  let count = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    const ch = formatted[i];
    if ((ch >= '0' && ch <= '9') || ch === '.' || ch === '-') {
      count += 1;
      if (count >= rawCount) {
        return i + 1;
      }
    }
  }
  return formatted.length;
}

const FormattedNumberInput = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      value,
      defaultValue,
      onChange,
      inputMode,
      disableGrouping: _disableGrouping,
      type: _type,
      ...props
    },
    forwardedRef,
  ) => {
    const isControlled = value !== undefined;
    const internalRef = React.useRef<HTMLInputElement | null>(null);
    const pendingCaretRef = React.useRef<number | null>(null);

    const [displayValue, setDisplayValue] = React.useState<string>(() => {
      const initial = isControlled ? toRawString(value) : toRawString(defaultValue);
      return formatNumberWithDelimiters(initial);
    });

    React.useEffect(() => {
      if (!isControlled) return;
      const externalRaw = toRawString(value);
      const currentRaw = sanitizeRawNumber(displayValue);

      if (externalRaw === '') {
        if (displayValue !== '') setDisplayValue('');
        return;
      }

      if (
        currentRaw !== externalRaw &&
        !(
          currentRaw.includes('.') &&
          Number(currentRaw) === Number(externalRaw)
        )
      ) {
        setDisplayValue(formatNumberWithDelimiters(externalRaw));
      }
    }, [isControlled, value, displayValue]);

    React.useLayoutEffect(() => {
      const el = internalRef.current;
      if (
        pendingCaretRef.current !== null &&
        el &&
        typeof document !== 'undefined' &&
        document.activeElement === el
      ) {
        const pos = pendingCaretRef.current;
        pendingCaretRef.current = null;
        try {
          el.setSelectionRange(pos, pos);
        } catch {
          // Ignore selection errors on unsupported elements
        }
      } else {
        pendingCaretRef.current = null;
      }
    }, [displayValue]);

    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        internalRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawInput = e.target.value;
      const caretBefore = e.target.selectionStart ?? rawInput.length;
      const rawCharsBefore = countRawCharsBefore(rawInput, caretBefore);

      const raw = sanitizeRawNumber(rawInput);
      const formatted = formatNumberWithDelimiters(raw);

      pendingCaretRef.current = findCaretForRawCount(formatted, rawCharsBefore);
      setDisplayValue(formatted);

      if (onChange) {
        const rawTarget = new Proxy(e.target, {
          get(target, prop) {
            if (prop === 'value') return raw;
            const val = Reflect.get(target, prop, target);
            return typeof val === 'function' ? val.bind(target) : val;
          },
        });
        const syntheticEvent = Object.create(e, {
          target: { value: rawTarget, enumerable: true },
          currentTarget: { value: rawTarget, enumerable: true },
        }) as React.ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }
    };

    return (
      <input
        type="text"
        inputMode={inputMode ?? 'decimal'}
        className={cn(INPUT_BASE_CLASS, className)}
        ref={setRefs}
        value={displayValue}
        onChange={handleChange}
        {...props}
      />
    );
  },
);
FormattedNumberInput.displayName = 'FormattedNumberInput';

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, disableGrouping, ...props }, ref) => {
    if (type === 'number' && !disableGrouping) {
      return (
        <FormattedNumberInput
          ref={ref}
          type={type}
          className={className}
          {...props}
        />
      );
    }

    return (
      <input
        type={type}
        className={cn(INPUT_BASE_CLASS, className)}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export { Input, formatNumberWithDelimiters, sanitizeRawNumber };
