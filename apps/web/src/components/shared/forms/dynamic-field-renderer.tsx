'use client';

import * as React from 'react';
import { FileText, UploadCloud } from 'lucide-react';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { DynamicQuestionnaireField } from '@/types';

/**
 * Dynamic Questionnaire Field Renderer (EN-10 -> EN-04)
 * Renders custom fields added by the Super Admin per Country/State without code changes.
 */
export function DynamicFieldRenderer({
  fields,
  values,
  errors,
  onChange,
  disabled = false,
}: {
  fields: DynamicQuestionnaireField[];
  values: Record<string, unknown>;
  errors?: Record<string, string>;
  onChange: (key: string, value: unknown) => void;
  disabled?: boolean;
}) {
  const sorted = [...fields].sort((a, b) => a.position - b.position);

  if (!sorted.length) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {sorted.map((field) => {
        const val = values[field.key];
        const errorMsg = errors?.[field.key];
        const inputId = `dynamic-field-${field.key}`;

        return (
          <div key={field.id} className="space-y-1.5">
            <Label htmlFor={inputId} required={field.required}>
              {field.label}
            </Label>

            {field.type === 'text' && (
              <Input
                id={inputId}
                type="text"
                disabled={disabled}
                placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}`}
                value={typeof val === 'string' ? val : ''}
                aria-invalid={Boolean(errorMsg)}
                onChange={(e) => onChange(field.key, e.target.value)}
              />
            )}

            {field.type === 'number' && (
              <Input
                id={inputId}
                type="number"
                disabled={disabled}
                className="font-tabular"
                placeholder={field.placeholder ?? '0'}
                value={typeof val === 'number' || typeof val === 'string' ? val : ''}
                aria-invalid={Boolean(errorMsg)}
                onChange={(e) =>
                  onChange(
                    field.key,
                    e.target.value === '' ? '' : Number(e.target.value),
                  )
                }
              />
            )}

            {field.type === 'date' && (
              <DatePicker
                id={inputId}
                disabled={disabled}
                placeholder={field.placeholder ?? 'Select date'}
                value={typeof val === 'string' ? val : ''}
                aria-invalid={Boolean(errorMsg)}
                onChange={(iso) => onChange(field.key, iso)}
              />
            )}

            {field.type === 'select' && (
              <Select
                disabled={disabled}
                value={typeof val === 'string' ? val : ''}
                onValueChange={(v) => onChange(field.key, v)}
              >
                <SelectTrigger id={inputId} aria-invalid={Boolean(errorMsg)}>
                  <SelectValue
                    placeholder={field.placeholder ?? `Select ${field.label}`}
                  />
                </SelectTrigger>
                <SelectContent>
                  {(field.options ?? []).map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {field.type === 'file' && (
              <Input
                id={inputId}
                type="file"
                disabled={disabled}
                aria-invalid={Boolean(errorMsg)}
                onChange={(e) =>
                  onChange(field.key, e.target.files?.[0]?.name ?? '')
                }
              />
            )}

            {field.helpText && !errorMsg && (
              <p className="text-xs text-muted-foreground">{field.helpText}</p>
            )}
            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errorMsg}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Standard Document Upload Dropzone displaying accepted types, size limit, and preview link
 * Spec Ref: Doc 1, Section 8 ("upload with accepted types and size shown; scanned documents can be opened")
 */
export function FileDropzone({
  label,
  acceptedFormats = 'PDF, Excel (.xlsx), Word (.docx), or Image (PNG/JPG)',
  maxSizeMb = 10,
  currentFileName,
  onFileSelect,
  required = false,
  errorMessage,
}: {
  label: string;
  acceptedFormats?: string;
  maxSizeMb?: number;
  currentFileName?: string;
  onFileSelect: (fileName: string) => void;
  required?: boolean;
  errorMessage?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-1.5">
      <Label required={required}>{label}</Label>
      <div
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card-subtle/50 p-5 text-center transition-colors hover:border-primary/60 hover:bg-primary-muted/20"
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(file.name);
          }}
        />
        <UploadCloud className="mb-2 h-6 w-6 text-primary" />
        <p className="text-xs font-medium text-foreground">
          Click to upload or drag and drop document
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Accepted: {acceptedFormats} • Max size: {maxSizeMb} MB
        </p>

        {currentFileName && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-primary">
            <FileText className="h-3.5 w-3.5" />
            <span>{currentFileName}</span>
          </div>
        )}
      </div>
      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
