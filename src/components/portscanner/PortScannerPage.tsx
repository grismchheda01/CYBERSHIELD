import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  Filter,
  History,
  Info,
  Loader2,
  Network,
  Play,
  Radar,
  Search,
  Server,
  Shield,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  PORT_SCAN_STAGES,
  SAMPLE_TARGET_PRESETS,
  generateSimulatedScan,
  getPortsForScanType,
  validateSimulationTarget,
  type PortStatus,
  type ScanRecord,
  type ScanType,
  type ScannedPortResult,
  type TargetScope,
} from '../../data/portScannerData';
import { downloadPortScanPdf } from '../../utils/portReportPdf';
import { PortDetailReport } from './PortDetailReport';

interface PortScannerPageProps {
  onBackHome: () => void;
}

const HISTORY_STORAGE_KEY = 'cybershield_port_scan_history';

const FEATURE_CARDS = [
  {
    title: 'Port Detection',
    description:
      'Simulates TCP and UDP port probes across common service ranges to map open, closed, and filtered endpoints.',
    icon: Radar,
    gradient: 'from-[#38BDF8] to-[#635BFF]',
  },
  {
    title: 'Service Identification',
    description:
      'Maps discovered ports to standard network protocols such as FTP, SSH, HTTP, HTTPS, SMB, MySQL, and RDP.',
    icon: Server,
    gradient: 'from-[#635BFF] to-[#A78BFA]',
  },
  {
    title: 'Security Risk Assessment',
    description:
      'Evaluates exposure context and explains why configuration, encryption, and firewall rules determine real risk.',
    icon: ShieldCheck,
    gradient: 'from-[#00BFA6] to-[#38BDF8]',
  },
];

type PortFilter = 'ALL' | PortStatus;

