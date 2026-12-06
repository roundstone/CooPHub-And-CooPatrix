'use client';

/**
 * Screen ID: EN-09 | Questionnaire Distribution (Online Link, Editable PDF, Hard Copy & Email/WhatsApp)
 * Allows Area Officers, Data Clerks, and State Directors to distribute the National Cooperative
 * Data Enumeration Questionnaire across all 4 intake channels.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  FileText,
  Globe,
  Mail,
  MessageSquare,
  Printer,
  Send,
  Sliders,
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
import {
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { toast } from 'sonner';

interface DispatchRecord {
  id: string;
  channel: 'Email' | 'WhatsApp';
  recipient: string;
  format: string;
  sentAt: string;
}

export function EnumerationDistributionScreen() {
  const { hasPermission } = usePermissions();
  const canManageFieldBuilder = hasPermission('enumeration.field_builder.manage');
  const { activeCountry, activeStateId } = useContextScopeStore();
  const [channel, setChannel] = React.useState<'Email' | 'WhatsApp'>('WhatsApp');
  const [recipient, setRecipient] = React.useState('+234 803 701 4410');
  const [formatType, setFormatType] = React.useState(
    'Online Link + Editable PDF',
  );
  const [dispatchLog, setDispatchLog] = React.useState<DispatchRecord[]>([
    {
      id: 'dsp-1',
      channel: 'WhatsApp',
      recipient: 'Kaduna North Area Office (+234 803 701 4410)',
      format: 'Online Link + Editable PDF',
      sentAt: '2026-12-01T09:15:00Z',
    },
    {
      id: 'dsp-2',
      channel: 'Email',
      recipient: 'cao.zaria@kadunacoops.gov.ng',
      format: 'Print-Ready Hard Copy Pack (PDF)',
      sentAt: '2026-12-01T10:30:00Z',
    },
  ]);
  const [printModalOpen, setPrintModalOpen] = React.useState(false);

  const onlineFormLink = `${activeCountry.introQuestionnaireText.platformUrl}/coophub/enumeration/questionnaire?country=${activeCountry.isoCode}&state=${activeStateId ?? 'ALL'}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard?.writeText(onlineFormLink);
    } catch {
      // Clipboard API may be unavailable in test environments
    }
    toast.success('Copied Online Questionnaire link to clipboard.');
  };

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.trim()) {
      toast.error('Enter a valid email address or WhatsApp phone number.');
      return;
    }
    const created: DispatchRecord = {
      id: `dsp-${Date.now()}`,
      channel,
      recipient: recipient.trim(),
      format: formatType,
      sentAt: new Date().toISOString(),
    };
    setDispatchLog((prev) => [created, ...prev]);
    toast.success(`Dispatched questionnaire via ${channel} to ${created.recipient}`);
  };

  const editablePdfArtifact: PrintableArtifactMetadata = React.useMemo(
    () => ({
      documentType: 'COOPERATOR_RESPONSE',
      title: 'NATIONAL COOPERATIVE DATA ENUMERATION QUESTIONNAIRE (APPENDIX A1)',
      subtitle: `${activeCountry.name} Editable PDF & Print-Ready Field Capture Form`,
      serialNumber: `ENUM-FORM-${activeCountry.isoCode}-2026`,
      controlNumber: `FRM-${activeCountry.isoCode}-${new Date().getFullYear()}`,
      recipientName: `${activeCountry.name} Cooperative Societies & Area Offices`,
      issuedBy: 'CooPHuB Cooperative Enumeration Directorate',
      issuedDate: formatDisplayDate(new Date().toISOString(), 'dd MMM yyyy'),
      fields: [
        { label: 'Jurisdiction', value: activeCountry.name },
        { label: 'Online Submission Portal', value: onlineFormLink, isMono: true },
        {
          label: 'Included Sections',
          value: '19 General Info Fields · 6 Finance Fields · 3+ Trustees · Custom Fields',
        },
        {
          label: 'Return Channels',
          value: 'Online Portal · Area Office QR Hand-Delivery · Email PDF · WhatsApp Bot',
        },
      ],
      footerSignatoryName: 'Cooperative Enumeration Directorate',
      footerSignatoryTitle: `${activeCountry.name} Registry & Supervision`,
    }),
    [activeCountry.name, activeCountry.isoCode, onlineFormLink],
  );

  return (
    <RequirePermission anyPermissions={['enumeration.entry', 'enumeration.field_builder.manage']}>
      <div data-screen-id="EN-09" className="space-y-6">
        <PageHeader
          screenId="EN-09"
          title="Questionnaire Distribution (Online, Editable PDF & WhatsApp)"
          description="Distribute the National Cooperative Data Enumeration Form across online links, editable PDFs, print-ready hard copies, and direct Email or WhatsApp dispatch."
          statusLabel="4 Intake Channels Ready"
          statusTone="success"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {canManageFieldBuilder && (
                <Button asChild variant="outline" size="sm">
                  <Link href="/coophub/enumeration/field-builder">
                    <Sliders className="me-1.5 h-3.5 w-3.5" />
                    Field Builder
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/coophub/enumeration">
                  <ArrowLeft className="me-1.5 h-3.5 w-3.5" />
                  Enumeration Register
                </Link>
              </Button>
            </div>
          }
        />

        {/* 3 Distribution Format Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Card 1: Online Form Link */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Globe className="h-4 w-4 text-primary" />
                1. Online Questionnaire Link
              </span>
              <StatusBadge label="Live Portal" tone="success" />
            </div>
            <p className="text-xs text-muted-foreground">
              Share this direct URL with cooperative secretaries or field enumerators for browser/PWA capture with offline draft support.
            </p>
            <div className="rounded-lg border border-border bg-muted/40 p-2.5 font-mono text-[11px] text-foreground break-all">
              {onlineFormLink}
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                className="flex-1"
                onClick={handleCopyLink}
              >
                <Copy className="me-1.5 h-3.5 w-3.5" />
                Copy Link
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/coophub/enumeration/questionnaire">Open Form</Link>
              </Button>
            </div>
          </div>

          {/* Card 2: Editable PDF & Print Hard Copy */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                <FileText className="h-4 w-4 text-primary" />
                2. Editable PDF &amp; Hard Copy
              </span>
              <StatusBadge label="Includes Custom Fields" tone="info" />
            </div>
            <p className="text-xs text-muted-foreground">
              Generate a dynamically formatted editable PDF or print-ready hard copy form for rural hand-delivery and OCR scanning.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <Button
                type="button"
                size="sm"
                onClick={() => setPrintModalOpen(true)}
              >
                <Printer className="me-1.5 h-3.5 w-3.5" />
                Download Editable PDF / Print Hard Copy
              </Button>
            </div>
          </div>

          {/* Card 3: Email / WhatsApp Direct Dispatch */}
          <form
            onSubmit={handleDispatch}
            className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Send className="h-4 w-4 text-primary" />
                3. Email / WhatsApp Dispatch
              </span>
              <StatusBadge label="Multi-Channel" tone="info" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="dispatch-channel">Channel</Label>
                <Select
                  value={channel}
                  onValueChange={(v) => setChannel(v as 'Email' | 'WhatsApp')}
                >
                  <SelectTrigger id="dispatch-channel" className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                    <SelectItem value="Email">Email</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="dispatch-format">Attachment</Label>
                <Select value={formatType} onValueChange={setFormatType}>
                  <SelectTrigger id="dispatch-format" className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Online Link + Editable PDF">
                      Link + Editable PDF
                    </SelectItem>
                    <SelectItem value="Print-Ready Hard Copy Pack (PDF)">
                      Hard Copy Pack (PDF)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="dispatch-recipient">
                Recipient {channel === 'Email' ? 'Email' : 'WhatsApp Number'} *
              </Label>
              <Input
                id="dispatch-recipient"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder={
                  channel === 'Email'
                    ? 'secretary@cooperative.ng'
                    : '+234 803 000 0000'
                }
                className="h-8 text-xs"
              />
            </div>

            <Button type="submit" size="sm" className="w-full">
              {channel === 'Email' ? (
                <Mail className="me-1.5 h-3.5 w-3.5" />
              ) : (
                <MessageSquare className="me-1.5 h-3.5 w-3.5" />
              )}
              Send via {channel}
            </Button>
          </form>
        </div>

        {/* Dispatch History Log */}
        <section
          aria-label="Questionnaire Distribution Dispatch Log"
          className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3"
        >
          <h2 className="text-sm font-semibold text-foreground">
            Recent Distribution Dispatches ({dispatchLog.length})
          </h2>
          <div className="divide-y divide-border text-xs">
            {dispatchLog.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <StatusBadge label={d.channel} tone="info" />
                  <span className="font-semibold text-foreground">
                    {d.recipient}
                  </span>
                  <span className="text-muted-foreground">· {d.format}</span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {formatDisplayDate(d.sentAt, 'dd MMM yyyy · HH:mm')}
                </span>
              </div>
            ))}
          </div>
        </section>

        <PrintableDocumentModal
          open={printModalOpen}
          onOpenChange={setPrintModalOpen}
          artifact={editablePdfArtifact}
        />
      </div>
    </RequirePermission>
  );
}
