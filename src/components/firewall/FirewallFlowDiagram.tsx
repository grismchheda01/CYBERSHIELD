import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Globe,
  Shield,
  ShieldOff,
  XCircle,
} from 'lucide-react';
import type { SimulatedTrafficEvent } from '../../utils/firewallEngine';

interface FirewallFlowDiagramProps {
  firewallEnabled: boolean;
  isLiveRunning: boolean;
  isLivePaused: boolean;
  latestEvent: SimulatedTrafficEvent | null;
}

export function FirewallFlowDiagram({
  firewallEnabled,
  isLiveRunning,
  isLivePaused,
  latestEvent,
}: FirewallFlowDiagramProps) {
  const isBlocked = latestEvent?.action === 'BLOCKED';
  const isAllowed = latestEvent?.action === 'ALLOWED';
  const isNotFiltered = latestEvent?.action === 'NOT FILTERED';

  return (
    <div className="rounded-2xl border border-[#635BFF]/20 bg-gradient-to-br from-[#F5F9FF] via-white to-[#EEF0FF] p-6 text-[#172554] shadow-[0_12px_32px_-12px_rgba(99,91,255,0.12)] sm:p-8 dark:border-[#A78BFA]/20 dark:from-[#0B1026] dark:via-[#111836] dark:to-[#0B1026] dark:text-white">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
            <Activity className="h-4 w-4" aria-hidden="true" />
            <span>LIVE PACKET INSPECTION PIPELINE (SIMULATOR)</span>
          </div>
          <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#172554] dark:text-white">
            Incoming Traffic → Firewall Rule Engine → Decision
          </h3>
        </div>

        <div className="text-xs font-mono-tech text-[#64748B] dark:text-slate-300">
          {isLiveRunning && !isLivePaused
            ? 'Live Traffic Stream: RUNNING'
            : isLiveRunning && isLivePaused
              ? 'Live Traffic Stream: PAUSED'
              : latestEvent
                ? `Last Packet Inspected at ${latestEvent.timestamp}`
                : 'Awaiting Traffic Simulation'}
        </div>
      </div>

      {/* 3-Node Central Visualization */}
      <div className="mt-7 grid grid-cols-1 items-center gap-4 lg:grid-cols-11">
        {/* Node 1: INCOMING TRAFFIC */}
        <div className="lg:col-span-3 rounded-2xl border border-[#38BDF8]/35 bg-white p-4 shadow-xs dark:border-[#38BDF8]/30 dark:bg-[#111836]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#635BFF] text-white shadow-sm">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-[#0EA5E9] dark:text-[#38BDF8]">
                INCOMING TRAFFIC
              </div>
              <div className="text-xs font-semibold text-[#172554] dark:text-white">
                {latestEvent ? `${latestEvent.direction} Packet` : 'Simulated Host'}
              </div>
            </div>
          </div>

          <div className="mt-3 space-y-1 rounded-xl bg-[#F5F9FF] p-3 font-mono-tech text-xs dark:bg-[#0B1026]">
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-400">Source:</span>
              <span className="font-semibold text-[#172554] dark:text-white">
                {latestEvent?.sourceIp ?? '192.168.1.105'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-400">Dest:</span>
              <span className="font-semibold text-[#172554] dark:text-white">
                {latestEvent?.destinationIp ?? '192.168.1.10'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-400">Target:</span>
              <span className="font-bold text-[#635BFF] dark:text-[#38BDF8]">
                {latestEvent ? `${latestEvent.protocol} : ${latestEvent.port}` : 'TCP : 23'}
              </span>
            </div>
          </div>
        </div>

        {/* Connector 1 */}
        <div className="lg:col-span-1 flex items-center justify-center py-1">
          <div className="flex items-center gap-1 text-[#635BFF] dark:text-[#38BDF8]">
            <ArrowRight className="h-5 w-5 rotate-90 lg:rotate-0" aria-hidden="true" />
          </div>
        </div>

        {/* Node 2: FIREWALL ENGINE */}
        <div
          className={`lg:col-span-3 rounded-2xl border p-4 text-center transition-all ${
            firewallEnabled
              ? 'border-[#635BFF]/40 bg-white shadow-[0_10px_28px_-10px_rgba(99,91,255,0.22)] dark:border-[#635BFF]/50 dark:bg-[#151E42]'
              : 'border-[#F59E0B]/45 bg-[#F59E0B]/10 dark:bg-[#F59E0B]/15'
          }`}
        >
          <div
            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm ${
              firewallEnabled
                ? 'bg-gradient-to-br from-[#635BFF] to-[#A78BFA]'
                : 'bg-[#F59E0B]'
            }`}
          >
            {firewallEnabled ? (
              <Shield className="h-6 w-6" aria-hidden="true" />
            ) : (
              <ShieldOff className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <div className="mt-3 text-xs font-bold tracking-wider text-[#635BFF] dark:text-[#A78BFA]">
            CYBERSHIELD FIREWALL
          </div>
          <div className="mt-0.5 text-sm font-bold text-[#172554] dark:text-white">
            {firewallEnabled ? 'Priority Rule Inspection' : 'Filtering Bypassed'}
          </div>
          <div className="mt-2 rounded-lg bg-[#EEF0FF] px-3 py-2 text-[11px] font-medium text-[#172554] dark:bg-[#0B1026] dark:text-slate-300">
            {latestEvent
              ? `Matched: ${latestEvent.matchedRuleName}`
              : firewallEnabled
                ? 'Evaluates HIGH → MEDIUM → LOW rules'
                : 'Enable firewall to enforce rules'}
          </div>
        </div>

        {/* Connector 2 */}
        <div className="lg:col-span-1 flex items-center justify-center py-1">
          <div
            className={`flex items-center gap-1 ${
              isBlocked
                ? 'text-[#EF4444]'
                : isAllowed
                  ? 'text-[#00BFA6]'
                  : isNotFiltered
                    ? 'text-[#F59E0B]'
                    : 'text-[#64748B]'
            }`}
          >
            <ArrowRight className="h-5 w-5 rotate-90 lg:rotate-0" aria-hidden="true" />
          </div>
        </div>

        {/* Node 3: ALLOWED / BLOCKED TRAFFIC */}
        <div
          className={`lg:col-span-3 rounded-2xl border p-4 transition-all ${
            isBlocked
              ? 'border-[#EF4444]/45 bg-[#EF4444]/5 shadow-[0_10px_24px_-10px_rgba(239,68,68,0.2)] dark:bg-[#EF4444]/10'
              : isAllowed
                ? 'border-[#00BFA6]/45 bg-[#00BFA6]/5 shadow-[0_10px_24px_-10px_rgba(0,191,166,0.2)] dark:bg-[#00BFA6]/10'
                : isNotFiltered
                  ? 'border-[#F59E0B]/45 bg-[#F59E0B]/5 dark:bg-[#F59E0B]/10'
                  : 'border-[#E2E8F0] bg-white dark:border-[#A78BFA]/20 dark:bg-[#111836]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                isBlocked
                  ? 'border-[#EF4444]/35 bg-[#EF4444]/15 text-[#EF4444] dark:text-red-300'
                  : isAllowed
                    ? 'border-[#00BFA6]/35 bg-[#00BFA6]/15 text-[#008E7B] dark:text-[#00BFA6]'
                    : isNotFiltered
                      ? 'border-[#F59E0B]/35 bg-[#F59E0B]/15 text-[#D97706] dark:text-amber-300'
                      : 'border-[#E2E8F0] bg-[#EEF0FF] text-[#64748B] dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-slate-300'
              }`}
            >
              {isBlocked ? (
                <XCircle className="h-5 w-5" aria-hidden="true" />
              ) : isAllowed ? (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-[#64748B] dark:text-slate-400">
                OUTCOME
              </div>
              <div
                className={`text-sm font-bold ${
                  isBlocked
                    ? 'text-[#DC2626] dark:text-red-400'
                    : isAllowed
                      ? 'text-[#008E7B] dark:text-[#00BFA6]'
                      : isNotFiltered
                        ? 'text-[#D97706] dark:text-amber-300'
                        : 'text-[#172554] dark:text-white'
                }`}
              >
                {latestEvent ? latestEvent.action : 'ALLOWED / BLOCKED'}
              </div>
            </div>
          </div>

          <p className="mt-3 rounded-xl bg-white p-3 text-xs leading-relaxed text-[#64748B] dark:bg-[#0B1026] dark:text-slate-300">
            {latestEvent
              ? latestEvent.explanation
              : 'Run a manual packet simulation or start live simulation to inspect real-time rule matching.'}
          </p>
        </div>
      </div>
    </div>
  );
}
