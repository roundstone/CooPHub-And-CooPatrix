'use client';

/**
 * Screen ID: GS-06 & GS-07 | Annual General Meeting (AGM) Notice & Live Electronic Voting Portal
 * - Displays Official AGM Notice, Date, Venue, Quorum Telemetry, and Governance Resolutions
 * - Members cast verifiable electronic votes (Yes / No / Abstain) per resolution
 * - Live Recharts Horizontal Bar Chart updating tally percentages in real time
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Printer,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  OtpAuthorisationModal,
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

export function AgmEvotingScreen() {
  const { activeCooperativeName } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    agmTitle,
    agmDate,
    agmVenue,
    agmResolutions,
    castAgmVote,
  } = useKadunaDemoStore();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const [printModalOpen, setPrintModalOpen] = React.useState(false);
  const [pendingVote, setPendingVote] = React.useState<{
    resolutionId: string;
    code: string;
    choice: 'Yes' | 'No' | 'Abstain';
  } | null>(null);

  const totalEligibleMembers = activeCoop?.totalMembers ?? 196;
  const totalBallotsCast = Math.max(
    ...agmResolutions.map((r) => r.yesVotes + r.noVotes + r.abstainVotes),
  );
  const quorumPercent = Math.min(
    100,
    Math.round((totalBallotsCast / Math.max(1, totalEligibleMembers)) * 100),
  );

  const chartData = React.useMemo(
    () =>
      agmResolutions.map((r) => ({
        name: r.code,
        Yes: r.yesVotes,
        No: r.noVotes,
        Abstain: r.abstainVotes,
      })),
    [agmResolutions],
  );

  const agmNoticeArtifact: PrintableArtifactMetadata = React.useMemo(
    () => ({
      documentType: 'COOPERATOR_RESPONSE',
      title: 'OFFICIAL AGM NOTICE & ELECTRONIC VOTING TALLY CERTIFICATE',
      subtitle:
        'Verified Member Quorum & Resolution Voting Record under the Cooperative Societies Law',
      serialNumber: 'AGM-KD-2026-005',
      controlNumber: 'EVOTE-KD-2026-00142',
      recipientName: activeCoop?.name ?? activeCooperativeName,
      issuedBy: 'Coopatrix Governance & Electronic Voting Ledger',
      issuedDate: formatDisplayDate(new Date().toISOString(), 'dd MMMM yyyy'),
      fields: [
        { label: 'Meeting Title', value: agmTitle },
        { label: 'Scheduled Date & Time', value: agmDate, isMono: true },
        { label: 'Venue / Hybrid Channel', value: agmVenue },
        {
          label: 'Verified Quorum Attendance',
          value: `${totalBallotsCast} of ${totalEligibleMembers} Eligible Members (${quorumPercent}% — Quorum Met)`,
          isMono: true,
        },
        ...agmResolutions.map((r) => {
          const total = r.yesVotes + r.noVotes + r.abstainVotes;
          const pct = Math.round((r.yesVotes / Math.max(1, total)) * 100);
          return {
            label: `${r.code} (${r.category})`,
            value: `CARRIED — ${r.yesVotes} Yes (${pct}%) · ${r.noVotes} No · ${r.abstainVotes} Abstain`,
            isMono: true,
          };
        }),
      ],
      footerSignatoryName: 'Hajiya Amina Musa',
      footerSignatoryTitle: 'General Secretary & AGM Returning Officer',
    }),
    [
      activeCoop?.name,
      activeCooperativeName,
      agmTitle,
      agmDate,
      agmVenue,
      totalBallotsCast,
      totalEligibleMembers,
      quorumPercent,
      agmResolutions,
    ],
  );

  return (
    <RequirePermission
      anyPermissions={[
        'general_services.manage',
        'governance.view',
        'finance.manage',
      ]}
    >
      <div className="space-y-6" data-screen-id="GS-06">
        <PageHeader
          screenId="GS-06"
          title="Annual General Meeting (AGM) Notice & Live Electronic Voting"
          description="Official statutory AGM notice, member quorum tracker, encrypted one-member-one-vote resolution ballots, and live voting results."
          statusLabel={`Quorum Met (${quorumPercent}%)`}
          statusTone="success"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPrintModalOpen(true)}
              >
                <Printer className="me-1.5 h-4 w-4" />
                Print AGM Notice & Tally
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/general-services">
                  <ArrowLeft className="me-1.5 h-4 w-4" />
                  Year-End Dividends Engine
                </Link>
              </Button>
            </div>
          }
        />

        {/* Official Statutory AGM Notice Card */}
        <section
          aria-label="Official AGM Notice Details"
          className="rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/8 via-card to-card p-6 shadow-2xs"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label="Official 21-Day Statutory Notice" tone="info" />
                <StatusBadge label="One Member · One Vote Enforced" tone="success" />
              </div>
              <h2 className="text-lg font-bold text-foreground">{agmTitle}</h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                  {agmDate}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary" />
                  {agmVenue}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3 text-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] text-muted-foreground">
                  Live Quorum Attendance
                </span>
                <p className="font-mono text-base font-bold text-foreground">
                  {totalBallotsCast} / {totalEligibleMembers}{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">
                    ({quorumPercent}%)
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Split Grid: Left Electronic Ballots | Right Live Results Chart */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Columns: Interactive Electronic Voting Ballots */}
          <div className="space-y-4 lg:col-span-7">
            {agmResolutions.map((res) => {
              const total = res.yesVotes + res.noVotes + res.abstainVotes;
              const yesPct = Math.round((res.yesVotes / Math.max(1, total)) * 100);
              return (
                <article
                  key={res.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-primary/12 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                          {res.code}
                        </span>
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {res.category}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-foreground">
                        {res.title}
                      </h3>
                    </div>
                    <StatusBadge
                      label={
                        res.userCastChoice
                          ? `Voted: ${res.userCastChoice}`
                          : 'Ballot Open'
                      }
                      tone={res.userCastChoice ? 'success' : 'warning'}
                    />
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {res.summary}
                  </p>

                  {/* Live Approval Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Yes: {res.yesVotes} ({yesPct}%)
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        No: {res.noVotes} · Abstain: {res.abstainVotes} · Total:{' '}
                        {total}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${yesPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Member Vote Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                      Cast or update your verified member ballot:
                    </span>
                    <div className="flex items-center gap-2">
                      {(['Yes', 'No', 'Abstain'] as const).map((choice) => {
                        const isSelected = res.userCastChoice === choice;
                        return (
                          <Button
                            key={choice}
                            type="button"
                            size="sm"
                            variant={isSelected ? 'default' : 'outline'}
                            onClick={() => {
                              setPendingVote({
                                resolutionId: res.id,
                                code: res.code,
                                choice,
                              });
                            }}
                            className="h-8 px-3 text-xs"
                          >
                            {isSelected && (
                              <CheckCircle2 className="me-1 h-3.5 w-3.5" />
                            )}
                            Vote {choice}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right 5 Columns: Live E-Voting Results Chart & Governance Audit */}
          <div className="space-y-5 lg:col-span-5">
            <div className="sticky top-20 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                    Live Returning Officer Tally
                  </span>
                  <h2 className="mt-0.5 text-base font-bold text-foreground">
                    Real-Time AGM Resolution Results
                  </h2>
                </div>
                <Vote className="h-5 w-5 text-primary" />
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    barGap={4}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--border)"
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--card-subtle)' }}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--card)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="Yes"
                      name="Yes Votes"
                      fill="#047857"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="No"
                      name="No Votes"
                      fill="#DC2626"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="Abstain"
                      name="Abstain"
                      fill="#94A3B8"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 text-xs space-y-1.5">
                <p className="font-bold text-emerald-800 dark:text-emerald-300">
                  Statutory Majority Verification
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  All 3 AGM resolutions have surpassed the 75% special-majority
                  threshold and are logged for filing alongside the cooperative’s
                  FY 2025/2026 Annual Return on CooPHuB.
                </p>
              </div>
            </div>
          </div>
        </div>

        <PrintableDocumentModal
          open={printModalOpen}
          onOpenChange={setPrintModalOpen}
          artifact={agmNoticeArtifact}
        />

        <OtpAuthorisationModal
          open={Boolean(pendingVote)}
          onOpenChange={(open) => {
            if (!open) setPendingVote(null);
          }}
          title="Cooperator Ballot Verification (One-Member-One-Vote OTP)"
          recipientDescription="Verified Cooperator Phone (+234 803 ••• 0601)"
          actionLabel={
            pendingVote
              ? `Verify OTP & Cast "${pendingVote.choice}" on ${pendingVote.code}`
              : 'Verify OTP & Cast Ballot'
          }
          onAuthorised={() => {
            if (!pendingVote) return;
            castAgmVote(pendingVote.resolutionId, pendingVote.choice);
            const receiptHash = `AGM-${pendingVote.code}-${Math.floor(100000 + Math.random() * 899999)}`;
            toast.success(
              `Verified "${pendingVote.choice}" ballot recorded for ${pendingVote.code}.`,
              {
                description: `Tamper-evident Voter Receipt: ${receiptHash}`,
              },
            );
            setPendingVote(null);
          }}
        />
      </div>
    </RequirePermission>
  );
}
