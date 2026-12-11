import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Database,
  Eye,
  FileDown,
  Globe,
  HelpCircle,
  History,
  Radar,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  analyzeIpAgainstDemoDatabase,
  IP_ANALYSIS_STAGES,
  SAMPLE_IP_PRESETS,
  validateIpv4Input,
  type IpReputationRecord,
} from '../../data/ipReputationData';
import { downloadIpReputationPdf } from '../../utils/ipReportPdf';
import {
  getBlacklistBadgeStyle,
  getReputationBadgeStyle,
  getScoreStrokeColor,
  getThreatLevelStyle,
  IpDetailReportModal,
} from './IpDetailReportModal';

interface IpReputationPageProps {
  onBackHome: () => void;
}

const HISTORY_STORAGE_KEY = 'cybershield_ip_lookup_history';

const FEATURE_CARDS = [
  {
    title: 'IP Reputation Analysis',
    description:
      'Evaluate IPv4 addresses against structured demonstration reputation datasets and RFC address classifications.',
    icon: Globe,
    gradient: 'from-[#00BFA6] to-[#38BDF8]',
  },
  {
    title: 'Threat Intelligence',
    description:
      'Review malware, phishing, spam, brute-force, port scanning, and botnet indicators with sample report counts.',
    icon: Radar,
    gradient: 'from-[#635BFF] to-[#38BDF8]',
  },
  {
    title: 'Suspicious Activity Detection',
    description:
      'Inspect DNSBL, spam, malware, and threat-intelligence sample database statuses alongside normalized risk scores.',
    icon: AlertTriangle,
    gradient: 'from-[#A78BFA] to-[#635BFF]',
  },
  {
    title: 'Security Recommendations',
    description:
      'Receive actionable defensive guidance, review lookup history, and export PDF demonstration reports.',
    icon: ShieldCheck,
    gradient: 'from-emerald-500 to-[#00BFA6]',
  },
] as const;

const EDUCATION_TOPICS = [
  {
    term: 'What is an IP address?',
    explanation:
      'An Internet Protocol (IP) address is a unique numerical identifier (such as 198.51.100.42 in IPv4) assigned to devices so packets can be routed across local networks and the internet.',
    example:
      'Example: Public DNS server 8.8.8.8 routes DNS queries worldwide, while 192.168.1.25 is only valid inside a private home or campus LAN.',
  },
  {
    term: 'What is IP reputation?',
    explanation:
      'IP reputation is a trust score or classification reflecting how an address has historically behaved on networks—whether it sends legitimate traffic or exhibits abusive patterns.',
    example:
      'Example: A corporate mail server with valid SPF/DKIM records maintains a TRUSTED reputation, whereas a host sending credential-stuffing traffic drops to MALICIOUS.',
  },
  {
    term: 'What is a malicious IP?',
    explanation:
      'A malicious IP is an address observed conducting confirmed cyberattacks, hosting malware payloads, acting as a command-and-control (C2) node, or launching phishing and brute-force campaigns.',
    example:
      'Example: In our demo dataset, 198.51.100.201 represents a C2 beaconing host with a high threat score of 92/100.',
  },
  {
    term: 'What is an IP blacklist?',
    explanation:
      'An IP blacklist (such as a DNSBL or threat-feed blocklist) is a maintained registry of IP addresses flagged for spam, malware distribution, or active network abuse so firewalls and mail servers can block them automatically.',
    example:
      'Example: An email gateway queries a DNSBL; if an incoming sender IP is LISTED, the message can be rejected or quarantined.',
  },
  {
    term: 'What is threat intelligence?',
    explanation:
      'Threat intelligence is evidence-based context gathered from network sensors, honeypots, and security telemetry that helps defenders recognize attacker infrastructure and respond quickly.',
    example:
      'Example: Correlating 46 brute-force reports with SSH port sweeps allows SOC analysts to block an attacker before a login succeeds.',
  },
  {
    term: 'What is a botnet?',
    explanation:
      'A botnet is a network of compromised computers, servers, or IoT devices controlled remotely by an attacker to amplify DDoS floods, spread malware, or spray stolen passwords.',
    example:
      'Example: Sample IP 192.0.2.211 illustrates a compromised botnet participant performing coordinated brute-force and scanning probes.',
  },
  {
    term: 'Why suspicious IP addresses should be investigated',
    explanation:
      'Suspicious IPs may represent early-stage reconnaissance (like directory probing or port sweeps), shared VPN exit nodes, or newly compromised servers before full attacks occur.',
    example:
      'Example: Investigating intermittent probing from 198.51.100.42 lets defenders close exposed admin ports and enable rate-limiting early.',
  },
];

