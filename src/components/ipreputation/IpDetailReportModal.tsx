import {
  AlertTriangle,
  Database,
  FileDown,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  BlacklistResult,
  IpReputationRecord,
  ReputationStatus,
  ThreatLevelLabel,
} from '../../data/ipReputationData';
import { downloadIpReputationPdf } from '../../utils/ipReportPdf';

interface IpDetailReportModalProps {
  record: IpReputationRecord | null;
  onClose: () => void;
}

export function getReputationBadgeStyle(status: ReputationStatus): string {
  if (status === 'TRUSTED') {
    return 'border-[#00BFA6]/40 bg-[#00BFA6]/10 text-[#059669] dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]';
  }
  if (status === 'SUSPICIOUS') {
    return 'border-amber-500/40 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
  }
  if (status === 'MALICIOUS') {
    return 'border-red-500/40 bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400';
  }
  return 'border-slate-300 bg-slate-100 text-[#64748B] dark:border-white/15 dark:bg-white/5 dark:text-[#94A3B8]';
}

export function getThreatLevelStyle(level: ThreatLevelLabel): string {
  if (level === 'CRITICAL') {
    return 'border-red-500/40 bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400';
  }
  if (level === 'HIGH') {
    return 'border-orange-500/40 bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400';
  }
  if (level === 'MEDIUM') {
    return 'border-amber-500/40 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
  }
  if (level === 'LOW') {
    return 'border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#0EA5E9] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]';
  }
  if (level === 'NONE') {
    return 'border-[#00BFA6]/40 bg-[#00BFA6]/10 text-[#059669] dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]';
  }
  return 'border-slate-300 bg-slate-100 text-[#64748B] dark:border-white/15 dark:bg-white/5 dark:text-[#94A3B8]';
}

export function getBlacklistBadgeStyle(status: BlacklistResult): string {
  if (status === 'LISTED') {
    return 'border-red-500/40 bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400';
  }
  if (status === 'NOT LISTED') {
    return 'border-[#00BFA6]/40 bg-[#00BFA6]/10 text-[#059669] dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]';
  }
  return 'border-slate-300 bg-slate-100 text-[#64748B] dark:border-white/15 dark:bg-white/5 dark:text-[#94A3B8]';
}

export function getScoreStrokeColor(score: number): string {
  if (score <= 20) return '#10B981';
  if (score <= 40) return '#38BDF8';
  if (score <= 60) return '#F59E0B';
  if (score <= 80) return '#F97316';
  return '#EF4444';
}