export function PortScannerPage({ onBackHome }: PortScannerPageProps) {
  const [targetIp, setTargetIp] = useState('192.168.1.10');
  const [domainName, setDomainName] = useState('lab-server.northbridge.local');
  const [scope, setScope] = useState<TargetScope>('private');
  const [scanType, setScanType] = useState<ScanType>('Full Demo Scan');
  const [presetIndex, setPresetIndex] = useState(0);
  const [validationError, setValidationError] = useState('');

  // Simulation state
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStageIndex, setScanStageIndex] = useState(0);
  const [currentPortSim, setCurrentPortSim] = useState<{
    port: number;
    service: string;
  } | null>(null);
  const [portsCheckedCount, setPortsCheckedCount] = useState(0);
  const [totalPortsPlanned, setTotalPortsPlanned] = useState(15);

  // Results & detail state
  const [currentScan, setCurrentScan] = useState<ScanRecord | null>(null);
  const [selectedPort, setSelectedPort] = useState<ScannedPortResult | null>(null);
  const [statusFilter, setStatusFilter] = useState<PortFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Scan History (localStorage)
  const [history, setHistory] = useState<ScanRecord[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ScanRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  // Run animated 7-stage port scan simulation
  useEffect(() => {
    if (!isScanning) return;

    const plannedPorts = getPortsForScanType(scanType);
    setTotalPortsPlanned(plannedPorts.length);
    setScanProgress(3);
    setScanStageIndex(0);
    setPortsCheckedCount(0);
    setCurrentPortSim({
      port: plannedPorts[0].port,
      service: plannedPorts[0].service,
    });

    const totalDuration = 3400;
    const stepMs = 60;
    let elapsed = 0;

    const timer = window.setInterval(() => {
      elapsed += stepMs;
      const pct = Math.min(100, Math.round((elapsed / totalDuration) * 100));
      setScanProgress(pct);

      const stageIdx = Math.min(
        PORT_SCAN_STAGES.length - 1,
        Math.floor((pct / 100) * PORT_SCAN_STAGES.length)
      );
      setScanStageIndex(stageIdx);

      const checkedIdx = Math.min(
        plannedPorts.length,
        Math.max(1, Math.floor((pct / 100) * plannedPorts.length))
      );
      setPortsCheckedCount(checkedIdx);
      const activeEntry = plannedPorts[Math.min(plannedPorts.length - 1, checkedIdx - 1)];
      setCurrentPortSim({
        port: activeEntry.port,
        service: activeEntry.service,
      });

      if (elapsed >= totalDuration) {
        window.clearInterval(timer);
        const validation = validateSimulationTarget(targetIp, scope);
        const completed = generateSimulatedScan({
          targetIp: validation.normalizedIp || targetIp.trim(),
          domainName,
          scope,
          scanType,
        });
        setCurrentScan(completed);
        setSelectedPort(null);
        setStatusFilter('ALL');
        setSearchQuery('');
        setIsScanning(false);
        setHistory((prev) => [completed, ...prev].slice(0, 12));
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [isScanning, targetIp, domainName, scope, scanType]);

  const handleLoadSampleTarget = () => {
    const nextIdx = (presetIndex + 1) % SAMPLE_TARGET_PRESETS.length;
    const preset = SAMPLE_TARGET_PRESETS[nextIdx];
    setPresetIndex(nextIdx);
    setTargetIp(preset.targetIp);
    setDomainName(preset.domainName);
    setScope(preset.scope);
    setScanType(preset.scanType);
    setValidationError('');
  };

  const handleScopeChange = (newScope: TargetScope) => {
    setScope(newScope);
    setValidationError('');
    if (newScope === 'localhost') {
      setTargetIp('127.0.0.1');
      setDomainName('localhost.dev.internal');
    } else if (newScope === 'private') {
      setTargetIp('192.168.1.10');
      setDomainName('lab-server.northbridge.local');
    } else {
      setTargetIp('198.51.100.42');
      setDomainName('gateway-demo.cybershield.edu');
    }
  };

  const handleStartScanning = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateSimulationTarget(targetIp, scope);
    if (!validation.valid) {
      setValidationError(validation.error ?? 'Invalid target for simulation.');
      return;
    }
    setValidationError('');
    setSelectedPort(null);
    setCurrentScan(null);
    setIsScanning(true);
  };

  const filteredPorts = useMemo(() => {
    if (!currentScan) return [];
    const q = searchQuery.trim().toLowerCase();
    return currentScan.ports.filter((p) => {
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchesSearch =
        !q ||
        String(p.port).includes(q) ||
        p.service.toLowerCase().includes(q) ||
        p.protocol.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [currentScan, statusFilter, searchQuery]);

  const openPortsList = useMemo(
    () => (currentScan ? currentScan.ports.filter((p) => p.status === 'OPEN') : []),
    [currentScan]
  );

  const handleLoadHistoryRecord = (record: ScanRecord) => {
    setCurrentScan(record);
    setSelectedPort(null);
    setStatusFilter('ALL');
    setSearchQuery('');
    setIsScanning(false);
    window.scrollTo({ top: 360, behavior: 'smooth' });
  };

  return (
    <section className="min-h-[calc(100vh-76px)] bg-gradient-to-b from-[#F5F9FF] via-white to-[#EEF0FF]/60 py-10 sm:py-14 dark:from-[#0B1026] dark:via-[#0F1735] dark:to-[#0B1026]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Breadcrumb + Simulator Notice */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] transition-colors hover:text-[#635BFF] dark:text-slate-300 dark:hover:text-[#A78BFA]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to CYBERSHIELD Home</span>
          </button>

          <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
            Port Scanning Simulator · Academic Demonstration (No Live Network Traffic)
          </span>
        </div>

        {/* 1. PORT SCANNER LANDING HEADER */}
        <div className="aurora-card p-6 sm:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold tracking-wide text-[#635BFF] dark:text-[#A78BFA]">
              CYBERSHIELD Security Service · Port Scanning Simulator
            </p>
            <h1
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172554] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Network Port Scanner
            </h1>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#64748B] dark:text-slate-300">
              Identify network ports, understand exposed services, and explore potential security risks.
            </p>
          </div>

          {/* Three Feature Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 border-t border-[#E2E8F0] pt-8 dark:border-white/10">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF]/80 p-5 dark:border-white/10 dark:bg-[#0B1026]/80"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-sm`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h2 className="font-display text-base font-bold text-[#172554] dark:text-white">
                      {card.title}
                    </h2>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Information Section Explaining What Port Scanning Means */}
          <div className="mt-6 rounded-xl border border-[#635BFF]/20 bg-[#EEF0FF]/70 p-5 dark:bg-indigo-500/10">
            <div className="flex items-start gap-3">
              <BookOpen
                className="mt-0.5 h-5 w-5 shrink-0 text-[#635BFF] dark:text-[#A78BFA]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-sm sm:text-base font-bold text-[#172554] dark:text-white">
                  What Does Port Scanning Mean?
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#172554]/85 dark:text-slate-300">
                  Network ports act as numbered communication endpoints (0–65535) that allow operating systems to route traffic to specific services like HTTPS (443) or SSH (22). A port scanner checks whether each port is{' '}
                  <strong className="text-[#10B981]">OPEN</strong> (actively accepting connections),{' '}
                  <strong className="text-[#172554] dark:text-slate-200">CLOSED</strong> (reachable, but no service listening), or{' '}
                  <strong className="text-[#F59E0B]">FILTERED</strong> (blocked or dropped by a firewall). Security analysts use port discovery to audit exposed services and verify firewall rules.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. SCANNER INPUT INTERFACE */}
        {!selectedPort && (
          <div className="aurora-card p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                  Target Configuration (Simulation)
                </h2>
                <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
                  Configure a localhost, private network, or demonstration target below. No real packets or external requests are sent.
                </p>
              </div>

              <button
                type="button"
                onClick={handleLoadSampleTarget}
                disabled={isScanning}
                className="aurora-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>LOAD SAMPLE TARGET</span>
              </button>
            </div>

            <form onSubmit={handleStartScanning} noValidate className="mt-6 space-y-5">
              {/* Target Scope Selector */}
              <div>
                <span className="block text-sm font-semibold text-[#172554] dark:text-slate-200">
                  Target Scope
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      { id: 'localhost', label: 'Localhost (127.0.0.1)', hint: 'Loopback dev host' },
                      { id: 'private', label: 'Private Network (192.168.x.x)', hint: 'Internal lab subnet' },
                      { id: 'demo', label: 'Demo Target', hint: 'Reserved 198.51.100.x' },
                    ] as const
                  ).map((item) => {
                    const isSelected = scope === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={isScanning}
                        onClick={() => handleScopeChange(item.id)}
                        className={`rounded-xl border px-4 py-3 text-left transition-all ${
                          isSelected
                            ? 'border-[#635BFF] bg-[#EEF0FF] dark:bg-indigo-500/15'
                            : 'border-[#E2E8F0] bg-[#F5F9FF] hover:border-[#635BFF]/50 dark:border-white/10 dark:bg-[#0B1026]'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#172554] dark:text-white">
                          {item.label}
                        </div>
                        <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                          {item.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <div>
                  <label
                    htmlFor="port-target-ip"
                    className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
                  >
                    Target IP Address
                  </label>
                  <input
                    id="port-target-ip"
                    type="text"
                    disabled={isScanning}
                    value={targetIp}
                    onChange={(e) => setTargetIp(e.target.value)}
                    placeholder="e.g., 192.168.1.10"
                    className="font-mono-tech mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="port-domain-name"
                    className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
                  >
                    Domain Name (optional)
                  </label>
                  <input
                    id="port-domain-name"
                    type="text"
                    disabled={isScanning}
                    value={domainName}
                    onChange={(e) => setDomainName(e.target.value)}
                    placeholder="e.g., lab-server.local"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="port-scan-type"
                    className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
                  >
                    Scan Type
                  </label>
                  <select
                    id="port-scan-type"
                    disabled={isScanning}
                    value={scanType}
                    onChange={(e) => setScanType(e.target.value as ScanType)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                  >
                    <option value="Quick Scan">Quick Scan (6 Core Ports)</option>
                    <option value="Common Ports Scan">Common Ports Scan (10 Ports)</option>
                    <option value="Full Demo Scan">Full Demo Scan (15 Ports)</option>
                  </select>
                </div>
              </div>

              {validationError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-[#EF4444] dark:border-red-500/35 dark:bg-red-500/10 dark:text-red-300"
                >
                  <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{validationError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <span className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                  <Info className="h-4 w-4 text-[#635BFF]" aria-hidden="true" />
                  <span>
                    External public IP scanning is disabled; all scan results are generated locally from predefined profiles.
                  </span>
                </span>

                <button
                  type="submit"
                  disabled={isScanning}
                  className="aurora-btn-primary inline-flex items-center gap-2.5 rounded-xl px-7 py-3.5 text-sm font-bold disabled:opacity-60 whitespace-nowrap"
                >
                  {isScanning ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isScanning ? 'SIMULATING SCAN...' : 'START SCANNING'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 3. ANIMATED PORT SCANNING SIMULATION */}
        {isScanning && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-[18px] border border-[#635BFF]/30 bg-gradient-to-br from-[#172554] via-[#1E1B4B] to-[#172554] p-6 sm:p-8 text-white shadow-[0_24px_48px_-14px_rgba(99,91,255,0.35)]"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-5">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#38BDF8]">
                  <Terminal className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="font-mono-tech text-xs font-semibold text-[#00BFA6]">
                    CYBERSHIELD PORT SIMULATOR · RUNNING
                  </div>
                  <h2 className="font-display text-xl font-bold text-white">
                    Target: <span className="font-mono-tech text-[#38BDF8]">{targetIp}</span>
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div>
                  <div className="text-[11px] text-slate-300">Ports Checked</div>
                  <div className="font-mono-tech text-lg font-bold text-white tabular-nums">
                    {portsCheckedCount} / {totalPortsPlanned}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-300">Progress</div>
                  <div className="font-display text-2xl font-bold text-[#38BDF8] tabular-nums">
                    {scanProgress}%
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tech text-slate-300">
                <span>
                  Current Port:{' '}
                  <strong className="text-[#00BFA6]">
                    {currentPortSim
                      ? `Port ${currentPortSim.port} (${currentPortSim.service})`
                      : 'Preparing...'}
                  </strong>
                </span>
                <span>Status: {PORT_SCAN_STAGES[scanStageIndex]}</span>
              </div>

              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#635BFF] via-[#38BDF8] to-[#00BFA6] transition-all duration-75"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
            </div>

            <ol className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {PORT_SCAN_STAGES.map((stage, idx) => {
                const isDone = idx < scanStageIndex || scanProgress === 100;
                const isCurrent = idx === scanStageIndex && scanProgress < 100;
                return (
                  <li
                    key={stage}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                      isCurrent
                        ? 'border-[#38BDF8] bg-[#635BFF]/25 text-white'
                        : isDone
                          ? 'border-[#00BFA6]/40 bg-[#00BFA6]/15 text-teal-200'
                          : 'border-white/10 bg-white/[0.03] text-slate-400'
                    }`}
                  >
                    <span className="truncate font-medium">
                      {idx + 1}. {stage}
                    </span>
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00BFA6]" aria-hidden="true" />
                    ) : isCurrent ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#38BDF8]" aria-hidden="true" />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* 7. DETAILED PORT REPORT VIEW */}
        {selectedPort && currentScan && (
          <PortDetailReport
            targetIp={currentScan.targetIp}
            domainName={currentScan.domainName}
            port={selectedPort}
            onBack={() => setSelectedPort(null)}
          />
        )}

        {/* 5 & 6. SCANNING RESULTS DASHBOARD + PORT SECURITY ANALYSIS */}
        {!isScanning && !selectedPort && currentScan && (
          <div className="space-y-6">
            <div className="aurora-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
                  SIMULATED SCAN RESULTS · {currentScan.scanType.toUpperCase()}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[#172554] dark:text-white">
                  Target:{' '}
                  <span className="font-mono-tech">{currentScan.targetIp}</span>{' '}
                  <span className="text-sm font-medium text-[#64748B] dark:text-slate-400">
                    ({currentScan.domainName})
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                  Completed {currentScan.scanDate} · Overall Risk:{' '}
                  <strong
                    className={
                      currentScan.overallRisk === 'High'
                        ? 'text-[#EF4444]'
                        : currentScan.overallRisk === 'Medium'
                          ? 'text-[#F59E0B]'
                          : 'text-[#10B981]'
                    }
                  >
                    {currentScan.overallRisk}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => downloadPortScanPdf(currentScan)}
                className="aurora-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Report (PDF)</span>
              </button>
            </div>

            {/* 4 Statistic Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="aurora-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Total Ports Checked
                  </span>
                  <Network className="h-5 w-5 text-[#635BFF]" aria-hidden="true" />
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-[#172554] dark:text-white tabular-nums">
                  {currentScan.totalChecked}
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  {currentScan.scanType}
                </p>
              </div>

              <div className="aurora-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Open Ports
                  </span>
                  <Activity className="h-5 w-5 text-[#10B981]" aria-hidden="true" />
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-[#10B981] tabular-nums">
                  {currentScan.openCount}
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  Accepting simulated connections
                </p>
              </div>

              <div className="aurora-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Closed Ports
                  </span>
                  <Shield className="h-5 w-5 text-[#64748B]" aria-hidden="true" />
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-[#64748B] dark:text-slate-300 tabular-nums">
                  {currentScan.closedCount}
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  No active listener detected
                </p>
              </div>

              <div className="aurora-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Filtered Ports
                  </span>
                  <Filter className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-[#F59E0B] tabular-nums">
                  {currentScan.filteredCount}
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  Protected by firewall rules
                </p>
              </div>
            </div>

            {/* Port Results Table */}
            <div className="aurora-card overflow-hidden">
              <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5 lg:flex-row lg:items-center lg:justify-between dark:border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'ALL', label: `All Ports (${currentScan.totalChecked})` },
                      { id: 'OPEN', label: `Open (${currentScan.openCount})` },
                      { id: 'CLOSED', label: `Closed (${currentScan.closedCount})` },
                      { id: 'FILTERED', label: `Filtered (${currentScan.filteredCount})` },
                    ] as const
                  ).map((tab) => {
                    const isSelected = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#635BFF] text-white shadow-sm'
                            : 'border border-[#E2E8F0] bg-[#F5F9FF] text-[#64748B] hover:border-[#635BFF] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full lg:w-72">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search port number or service..."
                    aria-label="Search ports or services"
                    className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] pl-9 pr-3 text-sm text-[#172554] placeholder:text-[#64748B] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F5F9FF] text-xs font-semibold text-[#64748B] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-400">
                      <th className="py-3.5 px-5 whitespace-nowrap">Port Number</th>
                      <th className="py-3.5 px-4">Service</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Protocol</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Risk Level</th>
                      <th className="py-3.5 px-5 text-right whitespace-nowrap">View Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm dark:divide-white/10">
                    {filteredPorts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 px-5 text-center text-sm text-[#64748B] dark:text-slate-400"
                        >
                          No ports match your current filter or search term.
                        </td>
                      </tr>
                    ) : (
                      filteredPorts.map((port) => {
                        const statusColor =
                          port.status === 'OPEN'
                            ? 'text-[#10B981]'
                            : port.status === 'FILTERED'
                              ? 'text-[#F59E0B]'
                              : 'text-[#64748B] dark:text-slate-400';

                        const statusDot =
                          port.status === 'OPEN'
                            ? 'bg-[#10B981]'
                            : port.status === 'FILTERED'
                              ? 'bg-[#F59E0B]'
                              : 'bg-slate-400';

                        const riskColor =
                          port.effectiveRisk === 'High'
                            ? 'text-[#EF4444]'
                            : port.effectiveRisk === 'Medium'
                              ? 'text-[#F59E0B]'
                              : 'text-[#10B981]';

                        return (
                          <tr
                            key={port.port}
                            className="transition-colors hover:bg-[#F5F9FF] dark:hover:bg-white/[0.03]"
                          >
                            <td className="py-3.5 px-5 font-mono-tech font-bold text-[#635BFF] dark:text-[#38BDF8] tabular-nums whitespace-nowrap">
                              {port.port}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-[#172554] dark:text-white">
                                {port.service}
                              </div>
                              <div className="text-xs text-[#64748B] dark:text-slate-400">
                                {port.summary}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono-tech text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                              {port.protocol}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-2 text-xs font-bold ${statusColor}`}
                              >
                                <span
                                  className={`h-2 w-2 rounded-full ${statusDot}`}
                                  aria-hidden="true"
                                />
                                <span>{port.status}</span>
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`text-xs font-bold ${riskColor}`}>
                                {port.effectiveRisk}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedPort(port)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] transition-colors hover:border-[#635BFF] hover:text-[#635BFF] dark:border-white/15 dark:bg-[#0B1026] dark:text-white dark:hover:border-[#A78BFA]"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>View Details</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 6. OPEN PORTS SECURITY ANALYSIS */}
            <div className="aurora-card p-6 sm:p-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                    Port Security Analysis (Open Ports)
                  </h3>
                  <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
                    Detailed risk context for each open port. Open ports are not automatically dangerous—risk depends on service configuration and network exposure.
                  </p>
                </div>
              </div>

              {openPortsList.length === 0 ? (
                <p className="mt-5 text-sm text-[#64748B] dark:text-slate-400">
                  No open ports were simulated in this scan profile.
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {openPortsList.map((port) => {
                    const riskColor =
                      port.effectiveRisk === 'High'
                        ? 'text-[#EF4444]'
                        : port.effectiveRisk === 'Medium'
                          ? 'text-[#F59E0B]'
                          : 'text-[#10B981]';

                    return (
                      <div
                        key={port.port}
                        className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-white/10 dark:bg-[#0B1026]"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                            <span className="font-mono-tech text-[#172554] dark:text-white">
                              PORT: {port.port} · SERVICE: {port.service}
                            </span>
                            <span className="flex items-center gap-2">
                              <span className="text-[#10B981]">OPEN</span>
                              <span aria-hidden="true" className="text-slate-400">·</span>
                              <span className={riskColor}>
                                RISK LEVEL: {port.effectiveRisk.toUpperCase()}
                              </span>
                            </span>
                          </div>

                          <p className="mt-3 text-sm leading-relaxed text-[#172554]/90 dark:text-slate-200">
                            <strong className="text-[#172554] dark:text-white">Explanation: </strong>
                            {port.openExplanation}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                            <strong className="text-[#635BFF] dark:text-[#A78BFA]">Recommendation: </strong>
                            {port.recommendation}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-white/10 flex items-center justify-between gap-3">
                          <span className="text-xs text-[#64748B] dark:text-slate-400">
                            {port.configNote}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedPort(port)}
                            className="shrink-0 text-xs font-semibold text-[#635BFF] hover:underline dark:text-[#A78BFA]"
                          >
                            View Details →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 8. SCAN HISTORY SECTION */}
        <div className="aurora-card p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#635BFF] dark:bg-indigo-500/20 dark:text-[#A78BFA]">
                <History className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                  Scan History (Demo Session)
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Stored locally in your browser to revisit previous simulated scan reports.
                </p>
              </div>
            </div>

            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#EF4444] transition-colors hover:bg-red-100 dark:border-red-500/35 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear History</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="mt-5 text-sm text-[#64748B] dark:text-slate-400">
              No simulated scans recorded yet. Run a scan above to save it to your demonstration history.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F5F9FF] text-xs font-semibold text-[#64748B] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-400">
                    <th className="py-3 px-4">Target Name</th>
                    <th className="py-3 px-4 whitespace-nowrap">Target IP</th>
                    <th className="py-3 px-4 whitespace-nowrap">Scan Date</th>
                    <th className="py-3 px-4 whitespace-nowrap">Scan Type</th>
                    <th className="py-3 px-4 whitespace-nowrap">Open Ports</th>
                    <th className="py-3 px-4 whitespace-nowrap">Overall Risk</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm dark:divide-white/10">
                  {history.map((item) => {
                    const riskClass =
                      item.overallRisk === 'High'
                        ? 'text-[#EF4444]'
                        : item.overallRisk === 'Medium'
                          ? 'text-[#F59E0B]'
                          : 'text-[#10B981]';

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#F5F9FF] dark:hover:bg-white/[0.03]"
                      >
                        <td className="py-3 px-4 font-semibold text-[#172554] dark:text-white">
                          {item.domainName}
                        </td>
                        <td className="py-3 px-4 font-mono-tech text-xs text-[#635BFF] dark:text-[#38BDF8] whitespace-nowrap">
                          {item.targetIp}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap tabular-nums">
                          {item.scanDate}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#172554] dark:text-slate-300 whitespace-nowrap">
                          {item.scanType}
                        </td>
                        <td className="py-3 px-4 font-mono-tech text-xs font-bold text-[#10B981] tabular-nums whitespace-nowrap">
                          {item.openCount} / {item.totalChecked}
                        </td>
                        <td className={`py-3 px-4 text-xs font-bold whitespace-nowrap ${riskClass}`}>
                          {item.overallRisk}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleLoadHistoryRecord(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] hover:border-[#635BFF] hover:text-[#635BFF] dark:border-white/15 dark:bg-[#0B1026] dark:text-white dark:hover:border-[#A78BFA]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Report</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