function loadSavedHistory(): IpReputationRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as IpReputationRecord[]) : [];
  } catch {
    return [];
  }
}

export function IpReputationPage({ onBackHome }: IpReputationPageProps) {
  const [ipInput, setIpInput] = useState('203.0.113.105');
  const [sampleIndex, setSampleIndex] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [activeResult, setActiveResult] = useState<IpReputationRecord | null>(null);
  const [history, setHistory] = useState<IpReputationRecord[]>(() =>
    loadSavedHistory()
  );
  const [historySearch, setHistorySearch] = useState('');
  const [modalRecord, setModalRecord] = useState<IpReputationRecord | null>(null);

  const analyzerRef = useRef<HTMLElement | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors in restricted iframe environments
    }
  }, [history]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const scrollToAnalyzer = () => {
    analyzerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const runAnalysisForIp = (rawValue: string) => {
    const check = validateIpv4Input(rawValue);
    if (!check.valid) {
      setValidationError(check.error ?? 'Invalid IPv4 address.');
      return;
    }

    setValidationError(null);
    setIpInput(check.normalized);
    clearTimers();
    setIsAnalyzing(true);
    setStageIndex(0);
    setProgress(8);

    const totalStages = IP_ANALYSIS_STAGES.length;
    IP_ANALYSIS_STAGES.forEach((_, idx) => {
      const delay = idx * 240;
      const timerId = window.setTimeout(() => {
        setStageIndex(idx);
        setProgress(Math.round(((idx + 1) / totalStages) * 100));
      }, delay);
      timersRef.current.push(timerId);
    });

    const finishTimer = window.setTimeout(() => {
      const record = analyzeIpAgainstDemoDatabase(check.normalized);
      setActiveResult(record);
      setHistory((prev) => [record, ...prev].slice(0, 30));
      setIsAnalyzing(false);
    }, totalStages * 240 + 180);

    timersRef.current.push(finishTimer);
  };

  const handleCheckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysisForIp(ipInput);
  };

  const handleLoadSampleIp = () => {
    const preset = SAMPLE_IP_PRESETS[sampleIndex % SAMPLE_IP_PRESETS.length];
    setSampleIndex((prev) => (prev + 1) % SAMPLE_IP_PRESETS.length);
    setIpInput(preset.ip);
    setValidationError(null);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeResult?.id === id) {
      setActiveResult(null);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const filteredHistory = history.filter((item) => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.ipAddress.toLowerCase().includes(q) ||
      item.reputationStatus.toLowerCase().includes(q) ||
      item.primaryThreatCategory.toLowerCase().includes(q)
    );
  });

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const activeScore = activeResult ? activeResult.threatScore : 0;
  const dashOffset =
    circumference - (Math.min(100, Math.max(0, activeScore)) / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#F5F9FF] pb-20 pt-8 text-[#172554] dark:bg-[#0B1026] dark:text-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#172554] shadow-xs transition-colors hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-slate-200 dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to CYBERSHIELD Home</span>
        </button>

        {/* 1. IP Reputation Checker Landing Header */}
        <section className="aurora-card relative mt-6 overflow-hidden bg-gradient-to-br from-[#F5F9FF] via-white to-[#EEF0FF] p-6 sm:p-10 dark:from-[#111836] dark:via-[#111836] dark:to-[#18224A]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#635BFF]/25 bg-[#EEF0FF] px-3 py-1 text-xs font-bold text-[#635BFF] dark:border-[#A78BFA]/30 dark:bg-[#635BFF]/15 dark:text-[#A78BFA]">
                <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>DEMONSTRATION DATA · THREAT INTELLIGENCE SIMULATOR</span>
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#172554] sm:text-4xl dark:text-white">
                IP Reputation Checker
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg dark:text-[#94A3B8]">
                Analyze IP addresses, identify suspicious activity, and understand potential network security threats.
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={scrollToAnalyzer}
                className="aurora-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold tracking-wide"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>CHECK IP REPUTATION</span>
              </button>
            </div>
          </div>

          {/* Four Feature Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="aurora-card p-5"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-sm`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-base font-bold text-[#172554] dark:text-white">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. IP Input Interface + Sample Presets */}
        <section
          ref={analyzerRef}
          className="aurora-card mt-8 p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                IPv4 Threat Lookup Console
              </h2>
              <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                Uses CYBERSHIELD&apos;s predefined demonstration IP reputation database and RFC IPv4 classification rules. No external network calls are made.
              </p>
            </div>
            <span className="rounded-lg border border-amber-500/35 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              DEMONSTRATION DATA ONLY
            </span>
          </div>

          <form onSubmit={handleCheckSubmit} className="mt-5 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={ipInput}
                onChange={(e) => {
                  setIpInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Enter an IPv4 address..."
                aria-label="Enter an IPv4 address"
                className="font-mono-tech w-full rounded-xl border border-slate-200 bg-[#F5F9FF] py-3.5 pl-12 pr-4 text-sm text-[#172554] placeholder:text-slate-400 focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#38BDF8]"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isAnalyzing}
                className="aurora-btn-primary inline-flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold disabled:opacity-60 sm:flex-initial"
              >
                <Activity className="h-4 w-4" aria-hidden="true" />
                <span>{isAnalyzing ? 'Analyzing...' : 'Check Reputation'}</span>
              </button>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleLoadSampleIp}
                className="aurora-btn-secondary inline-flex flex-1 items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold disabled:opacity-60 sm:flex-initial"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Load Sample IP</span>
              </button>
            </div>
          </form>

          {/* Validation error */}
          {validationError && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Quick-Select Sample Presets */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
              Quick Demo Presets:
            </span>
            {SAMPLE_IP_PRESETS.map((preset) => (
              <button
                key={preset.ip}
                type="button"
                disabled={isAnalyzing}
                onClick={() => runAnalysisForIp(preset.ip)}
                className="rounded-lg border border-slate-200 bg-[#F5F9FF] px-2.5 py-1.5 text-xs font-medium text-[#172554] transition-colors hover:border-[#635BFF] hover:text-[#635BFF] disabled:opacity-60 dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-[#94A3B8] dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8]"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* 3. 7-Stage Animated Analysis */}
          {isAnalyzing && (
            <div
              aria-live="polite"
              className="mt-6 rounded-2xl border border-[#635BFF]/30 bg-[#EEF0FF]/70 p-5 dark:border-[#38BDF8]/30 dark:bg-[#18224A]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#635BFF] dark:text-[#38BDF8]">
                  <Radar className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Running Threat Intelligence Analysis...</span>
                </div>
                <span className="font-mono-tech text-sm font-bold text-[#172554] dark:text-white tabular-nums">
                  {progress}%
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#0B1026]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#635BFF] via-[#38BDF8] to-[#00BFA6] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {IP_ANALYSIS_STAGES.map((stage, idx) => {
                  const isDone = idx < stageIndex;
                  const isCurrent = idx === stageIndex;
                  return (
                    <div
                      key={stage}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                        isCurrent
                          ? 'border-[#635BFF] bg-white font-bold text-[#635BFF] dark:border-[#38BDF8] dark:bg-[#111836] dark:text-[#38BDF8]'
                          : isDone
                            ? 'border-[#00BFA6]/35 bg-[#00BFA6]/10 text-[#059669] dark:text-[#00BFA6]'
                            : 'border-slate-200 bg-white/70 text-[#64748B] dark:border-[#A78BFA]/15 dark:bg-[#0B1026] dark:text-[#94A3B8]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{stage}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* 4. IP Reputation Dashboard & Detailed Sections */}
        {activeResult && !isAnalyzing && (
          <div className="mt-8 space-y-8">
            {/* Overview Dashboard */}
            <section className="aurora-card p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6 dark:border-[#A78BFA]/15">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
                      DEMONSTRATION DATA · IP REPUTATION DASHBOARD
                    </span>
                    <span className="rounded-md border border-slate-200 bg-[#F5F9FF] px-2 py-0.5 font-mono-tech text-[11px] font-semibold text-[#64748B] dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-[#94A3B8]">
                      Checked: {activeResult.lookupDate}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <h2 className="font-mono-tech text-2xl font-bold text-[#172554] sm:text-3xl dark:text-white">
                      {activeResult.ipAddress}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold ${getReputationBadgeStyle(
                        activeResult.reputationStatus
                      )}`}
                    >
                      {activeResult.reputationStatus === 'TRUSTED' ? (
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      ) : activeResult.reputationStatus === 'SUSPICIOUS' ? (
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                      ) : activeResult.reputationStatus === 'MALICIOUS' ? (
                        <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{activeResult.reputationStatus}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalRecord(activeResult)}
                    className="aurora-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>View Report</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadIpReputationPdf(activeResult)}
                    className="aurora-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold"
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>DOWNLOAD IP REPORT</span>
                  </button>
                </div>
              </div>

              {/* Circular Threat Meter + Metadata Grid */}
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-[#F5F9FF] p-6 lg:col-span-4 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]">
                  <div className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
                    THREAT SCORE (0–100 RISK SCALE)
                  </div>
                  <div className="relative mt-4 flex h-36 w-36 items-center justify-center">
                    <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
                      <circle
                        cx="64"
                        cy="64"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-slate-200 dark:text-slate-800"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r={radius}
                        fill="none"
                        stroke={getScoreStrokeColor(activeResult.threatScore)}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-mono-tech text-3xl font-bold text-[#172554] dark:text-white tabular-nums">
                        {activeResult.threatScore}
                      </span>
                      <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        of 100
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono-tech text-xs font-bold text-[#172554] dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white">
                    {activeResult.riskTier}
                  </div>
                  <div className="mt-2 text-center text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    0–20 Low · 21–40 Guarded · 41–60 Moderate · 61–80 High · 81–100 Critical
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
                  {[
                    { label: 'IP Version', value: activeResult.ipVersion },
                    { label: 'Address Type', value: activeResult.addressType },
                    {
                      label: 'Sample Country Information',
                      value: activeResult.sampleCountryContext,
                    },
                    { label: 'Network Category', value: activeResult.networkCategory },
                    {
                      label: 'Reputation Status',
                      value: activeResult.reputationStatus,
                    },
                    {
                      label: 'Threat Score',
                      value: `${activeResult.threatScore}/100 (${activeResult.riskTier})`,
                    },
                  ].map((field) => (
                    <div
                      key={field.label}
                      className="rounded-2xl border border-slate-200 bg-[#F5F9FF] p-4 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]"
                    >
                      <div className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        {field.label}
                      </div>
                      <div className="mt-2 text-sm font-bold text-[#172554] dark:text-white">
                        {field.value}
                      </div>
                    </div>
                  ))}

                  <div className="rounded-2xl border border-slate-200 bg-[#F5F9FF] p-4 sm:col-span-2 lg:col-span-3 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]">
                    <div className="text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
                      DETAILED ASSESSMENT SUMMARY (DEMONSTRATION DATA)
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#172554]/85 dark:text-slate-200">
                      {activeResult.summaryExplanation}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 5. Threat Intelligence Analysis (All 7 Categories) */}
            <section className="aurora-card p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                    Threat Intelligence Analysis
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Evaluation across 7 core threat categories from the CYBERSHIELD demonstration repository.
                  </p>
                </div>
                <span className="rounded-lg border border-[#635BFF]/25 bg-[#EEF0FF] px-3 py-1.5 font-mono-tech text-xs font-bold text-[#635BFF] dark:border-[#38BDF8]/30 dark:bg-[#0B1026] dark:text-[#38BDF8] tabular-nums">
                  Total Sample Reports: {activeResult.totalSampleReports}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {activeResult.threatIndicators.map((ind) => (
                  <div
                    key={ind.category}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F5F9FF] p-5 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                          {ind.category}
                        </h3>
                        <span
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${getThreatLevelStyle(
                            ind.threatLevel
                          )}`}
                        >
                          {ind.status} · {ind.threatLevel}
                        </span>
                      </div>

                      <div className="mt-2 font-mono-tech text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                        Sample Reports: {ind.sampleReports}
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-[#172554]/85 dark:text-slate-200">
                        {ind.explanation}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-slate-200/80 pt-3 text-xs dark:border-[#A78BFA]/15">
                      <span className="font-bold text-[#635BFF] dark:text-[#38BDF8]">
                        Recommendation:{' '}
                      </span>
                      <span className="text-[#64748B] dark:text-[#94A3B8]">
                        {ind.recommendation}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 6. Blacklist Status & Security Recommendations */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <section className="aurora-card p-6 sm:p-8 lg:col-span-6">
                <div className="flex items-center gap-2">
                  <Database
                    className="h-5 w-5 text-[#635BFF] dark:text-[#38BDF8]"
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                    Blacklist Status
                  </h2>
                </div>
                <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Note: These results come from CYBERSHIELD&apos;s sample demonstration database, not live external DNSBL queries.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { name: 'DNSBL Status', status: activeResult.blacklistStatus.dnsbl },
                    {
                      name: 'Spam Database Status',
                      status: activeResult.blacklistStatus.spamDb,
                    },
                    {
                      name: 'Malware Database Status',
                      status: activeResult.blacklistStatus.malwareDb,
                    },
                    {
                      name: 'Threat Intelligence Status',
                      status: activeResult.blacklistStatus.threatIntel,
                    },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F5F9FF] p-4 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]"
                    >
                      <span className="text-xs font-semibold text-[#172554] dark:text-slate-200">
                        {item.name}
                      </span>
                      <span
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-bold ${getBlacklistBadgeStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="aurora-card border-[#00BFA6]/30 p-6 sm:p-8 lg:col-span-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className="h-5 w-5 text-[#059669] dark:text-[#00BFA6]"
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                    Security Recommendations
                  </h2>
                </div>
                <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Suggested defensive actions based on the analyzed IP reputation profile.
                </p>

                <ul className="mt-5 space-y-3">
                  {activeResult.recommendations.map((rec, idx) => (
                    <li
                      key={rec}
                      className="flex items-start gap-3 rounded-xl border border-[#00BFA6]/25 bg-[#00BFA6]/8 p-3.5 text-sm text-[#172554] dark:border-[#00BFA6]/25 dark:bg-[#00BFA6]/10 dark:text-slate-100"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00BFA6] text-[11px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {/* 7. IP Lookup History (localStorage) */}
        <section className="aurora-card mt-8 p-6 sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2.5">
              <History
                className="h-5 w-5 text-[#635BFF] dark:text-[#38BDF8]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                  IP Lookup History
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Stored locally in your browser so you can revisit, inspect, or remove past IP checks.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search IP history..."
                  aria-label="Search IP lookup history"
                  className="w-56 rounded-xl border border-slate-200 bg-[#F5F9FF] py-2 pl-9 pr-3 text-xs text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white dark:focus:border-[#38BDF8]"
                />
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/35 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear History</span>
                </button>
              )}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-[#F5F9FF] p-8 text-center text-sm text-[#64748B] dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-[#94A3B8]">
              {history.length === 0
                ? 'No IP lookups recorded yet. Check an IPv4 address above to build your local history.'
                : 'No saved records match your search query.'}
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[#64748B] dark:border-[#A78BFA]/15 dark:text-[#94A3B8]">
                    <th className="py-3 pr-4 font-semibold">IP Address</th>
                    <th className="py-3 pr-4 font-semibold">Lookup Date</th>
                    <th className="py-3 pr-4 font-semibold">Threat Score</th>
                    <th className="py-3 pr-4 font-semibold">Reputation Status</th>
                    <th className="py-3 pr-4 font-semibold">Threat Category</th>
                    <th className="py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-[#A78BFA]/15">
                  {filteredHistory.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F5F9FF]/70 dark:hover:bg-white/[0.02]"
                    >
                      <td className="py-3.5 pr-4 font-mono-tech font-bold text-[#172554] dark:text-white">
                        {item.ipAddress}
                      </td>
                      <td className="py-3.5 pr-4 text-[#64748B] dark:text-[#94A3B8]">
                        {item.lookupDate}
                      </td>
                      <td className="py-3.5 pr-4 font-mono-tech font-bold text-[#172554] dark:text-white tabular-nums">
                        {item.threatScore}/100
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-bold ${getReputationBadgeStyle(
                            item.reputationStatus
                          )}`}
                        >
                          {item.reputationStatus}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-[#172554] dark:text-slate-200">
                        {item.primaryThreatCategory}
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveResult(item);
                              setModalRecord(item);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#635BFF]/30 bg-[#EEF0FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#635BFF] hover:bg-[#635BFF]/15 dark:border-[#38BDF8]/30 dark:bg-[#635BFF]/15 dark:text-[#38BDF8]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Report</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHistoryItem(item.id)}
                            aria-label={`Delete history record for ${item.ipAddress}`}
                            className="inline-flex items-center justify-center rounded-lg border border-red-500/30 bg-red-50 p-1.5 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 8. Security Education Section */}
        <section className="aurora-card mt-8 p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <BookOpen
              className="h-5 w-5 text-[#635BFF] dark:text-[#38BDF8]"
              aria-hidden="true"
            />
            <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
              Understanding IP Reputation
            </h2>
          </div>
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Core network security concepts and practical examples to help students and analysts interpret IP threat intelligence.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {EDUCATION_TOPICS.map((topic) => (
              <article
                key={topic.term}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F5F9FF] p-5 dark:border-[#A78BFA]/15 dark:bg-[#0B1026]"
              >
                <div>
                  <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                    {topic.term}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                    {topic.explanation}
                  </p>
                </div>
                <div className="mt-4 rounded-xl border border-[#635BFF]/20 bg-[#EEF0FF]/70 p-3 text-[11px] leading-relaxed text-[#172554] dark:border-[#38BDF8]/20 dark:bg-[#111836] dark:text-slate-200">
                  {topic.example}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Detailed Report Modal */}
      <IpDetailReportModal
        record={modalRecord}
        onClose={() => setModalRecord(null)}
      />
    </div>
  );
}
