'use client';

/**
 * Screen ID: EN-10 | Dynamic Questionnaire Field Builder
 * Super Admin / State Admin studio to:
 * - Select Country/State scope and customize introductory Background, Objectives, and Platform URL
 * - Add, edit, reorder (Move Up / Down), toggle Required/Optional, and remove custom fields
 *   (text, number, date, select, file)
 * - Preview the live Online Form & Printable PDF Layout
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Eye,
  Plus,
  Send,
  Sliders,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { toast } from 'sonner';

export type DynamicFieldInputType = 'text' | 'number' | 'date' | 'select' | 'file';

export interface QuestionnaireCustomField {
  id: string;
  label: string;
  section: 'General Information' | 'Finance & Banking' | 'Trustees & Governance';
  fieldType: DynamicFieldInputType;
  required: boolean;
  placeholder: string;
  selectOptions?: string[];
}

const INITIAL_CUSTOM_FIELDS: QuestionnaireCustomField[] = [
  {
    id: 'cf-1',
    label: 'Primary Agro-Value Chain / Commodity Focus',
    section: 'General Information',
    fieldType: 'select',
    required: true,
    placeholder: 'Select primary commodity',
    selectOptions: ['Maize & Grains', 'Dairy & Livestock', 'Shea & Groundnut', 'Thrift & Credit'],
  },
  {
    id: 'cf-2',
    label: 'Date of Last Audited Annual General Meeting (AGM)',
    section: 'Trustees & Governance',
    fieldType: 'date',
    required: true,
    placeholder: 'YYYY-MM-DD',
  },
  {
    id: 'cf-3',
    label: 'Youth Members Aged 18–35 (Count)',
    section: 'General Information',
    fieldType: 'number',
    required: false,
    placeholder: 'e.g. 45',
  },
  {
    id: 'cf-4',
    label: 'Signed Cooperative Bye-Laws Scan (PDF/Image)',
    section: 'Finance & Banking',
    fieldType: 'file',
    required: true,
    placeholder: 'Upload signed bye-laws',
  },
];

export function EnumerationFieldBuilderScreen() {
  const { activeCountry } = useContextScopeStore();

  const [introBackground, setIntroBackground] = React.useState(
    activeCountry.introQuestionnaireText.backgroundAndRationale,
  );
  const [introObjectives, setIntroObjectives] = React.useState(
    activeCountry.introQuestionnaireText.projectObjectives,
  );
  const [platformUrl, setPlatformUrl] = React.useState(
    activeCountry.introQuestionnaireText.platformUrl,
  );

  const [fields, setFields] = React.useState<QuestionnaireCustomField[]>(
    INITIAL_CUSTOM_FIELDS,
  );

  const [newLabel, setNewLabel] = React.useState('');
  const [newSection, setNewSection] =
    React.useState<QuestionnaireCustomField['section']>('General Information');
  const [newType, setNewType] = React.useState<DynamicFieldInputType>('text');
  const [newRequired, setNewRequired] = React.useState(true);
  const [newOptionsText, setNewOptionsText] = React.useState('');

  React.useEffect(() => {
    setIntroBackground(
      activeCountry.introQuestionnaireText.backgroundAndRationale,
    );
    setIntroObjectives(activeCountry.introQuestionnaireText.projectObjectives);
    setPlatformUrl(activeCountry.introQuestionnaireText.platformUrl);
  }, [activeCountry]);

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) {
      toast.error('Enter a field label before adding.');
      return;
    }
    const created: QuestionnaireCustomField = {
      id: `cf-${Date.now()}`,
      label: newLabel.trim(),
      section: newSection,
      fieldType: newType,
      required: newRequired,
      placeholder: `Enter ${newLabel.trim().toLowerCase()}`,
      selectOptions:
        newType === 'select'
          ? newOptionsText
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined,
    };
    setFields((prev) => [...prev, created]);
    setNewLabel('');
    setNewOptionsText('');
    toast.success(`Added custom questionnaire field "${created.label}"`);
  };

  const moveField = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    setFields((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const toggleRequired = (id: string) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, required: !f.required } : f)),
    );
  };

  const removeField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    toast.info('Removed custom questionnaire field.');
  };

  return (
    <RequirePermission permission="enumeration.field_builder.manage">
      <div data-screen-id="EN-10" className="space-y-6">
        <PageHeader
          screenId="EN-10"
          title="Dynamic Questionnaire Field Builder"
          description={`Customize introductory rationale, add or reorder custom enumeration fields for ${activeCountry.name}, and preview the live Online & Editable PDF questionnaire.`}
          statusLabel={`${fields.length} Custom Fields`}
          statusTone="info"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/coophub/enumeration">
                  <ArrowLeft className="me-1.5 h-3.5 w-3.5" />
                  Enumeration Register
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/coophub/enumeration/distribution">
                  <Send className="me-1.5 h-3.5 w-3.5" />
                  Distribute Questionnaire →
                </Link>
              </Button>
            </div>
          }
        />

        {/* Country Introductory Text Configurator */}
        <section
          aria-label="Country Questionnaire Introduction Settings"
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                1. Jurisdiction Preamble ({activeCountry.name})
              </span>
              <h2 className="mt-0.5 text-base font-semibold text-foreground">
                Introductory Background, Objectives &amp; Portal URL
              </h2>
            </div>
            <Sliders className="h-5 w-5 text-primary" />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="intro-background">Background &amp; Rationale</Label>
              <textarea
                id="intro-background"
                rows={3}
                value={introBackground}
                onChange={(e) => setIntroBackground(e.target.value)}
                className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="intro-objectives">Project Objectives</Label>
              <textarea
                id="intro-objectives"
                rows={3}
                value={introObjectives}
                onChange={(e) => setIntroObjectives(e.target.value)}
                className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full max-w-md space-y-1">
              <Label htmlFor="intro-platform-url">Public Questionnaire URL</Label>
              <Input
                id="intro-platform-url"
                value={platformUrl}
                onChange={(e) => setPlatformUrl(e.target.value)}
                className="h-9 font-mono text-xs"
              />
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                toast.success(
                  `Saved ${activeCountry.name} questionnaire preamble and ${fields.length} custom fields.`,
                )
              }
            >
              <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
              Save Questionnaire Schema
            </Button>
          </div>
        </section>

        {/* Main Split Grid: Left Field Editor & Add Form | Right Live Form Preview */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Custom Fields & Reordering */}
          <div className="space-y-5 lg:col-span-7">
            <form
              onSubmit={handleAddField}
              className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-4"
            >
              <h3 className="text-sm font-bold text-foreground">
                Add Custom Questionnaire Field
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-6 space-y-1">
                  <Label htmlFor="new-field-label">Field Label *</Label>
                  <Input
                    id="new-field-label"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="e.g. Cold-Chain Storage Capacity (Litres)"
                    className="h-9 text-xs"
                  />
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <Label htmlFor="new-field-type">Input Type</Label>
                  <Select
                    value={newType}
                    onValueChange={(v) =>
                      setNewType(v as DynamicFieldInputType)
                    }
                  >
                    <SelectTrigger id="new-field-type" className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                      <SelectItem value="select">Dropdown Select</SelectItem>
                      <SelectItem value="file">File Upload</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <Label htmlFor="new-field-section">Form Section</Label>
                  <Select
                    value={newSection}
                    onValueChange={(v) =>
                      setNewSection(v as QuestionnaireCustomField['section'])
                    }
                  >
                    <SelectTrigger
                      id="new-field-section"
                      className="h-9 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General Information">
                        General Info
                      </SelectItem>
                      <SelectItem value="Finance & Banking">
                        Finance &amp; Banking
                      </SelectItem>
                      <SelectItem value="Trustees & Governance">
                        Trustees &amp; Gov
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {newType === 'select' && (
                <div className="space-y-1">
                  <Label htmlFor="new-field-options">
                    Dropdown Options (comma-separated)
                  </Label>
                  <Input
                    id="new-field-options"
                    value={newOptionsText}
                    onChange={(e) => setNewOptionsText(e.target.value)}
                    placeholder="Option A, Option B, Option C"
                    className="h-8 text-xs"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newRequired}
                    onChange={(e) => setNewRequired(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  Mark as Mandatory Field
                </label>
                <Button type="submit" size="sm">
                  <Plus className="me-1.5 h-3.5 w-3.5" />
                  Add Field
                </Button>
              </div>
            </form>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-foreground">
                Configured Custom Fields ({fields.length})
              </h3>
              <div className="space-y-2">
                {fields.map((f, index) => (
                  <div
                    key={f.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card-subtle/40 p-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10px] font-bold text-muted-foreground">
                          #{index + 1}
                        </span>
                        <span className="font-semibold text-foreground">
                          {f.label}
                        </span>
                        <StatusBadge
                          label={f.required ? 'Mandatory' : 'Optional'}
                          tone={f.required ? 'info' : 'offline'}
                        />
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {f.section} · Type: <span className="font-mono">{f.fieldType}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label={`Move ${f.label} up`}
                        disabled={index === 0}
                        onClick={() => moveField(index, -1)}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label={`Move ${f.label} down`}
                        disabled={index === fields.length - 1}
                        onClick={() => moveField(index, 1)}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-[11px]"
                        onClick={() => toggleRequired(f.id)}
                      >
                        {f.required ? 'Make Optional' : 'Make Required'}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        aria-label={`Remove ${f.label}`}
                        onClick={() => removeField(f.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Live Form & PDF Preview */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">
                    Live Online &amp; PDF Form Preview
                  </h3>
                </div>
                <StatusBadge label={activeCountry.name} tone="success" />
              </div>

              <div className="rounded-xl border border-border bg-card-subtle/40 p-3.5 text-xs space-y-1.5">
                <p className="font-bold text-foreground">
                  National Cooperative Data Enumeration Form
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {introBackground}
                </p>
              </div>

              <div className="space-y-3 text-xs">
                {fields.map((f) => (
                  <div key={f.id} className="space-y-1">
                    <span className="block font-medium text-foreground">
                      {f.label}{' '}
                      {f.required && (
                        <span className="text-destructive">*</span>
                      )}
                    </span>
                    <div className="rounded-md border border-dashed border-border bg-muted/30 px-3 py-1.5 text-[11px] text-muted-foreground">
                      [{f.fieldType.toUpperCase()}] {f.placeholder}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </RequirePermission>
  );
}
