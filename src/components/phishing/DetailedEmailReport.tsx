import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Link2Off,
  Mail,
  Paperclip,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { EmailAnalysisResult } from '../../utils/phishingRules';

interface DetailedEmailReportProps {
  result: EmailAnalysisResult;
  onBack?: () => void;
  backLabel?: string;
}

export function DetailedEmailReport({
  result,
  onBack,
  backLabel = 'Back to Dashboard',
}: DetailedEmailReportProps) {
  const { email, riskScore, classification, detectedThreats, suspiciousUrls, recommendations } =
    result;

  const theme =
    classification === 'PHISHING'
      ? {
          title: 'THREAT DETECTED!',
          subtitle: 'This email contains multiple phishing indicators.',
          colorText: 'text-[#EF4444]',
          border: 'border-red-300 dark:border-red-500/40',
          bannerBg: 'bg-red-50/90 dark:bg-red-500/10',
          meterStroke: '#EF4444',
          barFill: 'bg-[#EF4444]',
          Icon: AlertOctagon,
        }
      : classification === 'SUSPICIOUS'
        ? {
            title: 'SUSPICIOUS INDICATORS FOUND',
            subtitle: 'Exercise caution and verify the sender independently before acting.',
            colorText: 'text-[#F59E0B]',
            border: 'border-amber-300 dark:border-amber-500/40',
            bannerBg: 'bg-amber-50/90 dark:bg-amber-500/10',
            meterStroke: '#F59E0B',
            barFill: 'bg-[#F59E0B]',
            Icon: AlertTriangle,
          }
        : {
            title: 'SAFE EMAIL VERIFIED',
            subtitle: 'No phishing indicators or malicious links were detected in this message.',
            colorText: 'text-[#10B981]',
            border: 'border-emerald-300 dark:border-emerald-500/40',
            bannerBg: 'bg-emerald-50/90 dark:bg-emerald-500/10',
            meterStroke: '#10B981',
            barFill: 'bg-[#10B981]',
            Icon: ShieldCheck,
          };

  const StatusIcon = theme.Icon;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (riskScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {onBack && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="aurora-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        </div>
      )}

      {/* Alert Banner + Visual Risk Meter */}
      <div
        className={`rounded-[18px] border ${theme.border} ${theme.bannerBg} p-6 sm:p-8 shadow-sm`}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${theme.border} bg-white dark:bg-[#0B1026] ${theme.colorText}`}
            >
              <StatusIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className={`font-display text-xl sm:text-2xl font-bold ${theme.colorText}`}>
                {theme.title}
              </div>
              <p className="mt-1 text-sm sm:text-base text-[#172554]/85 dark:text-slate-200">
                {theme.subtitle}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#64748B] dark:text-slate-300">
                <span>
                  Classification:{' '}
                  <strong className={theme.colorText}>{classification}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Risk Score: <strong className={theme.colorText}>{riskScore}/100</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {detectedThreats.length}{' '}
                  {detectedThreats.length === 1 ? 'Indicator' : 'Indicators'} Detected
                </span>
              </div>
            </div>
          </div>

          {/* Visual Radial Risk Meter */}
          <div className="flex shrink-0 items-center gap-4 self-start md:self-center rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-sm dark:border-white/10 dark:bg-[#111836]">
            <div className="relative h-28 w-28">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-200 dark:text-white/10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={theme.meterStroke}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`font-display text-2xl font-bold tabular-nums ${theme.colorText}`}>
                  {riskScore}
                </span>
                <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  / 100 Risk
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Threat Level
              </div>
              <div className={`font-display text-lg font-bold ${theme.colorText}`}>
                {classification}
              </div>
              <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className={`h-full rounded-full ${theme.barFill}`}
                  style={{ width: `${riskScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Sender Details & Email Content */}
        <div className="lg:col-span-7 space-y-6">
          <div className="aurora-card p-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Message Details & Content</span>
            </div>

            <h3 className="mt-3 font-display text-xl font-bold text-[#172554] dark:text-white">
              {email.subject}
            </h3>

            <div className="mt-4 grid grid-cols-1 gap-2 border-y border-[#E2E8F0] py-3.5 text-sm dark:border-white/10 sm:grid-cols-2">
              <div>
                <span className="text-xs text-[#64748B] dark:text-slate-400">Sender: </span>
                <span className="font-semibold text-[#172554] dark:text-white">
                  {email.senderName}
                </span>
                <div className="font-mono-tech text-xs text-[#64748B] dark:text-slate-400 break-all">
                  &lt;{email.senderEmail}&gt;
                </div>
              </div>
              <div className="sm:text-right">
                <span className="text-xs text-[#64748B] dark:text-slate-400">Timestamp: </span>
                <div className="text-xs font-medium text-[#172554] dark:text-slate-300 tabular-nums">
                  {email.date}
                </div>
              </div>
            </div>

            {email.attachment && (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-300">
                <Paperclip className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Attachment: {email.attachment}</span>
              </div>
            )}

            <div className="mt-4 whitespace-pre-line rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 text-sm leading-relaxed text-[#172554] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-200">
              {email.content}
            </div>
          </div>

          {/* Suspicious URLs Section */}
          <div className="aurora-card p-6">
            <h4 className="font-display text-base font-bold text-[#172554] dark:text-white">
              Extracted URLs & Link Inspection
            </h4>
            {email.urls.length === 0 ? (
              <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
                No hyperlinks were found inside this email body.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {email.urls.map((url) => {
                  const isFlagged = suspiciousUrls.includes(url);
                  return (
                    <li
                      key={url}
                      className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-xs ${
                        isFlagged
                          ? 'border-red-300 bg-red-50/80 text-[#EF4444] dark:border-red-500/35 dark:bg-red-500/10 dark:text-red-300'
                          : 'border-emerald-300 bg-emerald-50/80 text-[#10B981] dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        {isFlagged ? (
                          <Link2Off className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <ExternalLink className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                        <span className="font-mono-tech break-all">{url}</span>
                      </div>
                      <span className="shrink-0 font-semibold">
                        {isFlagged ? 'Suspicious URL' : 'Trusted Domain'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Detected Threats & Security Recommendations */}
        <div className="lg:col-span-5 space-y-6">
          <div className="aurora-card p-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B] dark:text-slate-400">
              <ShieldAlert className="h-4 w-4 text-[#635BFF]" aria-hidden="true" />
              <span>Detected Issues</span>
            </div>

            {detectedThreats.length === 0 ? (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  All 8 rule-based checks passed without triggering phishing or suspicious heuristics.
                </span>
              </div>
            ) : (
              <ol className="mt-4 space-y-3">
                {detectedThreats.map((threat, index) => (
                  <li
                    key={`${threat.ruleName}-${index}`}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-white/10 dark:bg-[#0B1026]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#172554] dark:text-white">
                        {index + 1}. {threat.ruleName}
                      </span>
                      <span
                        className={`text-[11px] font-semibold uppercase ${
                          threat.severity === 'high'
                            ? 'text-[#EF4444]'
                            : threat.severity === 'medium'
                              ? 'text-[#F59E0B]'
                              : 'text-[#64748B] dark:text-slate-400'
                        }`}
                      >
                        {threat.severity}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-slate-300">
                      {threat.description}
                    </p>
                    <div className="mt-2 font-mono-tech text-[11px] text-[#635BFF] dark:text-[#A78BFA] break-all">
                      Matched: {threat.matchedEvidence}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="aurora-card p-6">
            <h4 className="font-display text-base font-bold text-[#172554] dark:text-white">
              Recommended Action
            </h4>
            <ul className="mt-4 space-y-3">
              {recommendations.map((rec) => (
                <li
                  key={rec}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-300"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#00BFA6]"
                    aria-hidden="true"
                  />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {onBack && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onBack}
            className="aurora-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
}
