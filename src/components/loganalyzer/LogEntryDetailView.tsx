import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileTerminal,
  Info,
  ShieldAlert,
} from 'lucide-react';
import type { AnalyzedLogEntry } from '../../utils/logAnalysisEngine';

interface LogEntryDetailViewProps {
  entry: AnalyzedLogEntry;
  relatedEvents: AnalyzedLogEntry[];
  onBack: () => void;
  onSelectRelated: (entry: AnalyzedLogEntry) => void;
}

export function LogEntryDetailView({
  entry,
  relatedEvents,
  onBack,
  onSelectRelated,
}: LogEntryDetailViewProps) {
  const levelStyle =
    entry.level === 'CRITICAL'
      ? 'text-[#EF4444] border-red-300 bg-red-50 dark:border-red-500/35 dark:bg-red-500/10'
      : entry.level === 'ERROR'
        ? 'text-orange-600 dark:text-orange-400 border-orange-300 bg-orange-50 dark:border-orange-500/35 dark:bg-orange-500/10'
        : entry.level === 'WARNING'
          ? 'text-[#F59E0B] border-amber-300 bg-amber-50 dark:border-amber-500/35 dark:bg-amber-500/10'
          : 'text-[#10B981] border-emerald-300 bg-emerald-50 dark:border-emerald-500/35 dark:bg-emerald-500/10';

  const StatusIcon =
    entry.securityStatus === 'Threat'
      ? AlertOctagon
      : entry.securityStatus === 'Suspicious' || entry.securityStatus === 'Warning'
        ? AlertTriangle
        : CheckCircle2;

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="aurora-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      {/* Main Entry Card */}
      <div className="aurora-card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
              LOG ENTRY INSPECTION · {entry.category.toUpperCase()}
            </div>
            <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
              {entry.description}
            </h2>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 self-start rounded-xl border px-3.5 py-2 text-xs font-bold ${levelStyle}`}
          >
            <StatusIcon className="h-4 w-4" aria-hidden="true" />
            <span>
              {entry.level} · {entry.securityStatus}
            </span>
          </span>
        </div>

        {/* Structured Metadata */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#E2E8F0] py-5 sm:grid-cols-4 dark:border-white/10">
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Timestamp</div>
            <div className="mt-1 font-mono-tech text-xs sm:text-sm font-semibold text-[#172554] dark:text-white tabular-nums">
              {entry.timestamp}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Source IP</div>
            <div className="mt-1 font-mono-tech text-xs sm:text-sm font-semibold text-[#635BFF] dark:text-[#38BDF8]">
              {entry.sourceIp}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Username</div>
            <div className="mt-1 font-mono-tech text-xs sm:text-sm font-semibold text-[#172554] dark:text-white">
              {entry.username}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Event Category</div>
            <div className="mt-1 text-xs sm:text-sm font-semibold text-[#172554] dark:text-white">
              {entry.category}
            </div>
          </div>
        </div>

        {/* Raw Log Entry */}
        <div className="mt-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B] dark:text-slate-400">
            <FileTerminal className="h-4 w-4 text-[#635BFF]" aria-hidden="true" />
            <span>Complete Raw Log Entry</span>
          </div>
          <pre className="font-mono-tech mt-2 overflow-x-auto rounded-xl border border-indigo-900/20 bg-[#172554] p-4 text-xs leading-relaxed text-[#38BDF8]">
            {entry.rawLine}
          </pre>
        </div>

        {/* Detection Explanation & Recommended Action */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-white/10 dark:bg-[#0B1026]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
              <Info className="h-4 w-4" aria-hidden="true" />
              <span>Detection Explanation</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#172554]/90 dark:text-slate-200">
              {entry.detectionExplanation}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-white/10 dark:bg-[#0B1026]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#00BFA6]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Recommended Action</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#172554]/90 dark:text-slate-200">
              {entry.recommendedAction}
            </p>
          </div>
        </div>
      </div>

      {/* Related Security Events */}
      <div className="aurora-card p-6 sm:p-8">
        <h3 className="font-display text-lg font-bold text-[#172554] dark:text-white">
          Related Security Events ({relatedEvents.length})
        </h3>
        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
          Other log entries from the same source IP ({entry.sourceIp}) or category ({entry.category}).
        </p>

        {relatedEvents.length === 0 ? (
          <p className="mt-4 text-sm text-[#64748B] dark:text-slate-400">
            No other related events found in this log dataset.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] dark:divide-white/10 dark:border-white/10">
            {relatedEvents.slice(0, 8).map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectRelated(rel)}
                className="flex w-full flex-col gap-1 p-3.5 text-left transition-colors hover:bg-[#EEF0FF]/60 dark:hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#172554] dark:text-white truncate">
                    {rel.description}
                  </div>
                  <div className="mt-0.5 font-mono-tech text-[11px] text-[#64748B] dark:text-slate-400">
                    {rel.timestamp} · {rel.sourceIp} · user={rel.username}
                  </div>
                </div>
                <span className="shrink-0 text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
                  {rel.level}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
