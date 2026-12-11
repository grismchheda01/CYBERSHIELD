import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Info,
  Network,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import type { ScannedPortResult } from '../../data/portScannerData';

interface PortDetailReportProps {
  targetIp: string;
  domainName: string;
  port: ScannedPortResult;
  onBack: () => void;
}

export function PortDetailReport({
  targetIp,
  domainName,
  port,
  onBack,
}: PortDetailReportProps) {
  const statusStyles =
    port.status === 'OPEN'
      ? {
          text: 'text-[#10B981]',
          border: 'border-emerald-300 dark:border-emerald-500/35',
          bg: 'bg-emerald-50 dark:bg-emerald-500/10',
        }
      : port.status === 'FILTERED'
        ? {
            text: 'text-[#F59E0B]',
            border: 'border-amber-300 dark:border-amber-500/35',
            bg: 'bg-amber-50 dark:bg-amber-500/10',
          }
        : {
            text: 'text-[#64748B] dark:text-slate-300',
            border: 'border-[#E2E8F0] dark:border-white/15',
            bg: 'bg-[#F5F9FF] dark:bg-white/[0.04]',
          };

  const riskStyles =
    port.effectiveRisk === 'High'
      ? {
          text: 'text-[#EF4444]',
          Icon: AlertOctagon,
        }
      : port.effectiveRisk === 'Medium'
        ? {
            text: 'text-[#F59E0B]',
            Icon: AlertTriangle,
          }
        : {
            text: 'text-[#10B981]',
            Icon: ShieldCheck,
          };

  const RiskIcon = riskStyles.Icon;

  const explanationText =
    port.status === 'OPEN'
      ? port.openExplanation
      : port.status === 'FILTERED'
        ? `Port ${port.port} (${port.service}) appears filtered by a firewall or packet filter. Probes did not receive an open acknowledgment, meaning access is restricted or dropped at the perimeter.`
        : `Port ${port.port} (${port.service}) is closed on this target. No active listener responded on ${targetIp}:${port.port}, reducing direct service exposure.`;

  const recommendedAction =
    port.status === 'OPEN'
      ? port.recommendation
      : port.status === 'FILTERED'
        ? 'Confirm that firewall rules explicitly permit only authorized internal subnets and verify no unintended bypass paths exist.'
        : 'Keep this port closed unless the service is explicitly required for an authorized application.';

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="aurora-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Results</span>
        </button>
      </div>

      {/* Top Port Summary Card */}
      <div className="aurora-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#38BDF8] to-[#635BFF] text-white shadow-md">
              <Network className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
                Detailed Port Report · Simulated Analysis
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#172554] dark:text-white">
                Port <span className="font-mono-tech tabular-nums">{port.port}</span> — {port.service}
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
                {port.summary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className={`rounded-xl border px-4 py-2.5 ${statusStyles.border} ${statusStyles.bg}`}>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                PORT STATUS
              </div>
              <div className={`font-display text-lg font-bold ${statusStyles.text}`}>
                {port.status}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-4 py-2.5 dark:border-white/10 dark:bg-[#0B1026]">
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                RISK LEVEL
              </div>
              <div className={`flex items-center gap-1.5 font-display text-lg font-bold ${riskStyles.text}`}>
                <RiskIcon className="h-4 w-4" aria-hidden="true" />
                <span>{port.effectiveRisk.toUpperCase()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E2E8F0] pt-6 sm:grid-cols-4 dark:border-white/10">
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Target IP</div>
            <div className="mt-1 font-mono-tech text-sm font-semibold text-[#172554] dark:text-white">
              {targetIp}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Target Host</div>
            <div className="mt-1 text-sm font-semibold text-[#172554] dark:text-white truncate">
              {domainName}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Port / Protocol</div>
            <div className="mt-1 font-mono-tech text-sm font-semibold text-[#635BFF] dark:text-[#38BDF8]">
              {port.port} / {port.protocol}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Service Name</div>
            <div className="mt-1 text-sm font-semibold text-[#172554] dark:text-white">
              {port.service}
            </div>
          </div>
        </div>
      </div>

      {/* Security Explanation & Recommended Action */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="aurora-card p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <span>Security Explanation & Risk Assessment</span>
          </div>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#172554]/90 dark:text-slate-200">
            {explanationText}
          </p>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#635BFF]/20 bg-[#EEF0FF]/70 p-4 text-xs leading-relaxed text-[#172554] dark:bg-indigo-500/10 dark:text-slate-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#635BFF] dark:text-[#A78BFA]" aria-hidden="true" />
            <span>
              <strong className="text-[#172554] dark:text-white">Context Matters:</strong>{' '}
              An open port is not automatically dangerous. Actual security risk depends on encryption, authentication strength, patching, and network exposure. {port.configNote}
            </span>
          </div>
        </div>

        <div className="aurora-card p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00BFA6]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Recommended Action</span>
          </div>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#172554]/90 dark:text-slate-200">
            {recommendedAction}
          </p>

          <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-white/10 dark:bg-[#0B1026]">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Hardening Checklist Summary
            </div>
            <ul className="mt-2.5 space-y-2 text-xs text-[#64748B] dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#635BFF]" aria-hidden="true" />
                <span>Verify business need for {port.service} on port {port.port}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#635BFF]" aria-hidden="true" />
                <span>Restrict inbound firewall policies to trusted source IPs</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#635BFF]" aria-hidden="true" />
                <span>Enforce encrypted transport and strong authentication</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={onBack}
          className="aurora-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Results</span>
        </button>
      </div>
    </div>
  );
}