export function IpDetailReportModal({
  record,
  onClose,
}: IpDetailReportModalProps) {
  if (!record) return null;

  const StatusIcon =
    record.reputationStatus === 'TRUSTED'
      ? ShieldCheck
      : record.reputationStatus === 'SUSPICIOUS'
        ? AlertTriangle
        : record.reputationStatus === 'MALICIOUS'
          ? ShieldAlert
          : HelpCircle;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (Math.min(100, Math.max(0, record.threatScore)) / 100) * circumference;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detailed IP reputation report for ${record.ipAddress}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1026]/70 p-4 backdrop-blur-sm"
    >
      <div className="aurora-card max-h-[90vh] w-full max-w-4xl overflow-y-auto p-6 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-[#A78BFA]/20">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
              <span>DEMONSTRATION DATA · THREAT INTELLIGENCE REPORT</span>
              <span className="rounded-md border border-[#635BFF]/30 bg-[#EEF0FF] px-2 py-0.5 font-mono-tech text-[#635BFF] dark:border-[#38BDF8]/30 dark:bg-[#635BFF]/15 dark:text-[#38BDF8]">
                {record.lookupDate}
              </span>
            </div>
            <h2 className="mt-1.5 font-mono-tech text-2xl font-bold text-[#172554] dark:text-white">
              {record.ipAddress}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              {record.addressClassification} · {record.networkCategory}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadIpReputationPdf(record)}
              className="aurora-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-bold"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>DOWNLOAD IP REPORT</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detailed IP report"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#F5F9FF] text-[#64748B] hover:border-[#635BFF]/40 hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-[#94A3B8] dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Score + Classification Overview */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-[#F5F9FF] p-4 md:col-span-5 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-200 dark:text-slate-800"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke={getScoreStrokeColor(record.threatScore)}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-tech text-xl font-bold text-[#172554] dark:text-white tabular-nums">
                  {record.threatScore}
                </span>
                <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  / 100
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                REPUTATION STATUS
              </div>
              <span
                className={`mt-1 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${getReputationBadgeStyle(
                  record.reputationStatus
                )}`}
              >
                <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{record.reputationStatus}</span>
              </span>
              <div className="mt-2 font-mono-tech text-xs font-bold text-[#172554] dark:text-slate-200">
                {record.riskTier}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-[#F5F9FF] p-4 md:col-span-7 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]">
            <div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                IP VERSION & TYPE
              </div>
              <div className="mt-1 text-xs font-bold text-[#172554] dark:text-white">
                {record.ipVersion} · {record.addressType}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                SAMPLE GEO / CONTEXT
              </div>
              <div className="mt-1 text-xs font-bold text-[#172554] dark:text-white">
                {record.sampleCountryContext}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                PRIMARY CATEGORY
              </div>
              <div className="mt-1 text-xs font-bold text-[#172554] dark:text-white">
                {record.primaryThreatCategory}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                TOTAL SAMPLE REPORTS
              </div>
              <div className="mt-1 font-mono-tech text-xs font-bold text-[#172554] dark:text-white tabular-nums">
                {record.totalSampleReports}
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-[#F5F9FF] p-4 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]">
          <div className="text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
            ANALYSIS SUMMARY (DEMONSTRATION DATA)
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#172554]/90 dark:text-slate-200">
            {record.summaryExplanation}
          </p>
        </div>

        {/* Blacklist Status */}
        <div className="mt-5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#172554] dark:text-slate-200">
            <Database className="h-4 w-4 text-[#635BFF] dark:text-[#38BDF8]" aria-hidden="true" />
            <span>BLACKLIST CHECK RESULTS (SAMPLE DATABASE ONLY)</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'DNSBL Status', value: record.blacklistStatus.dnsbl },
              { label: 'Spam Database', value: record.blacklistStatus.spamDb },
              { label: 'Malware Database', value: record.blacklistStatus.malwareDb },
              { label: 'Threat Intelligence', value: record.blacklistStatus.threatIntel },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-[#F5F9FF] p-3 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]"
              >
                <div className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                  {item.label}
                </div>
                <span
                  className={`mt-1.5 inline-block rounded-md border px-2 py-0.5 text-[11px] font-bold ${getBlacklistBadgeStyle(
                    item.value
                  )}`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Threat Categories */}
        <div className="mt-5">
          <div className="text-xs font-bold text-[#172554] dark:text-slate-200">
            THREAT INTELLIGENCE CATEGORIES (7 CHECKS)
          </div>
          <div className="mt-2.5 space-y-2.5">
            {record.threatIndicators.map((ind) => (
              <div
                key={ind.category}
                className="rounded-xl border border-slate-200 bg-[#F5F9FF] p-3.5 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#172554] dark:text-white">
                    {ind.category}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono-tech text-[#172554] dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-[#94A3B8] tabular-nums">
                      Reports: {ind.sampleReports}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 ${getThreatLevelStyle(
                        ind.threatLevel
                      )}`}
                    >
                      {ind.status} · {ind.threatLevel}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  {ind.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Security Recommendations */}
        <div className="mt-5 rounded-xl border border-[#00BFA6]/35 bg-[#00BFA6]/8 p-4 dark:border-[#00BFA6]/35 dark:bg-[#00BFA6]/10">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#059669] dark:text-[#00BFA6]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>SECURITY RECOMMENDATIONS</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#172554] dark:text-slate-100">
            {record.recommendations.map((rec, i) => (
              <li key={rec}>
                {i + 1}. {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
