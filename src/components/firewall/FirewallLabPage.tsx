import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  Filter,
  HelpCircle,
  History,
  Info,
  Network,
  Pause,
  Play,
  Plus,
  Power,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Sliders,
  Square,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  DEFAULT_FIREWALL_RULES,
  KNOWLEDGE_LAB_SCENARIOS,
  LIVE_SIMULATION_PRESETS,
  detectSecurityAlertsForEvent,
  evaluateTrafficRequest,
  formatNowTime,
  isValidIpv4,
  isValidPacketPort,
  isValidRuleIp,
  isValidRulePort,
  sortRulesByPriority,
  type AlertSeverity,
  type FirewallActivityLog,
  type FirewallProtocol,
  type FirewallRule,
  type FirewallSecurityAlert,
  type KnowledgeLabScenario,
  type RequestDirection,
  type RuleAction,
  type RulePriority,
  type SimulatedTrafficEvent,
  type TrafficDirection,
} from '../../utils/firewallEngine';
import { downloadFirewallReportPdf } from '../../utils/firewallReportPdf';
import { FirewallFlowDiagram } from './FirewallFlowDiagram';

interface FirewallLabPageProps {
  onBackHome: () => void;
}

const RULES_STORAGE_KEY = 'cybershield_firewall_rules';
const ACTIVITY_STORAGE_KEY = 'cybershield_firewall_activity_logs';

type TrafficFilter = 'ALL' | 'ALLOWED' | 'BLOCKED' | 'SUSPICIOUS';

const FEATURE_CARDS = [
  {
    title: 'Traffic Filtering',
    description:
      'Control which simulated network connections are allowed or blocked.',
    icon: Filter,
    gradient: 'from-orange-500 to-rose-500',
  },
  {
    title: 'Firewall Rules',
    description:
      'Create customized rules based on IP addresses, ports, and protocols.',
    icon: Sliders,
    gradient: 'from-[#635BFF] to-[#A78BFA]',
  },
  {
    title: 'Threat Monitoring',
    description: 'Identify suspicious network activities.',
    icon: ShieldAlert,
    gradient: 'from-[#38BDF8] to-[#635BFF]',
  },
  {
    title: 'Traffic Analysis',
    description: 'Monitor incoming and outgoing network traffic.',
    icon: Activity,
    gradient: 'from-[#00BFA6] to-emerald-500',
  },
];

export function FirewallLabPage({ onBackHome }: FirewallLabPageProps) {
  const simulatorRef = useRef<HTMLDivElement | null>(null);

  // Firewall Master Toggle (simulation only)
  const [firewallEnabled, setFirewallEnabled] = useState(true);

  // Firewall Rules (persisted in localStorage)
  const [rules, setRules] = useState<FirewallRule[]>(() => {
    try {
      const saved = localStorage.getItem(RULES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as FirewallRule[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to defaults
    }
    return DEFAULT_FIREWALL_RULES;
  });

  // Activity Logs (persisted in localStorage)
  const [activityLogs, setActivityLogs] = useState<FirewallActivityLog[]>(() => {
    try {
      const saved = localStorage.getItem(ACTIVITY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as FirewallActivityLog[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(rules));
    } catch {
      // ignore quota errors
    }
  }, [rules]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activityLogs));
    } catch {
      // ignore quota errors
    }
  }, [activityLogs]);

  // Rule Form State (Add & Edit)
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleName, setRuleName] = useState('');
  const [ruleSourceIp, setRuleSourceIp] = useState('ANY');
  const [ruleDestIp, setRuleDestIp] = useState('');
  const [rulePort, setRulePort] = useState('443');
  const [ruleProtocol, setRuleProtocol] = useState<FirewallProtocol>('TCP');
  const [ruleDirection, setRuleDirection] = useState<TrafficDirection>('Incoming');
  const [ruleAction, setRuleAction] = useState<RuleAction>('BLOCK');
  const [rulePriority, setRulePriority] = useState<RulePriority>('HIGH');
  const [ruleFormError, setRuleFormError] = useState('');

  // Manual Traffic Simulator State
  const [pktSourceIp, setPktSourceIp] = useState('192.168.1.105');
  const [pktDestIp, setPktDestIp] = useState('192.168.1.10');
  const [pktPort, setPktPort] = useState('23');
  const [pktProtocol, setPktProtocol] = useState<'TCP' | 'UDP' | 'ICMP'>('TCP');
  const [pktDirection, setPktDirection] = useState<RequestDirection>('Incoming');
  const [pktError, setPktError] = useState('');

  // Simulated Traffic Logs & Security Alerts
  const [trafficLogs, setTrafficLogs] = useState<SimulatedTrafficEvent[]>([]);
  const [latestDecision, setLatestDecision] =
    useState<SimulatedTrafficEvent | null>(null);
  const [alerts, setAlerts] = useState<FirewallSecurityAlert[]>([]);

  // Live Simulation State
  const [isLiveRunning, setIsLiveRunning] = useState(false);
  const [isLivePaused, setIsLivePaused] = useState(false);
  const liveIndexRef = useRef(0);

  // Traffic Monitor Filter & Search
  const [trafficFilter, setTrafficFilter] = useState<TrafficFilter>('ALL');
  const [trafficSearch, setTrafficSearch] = useState('');

  // Knowledge Lab Answers & Results
  const [labAnswers, setLabAnswers] = useState<
    Record<
      string,
      {
        userChoice?: RuleAction;
        simulatedEvent?: SimulatedTrafficEvent;
      }
    >
  >({});

  const appendActivityLog = useCallback(
    (
      activity: string,
      description: string,
      status: FirewallActivityLog['status']
    ) => {
      const entry: FirewallActivityLog = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatNowTime(),
        activity,
        description,
        status,
      };
      setActivityLogs((prev) => [entry, ...prev].slice(0, 60));
    },
    []
  );

  // Process a single simulated packet cleanly against current rules & firewall toggle
  const processSimulatedPacket = useCallback(
    (input: {
      sourceIp: string;
      destinationIp: string;
      port: string;
      protocol: 'TCP' | 'UDP' | 'ICMP';
      direction: RequestDirection;
    }) => {
      const evaluated = evaluateTrafficRequest(input, rules, firewallEnabled);
      setLatestDecision(evaluated);

      setTrafficLogs((prev) => {
        const nextTraffic = [evaluated, ...prev].slice(0, 100);
        const alert = detectSecurityAlertsForEvent(evaluated, prev);
        if (alert) {
          setAlerts((prevAlerts) => [alert, ...prevAlerts].slice(0, 30));
          appendActivityLog(
            'Security Alert',
            `${alert.alertName} from ${alert.sourceIp}:${alert.destinationPort}`,
            'ALERT'
          );
        }
        return nextTraffic;
      });

      appendActivityLog(
        evaluated.action === 'ALLOWED'
          ? 'Allowed Traffic'
          : evaluated.action === 'BLOCKED'
            ? 'Blocked Traffic'
            : 'Unfiltered Traffic',
        `${evaluated.sourceIp} → ${evaluated.destinationIp}:${evaluated.port} (${evaluated.protocol}) — ${evaluated.matchedRuleName}`,
        evaluated.action === 'ALLOWED'
          ? 'ALLOWED'
          : evaluated.action === 'BLOCKED'
            ? 'BLOCKED'
            : 'INFO'
      );

      return evaluated;
    },
    [rules, firewallEnabled, appendActivityLog]
  );

  // Automatic Live Simulation Interval
  useEffect(() => {
    if (!isLiveRunning || isLivePaused) return;

    const timer = window.setInterval(() => {
      const preset =
        LIVE_SIMULATION_PRESETS[
          liveIndexRef.current % LIVE_SIMULATION_PRESETS.length
        ];
      liveIndexRef.current += 1;
      processSimulatedPacket(preset);
    }, 1500);

    return () => window.clearInterval(timer);
  }, [isLiveRunning, isLivePaused, processSimulatedPacket]);

  // Toggle Firewall Master Switch
  const handleToggleFirewall = () => {
    setFirewallEnabled((prev) => {
      const next = !prev;
      appendActivityLog(
        next ? 'Firewall Enabled' : 'Firewall Disabled',
        next
          ? 'Simulated firewall protection activated. Rule filtering is enforced.'
          : 'Simulated firewall disabled. Traffic bypasses rule evaluation.',
        'CONFIG'
      );
      return next;
    });
  };

  // Add or Edit Firewall Rule
  const handleSubmitRule = (e: FormEvent) => {
    e.preventDefault();
    setRuleFormError('');

    const cleanName = ruleName.trim();
    const cleanSource = ruleSourceIp.trim().toUpperCase() === 'ANY' ? 'ANY' : ruleSourceIp.trim();
    const cleanDest =
      !ruleDestIp.trim() || ruleDestIp.trim().toUpperCase() === 'ANY'
        ? 'ANY'
        : ruleDestIp.trim();
    const cleanPort = rulePort.trim().toUpperCase() === 'ANY' ? 'ANY' : rulePort.trim();

    if (!cleanName) {
      setRuleFormError('Please enter a descriptive Rule Name.');
      return;
    }
    if (!isValidRuleIp(cleanSource)) {
      setRuleFormError('Source IP must be a valid IPv4 address (e.g., 192.168.1.50) or ANY.');
      return;
    }
    if (!isValidRuleIp(cleanDest)) {
      setRuleFormError(
        'Destination IP must be a valid IPv4 address, ANY, or left blank.'
      );
      return;
    }
    if (!isValidRulePort(cleanPort)) {
      setRuleFormError('Port Number must be between 1 and 65535, or ANY.');
      return;
    }

    if (editingRuleId) {
      setRules((prev) =>
        prev.map((r) =>
          r.id === editingRuleId
            ? {
                ...r,
                name: cleanName,
                sourceIp: cleanSource,
                destinationIp: cleanDest,
                port: cleanPort,
                protocol: ruleProtocol,
                direction: ruleDirection,
                action: ruleAction,
                priority: rulePriority,
              }
            : r
        )
      );
      appendActivityLog(
        'Rule Modified',
        `Updated rule ${editingRuleId} ("${cleanName}") → ${ruleAction} ${ruleProtocol}:${cleanPort}`,
        'CONFIG'
      );
      setEditingRuleId(null);
    } else {
      const nextNum =
        rules.reduce((max, r) => {
          const m = r.id.match(/\d+/);
          return m ? Math.max(max, Number(m[0])) : max;
        }, 0) + 1;
      const newRule: FirewallRule = {
        id: `FW-${String(nextNum).padStart(3, '0')}`,
        name: cleanName,
        sourceIp: cleanSource,
        destinationIp: cleanDest,
        port: cleanPort,
        protocol: ruleProtocol,
        direction: ruleDirection,
        action: ruleAction,
        priority: rulePriority,
        enabled: true,
        isDefault: false,
      };
      setRules((prev) => [newRule, ...prev]);
      appendActivityLog(
        'Rule Created',
        `Added ${newRule.id} ("${newRule.name}"): ${newRule.action} ${newRule.sourceIp} (${newRule.protocol}:${newRule.port})`,
        'CONFIG'
      );
    }

    setRuleName('');
    setRuleSourceIp('ANY');
    setRuleDestIp('');
    setRulePort('443');
    setRuleProtocol('TCP');
    setRuleDirection('Incoming');
    setRuleAction('BLOCK');
    setRulePriority('HIGH');
  };

  const handleEditRule = (rule: FirewallRule) => {
    setEditingRuleId(rule.id);
    setRuleName(rule.name);
    setRuleSourceIp(rule.sourceIp);
    setRuleDestIp(rule.destinationIp === 'ANY' ? '' : rule.destinationIp);
    setRulePort(rule.port);
    setRuleProtocol(rule.protocol);
    setRuleDirection(rule.direction);
    setRuleAction(rule.action);
    setRulePriority(rule.priority);
    setRuleFormError('');
  };

  const handleToggleRuleStatus = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => {
        if (r.id !== ruleId) return r;
        const nextEnabled = !r.enabled;
        appendActivityLog(
          'Rule Modified',
          `${nextEnabled ? 'Enabled' : 'Disabled'} rule ${r.id} ("${r.name}")`,
          'CONFIG'
        );
        return { ...r, enabled: nextEnabled };
      })
    );
  };

  const handleChangeRulePriority = (ruleId: string, priority: RulePriority) => {
    setRules((prev) =>
      prev.map((r) => {
        if (r.id !== ruleId) return r;
        appendActivityLog(
          'Rule Priority Changed',
          `Changed ${r.id} ("${r.name}") priority to ${priority}`,
          'CONFIG'
        );
        return { ...r, priority };
      })
    );
  };

  const handleDeleteRule = (rule: FirewallRule) => {
    setRules((prev) => prev.filter((r) => r.id !== rule.id));
    if (editingRuleId === rule.id) {
      setEditingRuleId(null);
    }
    appendActivityLog(
      'Rule Deleted',
      `Deleted firewall rule ${rule.id} ("${rule.name}")`,
      'CONFIG'
    );
  };

  const handleResetDefaultRules = () => {
    setRules(DEFAULT_FIREWALL_RULES);
    setEditingRuleId(null);
    appendActivityLog(
      'Rules Reset',
      'Restored the 6 predefined demonstration firewall rules.',
      'CONFIG'
    );
  };

  // Manual Traffic Simulator Submission
  const handleManualSimulate = (e: FormEvent) => {
    e.preventDefault();
    setPktError('');

    if (!isValidIpv4(pktSourceIp)) {
      setPktError('Enter a valid Source IPv4 address (e.g., 192.168.1.105).');
      return;
    }
    if (!isValidIpv4(pktDestIp)) {
      setPktError('Enter a valid Destination IPv4 address (e.g., 192.168.1.10).');
      return;
    }
    if (!isValidPacketPort(pktPort)) {
      setPktError('Enter a valid Destination Port number between 0 and 65535.');
      return;
    }

    processSimulatedPacket({
      sourceIp: pktSourceIp.trim(),
      destinationIp: pktDestIp.trim(),
      port: pktPort.trim(),
      protocol: pktProtocol,
      direction: pktDirection,
    });
  };

  // Knowledge Lab Handler
  const handleRunKnowledgeScenario = (
    scenario: KnowledgeLabScenario,
    userChoice?: RuleAction
  ) => {
    const simulatedEvent = processSimulatedPacket({
      sourceIp: scenario.sourceIp,
      destinationIp: scenario.destinationIp,
      port: scenario.port,
      protocol: scenario.protocol,
      direction: scenario.direction,
    });

    setLabAnswers((prev) => ({
      ...prev,
      [scenario.id]: {
        userChoice: userChoice ?? prev[scenario.id]?.userChoice,
        simulatedEvent,
      },
    }));
  };

  // Dynamic Dashboard Statistics
  const stats = useMemo(() => {
    const totalRequests = trafficLogs.length;
    const allowedCount = trafficLogs.filter((t) => t.action === 'ALLOWED').length;
    const blockedCount = trafficLogs.filter((t) => t.action === 'BLOCKED').length;
    const suspiciousCount = trafficLogs.filter((t) => t.isSuspicious).length;
    return { totalRequests, allowedCount, blockedCount, suspiciousCount };
  }, [trafficLogs]);

  // Sorted rules preview
  const orderedRules = useMemo(() => sortRulesByPriority(rules), [rules]);

  // Filtered Traffic Monitor table
  const filteredTraffic = useMemo(() => {
    const q = trafficSearch.trim().toLowerCase();
    return trafficLogs.filter((t) => {
      if (trafficFilter === 'ALLOWED' && t.action !== 'ALLOWED') return false;
      if (trafficFilter === 'BLOCKED' && t.action !== 'BLOCKED') return false;
      if (trafficFilter === 'SUSPICIOUS' && !t.isSuspicious) return false;
      if (q) {
        const hay =
          `${t.sourceIp} ${t.destinationIp} ${t.port} ${t.protocol} ${t.matchedRuleName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [trafficLogs, trafficFilter, trafficSearch]);

  const getSeverityBadgeClasses = (severity: AlertSeverity) => {
    if (severity === 'CRITICAL') {
      return 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#DC2626] dark:bg-[#EF4444]/15 dark:text-red-300';
    }
    if (severity === 'HIGH') {
      return 'border-orange-500/35 bg-orange-500/10 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300';
    }
    if (severity === 'MEDIUM') {
      return 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#D97706] dark:bg-[#F59E0B]/15 dark:text-amber-300';
    }
    return 'border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#0EA5E9] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]';
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] pb-20 dark:bg-[#0B1026]">
      {/* 1. HERO / LANDING SECTION */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-br from-[#F5F9FF] via-white to-[#EEF0FF] pt-10 pb-14 dark:border-[#A78BFA]/15 dark:from-[#0B1026] dark:via-[#111836] dark:to-[#0B1026]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 15%, rgba(99, 91, 255, 0.12), transparent 45%), radial-gradient(circle at 82% 25%, rgba(0, 191, 166, 0.12), transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#172554] shadow-xs transition-colors hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-slate-200 dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to CYBERSHIELD Home</span>
          </button>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#635BFF]/25 bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#635BFF] dark:border-[#A78BFA]/30 dark:bg-[#635BFF]/15 dark:text-[#C4B5FD]">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CYBERSHIELD · FIREWALL SIMULATOR (Academic Sandbox)</span>
              </div>
              <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#172554] dark:text-white">
                Interactive Firewall Lab
              </h1>
              <p className="mt-3 text-base sm:text-lg text-[#64748B] dark:text-slate-300">
                Control simulated network traffic, manage firewall rules, and understand how network protection works.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                simulatorRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })
              }
              className="aurora-btn-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>OPEN FIREWALL SIMULATOR</span>
            </button>
          </div>

          {/* 4 Feature Cards */}
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="aurora-card p-6"
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-md`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-display text-lg font-bold text-[#172554] dark:text-white">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MAIN SIMULATOR WORKSPACE */}
      <div
        ref={simulatorRef}
        className="mx-auto max-w-[1440px] space-y-10 px-4 pt-10 sm:px-6 lg:px-8"
      >
        {/* 2. FIREWALL CONTROL DASHBOARD */}
        <section
          aria-label="Firewall Control Dashboard"
          className="aurora-card space-y-6 p-6 sm:p-8"
        >
          {/* Status Toggle Bar + PDF Button */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 lg:flex-row lg:items-center lg:justify-between dark:border-[#A78BFA]/20 dark:bg-[#0B1026]">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                  firewallEnabled
                    ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-emerald-300'
                    : 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#EF4444] dark:text-red-300'
                }`}
              >
                {firewallEnabled ? (
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <ShieldOff className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                    FIREWALL STATUS:
                  </span>
                  <span
                    className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold ${
                      firewallEnabled
                        ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-emerald-300'
                        : 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#DC2626] dark:text-red-300'
                    }`}
                  >
                    {firewallEnabled ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-300">
                  Simulation Toggle Only — controls CYBERSHIELD rule filtering in this browser and never modifies your operating system firewall.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleToggleFirewall}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                  firewallEnabled
                    ? 'border border-[#EF4444]/35 bg-[#EF4444]/10 text-[#DC2626] hover:bg-[#EF4444]/20 dark:text-red-300'
                    : 'bg-[#00BFA6] text-white hover:bg-[#00A892]'
                }`}
              >
                <Power className="h-4 w-4" aria-hidden="true" />
                <span>
                  {firewallEnabled ? 'Disable Firewall' : 'Enable Firewall'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadFirewallReportPdf({
                    firewallEnabled,
                    stats,
                    rules: orderedRules,
                    trafficLogs,
                    alerts,
                  })
                }
                className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>DOWNLOAD FIREWALL REPORT</span>
              </button>
            </div>
          </div>

          {/* Warning when Firewall Disabled */}
          {!firewallEnabled && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 text-sm font-semibold text-[#DC2626] dark:text-red-300"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                Firewall Protection Disabled – Traffic is not being filtered by your simulated firewall.
              </span>
            </div>
          )}

          {/* 4 Statistics Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                label: 'Total Traffic Requests',
                value: stats.totalRequests,
                icon: Network,
                color: 'text-[#635BFF] dark:text-[#38BDF8]',
                border: 'border-[#635BFF]/25 dark:border-[#38BDF8]/25',
              },
              {
                label: 'Allowed Connections',
                value: stats.allowedCount,
                icon: CheckCircle2,
                color: 'text-[#10B981] dark:text-emerald-300',
                border: 'border-[#10B981]/30',
              },
              {
                label: 'Blocked Connections',
                value: stats.blockedCount,
                icon: XCircle,
                color: 'text-[#EF4444] dark:text-red-400',
                border: 'border-[#EF4444]/30',
              },
              {
                label: 'Suspicious Activities',
                value: stats.suspiciousCount,
                icon: AlertTriangle,
                color: 'text-[#F59E0B] dark:text-amber-300',
                border: 'border-[#F59E0B]/30',
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className={`rounded-2xl border bg-[#F5F9FF] p-5 dark:bg-[#0B1026] ${stat.border}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {stat.label}
                    </span>
                    <Icon className={`h-4 w-4 ${stat.color}`} aria-hidden="true" />
                  </div>
                  <div
                    className={`mt-2 font-display text-3xl font-bold tabular-nums ${stat.color}`}
                  >
                    {stat.value}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Central Visualization Highlight */}
          <FirewallFlowDiagram
            firewallEnabled={firewallEnabled}
            isLiveRunning={isLiveRunning}
            isLivePaused={isLivePaused}
            latestEvent={latestDecision}
          />
        </section>

        {/* 5 & 6. NETWORK TRAFFIC SIMULATOR + AUTOMATIC LIVE SIMULATION */}
        <section
          aria-label="Network Traffic Simulator"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Manual Traffic Simulator Form */}
          <form
            onSubmit={handleManualSimulate}
            className="aurora-card lg:col-span-6 p-6 sm:p-8"
          >
            <div className="text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
              MANUAL PACKET TESTER
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#172554] dark:text-white">
              Network Traffic Simulator
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#64748B] dark:text-slate-300">
              Enter simulated packet parameters to inspect deterministic rule evaluation (higher priority rules evaluated first; default-deny if unmatched).
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pkt-src-ip"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Source IP Address
                </label>
                <input
                  id="pkt-src-ip"
                  type="text"
                  value={pktSourceIp}
                  onChange={(e) => setPktSourceIp(e.target.value)}
                  placeholder="192.168.1.105"
                  className="font-mono-tech mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 py-2.5 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="pkt-dst-ip"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Destination IP Address
                </label>
                <input
                  id="pkt-dst-ip"
                  type="text"
                  value={pktDestIp}
                  onChange={(e) => setPktDestIp(e.target.value)}
                  placeholder="192.168.1.10"
                  className="font-mono-tech mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 py-2.5 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="pkt-port"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Destination Port
                </label>
                <input
                  id="pkt-port"
                  type="number"
                  min={0}
                  max={65535}
                  value={pktPort}
                  onChange={(e) => setPktPort(e.target.value)}
                  placeholder="23"
                  className="font-mono-tech mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 py-2.5 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="pkt-protocol"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Protocol
                </label>
                <select
                  id="pkt-protocol"
                  value={pktProtocol}
                  onChange={(e) =>
                    setPktProtocol(e.target.value as 'TCP' | 'UDP' | 'ICMP')
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 py-2.5 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                >
                  <option value="TCP">TCP</option>
                  <option value="UDP">UDP</option>
                  <option value="ICMP">ICMP</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="pkt-direction"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Traffic Direction
                </label>
                <select
                  id="pkt-direction"
                  value={pktDirection}
                  onChange={(e) =>
                    setPktDirection(e.target.value as RequestDirection)
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 py-2.5 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                >
                  <option value="Incoming">Incoming</option>
                  <option value="Outgoing">Outgoing</option>
                </select>
              </div>
            </div>

            {pktError && (
              <p className="mt-3 text-xs font-semibold text-[#EF4444] dark:text-red-400">
                {pktError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>SIMULATE TRAFFIC</span>
              </button>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPktSourceIp('192.168.1.24');
                    setPktDestIp('10.0.0.15');
                    setPktPort('443');
                    setPktProtocol('TCP');
                    setPktDirection('Outgoing');
                  }}
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-300"
                >
                  HTTPS Preset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPktSourceIp('192.168.1.105');
                    setPktDestIp('192.168.1.10');
                    setPktPort('23');
                    setPktProtocol('TCP');
                    setPktDirection('Incoming');
                  }}
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-300"
                >
                  Telnet Attack Preset
                </button>
              </div>
            </div>
          </form>

          {/* Right Column: Latest Decision Result + Live Simulation Controller */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Firewall Decision Card */}
            <div className="aurora-card flex-1 p-6 sm:p-8">
              <div className="text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
                FIREWALL DECISION OUTPUT
              </div>

              {!latestDecision ? (
                <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 text-sm text-[#64748B] dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-slate-300">
                  Submit a traffic request on the left or click <strong>START LIVE SIMULATION</strong> below to inspect firewall decisions.
                </div>
              ) : (
                <div
                  className={`mt-4 rounded-2xl border-2 p-5 ${
                    latestDecision.action === 'ALLOWED'
                      ? 'border-[#10B981]/45 bg-[#10B981]/5 dark:bg-[#10B981]/10'
                      : latestDecision.action === 'BLOCKED'
                        ? 'border-[#EF4444]/45 bg-[#EF4444]/5 dark:bg-[#EF4444]/10'
                        : 'border-[#F59E0B]/45 bg-[#F59E0B]/5 dark:bg-[#F59E0B]/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold ${
                        latestDecision.action === 'ALLOWED'
                          ? 'bg-[#00BFA6] text-white'
                          : latestDecision.action === 'BLOCKED'
                            ? 'bg-[#EF4444] text-white'
                            : 'bg-[#F59E0B] text-white'
                      }`}
                    >
                      {latestDecision.action === 'ALLOWED'
                        ? 'TRAFFIC ALLOWED'
                        : latestDecision.action === 'BLOCKED'
                          ? 'TRAFFIC BLOCKED'
                          : 'NOT FILTERED (FIREWALL DISABLED)'}
                    </span>
                    <span className="font-mono-tech text-xs text-[#64748B] dark:text-slate-400">
                      {latestDecision.timestamp}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-[#64748B] dark:text-slate-400">SOURCE IP: </span>
                      <span className="font-mono-tech font-bold text-[#172554] dark:text-white">
                        {latestDecision.sourceIp}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-slate-400">DESTINATION IP: </span>
                      <span className="font-mono-tech font-bold text-[#172554] dark:text-white">
                        {latestDecision.destinationIp}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-slate-400">PORT: </span>
                      <span className="font-mono-tech font-bold text-[#172554] dark:text-white">
                        {latestDecision.port}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-slate-400">PROTOCOL: </span>
                      <span className="font-mono-tech font-bold text-[#172554] dark:text-white">
                        {latestDecision.protocol}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-slate-400">DIRECTION: </span>
                      <span className="font-semibold text-[#172554] dark:text-white">
                        {latestDecision.direction}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-slate-400">MATCHED RULE: </span>
                      <span className="font-semibold text-[#635BFF] dark:text-[#38BDF8]">
                        {latestDecision.matchedRuleName}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 rounded-xl bg-white p-3 text-xs sm:text-sm text-[#172554] dark:bg-[#0B1026] dark:text-slate-200">
                    <strong className="font-semibold">REASON: </strong>
                    {latestDecision.explanation}
                  </p>
                </div>
              )}
            </div>

            {/* Automatic Live Simulation Bar */}
            <div className="aurora-card p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                    Automatic Live Traffic Simulation
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-300">
                    Streams simulated HTTPS, DNS, HTTP, Telnet, unknown port, and suspicious IP traffic through your active rule set (no real network packets sent).
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {!isLiveRunning ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLiveRunning(true);
                      setIsLivePaused(false);
                      appendActivityLog(
                        'Live Simulation Started',
                        'Started automated simulated network traffic stream.',
                        'INFO'
                      );
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#00BFA6] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#00A892]"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>START LIVE SIMULATION</span>
                  </button>
                ) : (
                  <>
                    {isLivePaused ? (
                      <button
                        type="button"
                        onClick={() => setIsLivePaused(false)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00BFA6] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#00A892]"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Resume Simulation</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsLivePaused(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-2.5 text-xs font-bold text-[#D97706] dark:text-amber-300"
                      >
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pause Simulation</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setIsLiveRunning(false);
                        setIsLivePaused(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-4 py-2.5 text-xs font-bold text-[#DC2626] dark:text-red-300"
                    >
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Stop Simulation</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setTrafficLogs([]);
                    setAlerts([]);
                    setLatestDecision(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-xs font-semibold text-[#64748B] hover:border-[#EF4444]/40 hover:text-[#EF4444] dark:border-[#A78BFA]/20 dark:text-slate-300 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear Traffic Logs</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3 & 4. FIREWALL RULE MANAGEMENT + DEFAULT RULES */}
        <section
          aria-label="Firewall Rule Management"
          className="aurora-card space-y-6 p-6 sm:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
                RULE CONFIGURATION & PRIORITY ENGINE
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                Firewall Rules ({rules.length})
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#64748B] dark:text-slate-300">
                Predefined demonstration rules are loaded by default and saved with your custom rules in browser <code className="font-mono-tech">localStorage</code>. Rules are evaluated in Priority order (HIGH → MEDIUM → LOW).
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetDefaultRules}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#172554] hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-200 dark:hover:text-[#38BDF8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Demonstration Rules</span>
            </button>
          </div>

          {/* Add / Edit Rule Form */}
          <form
            onSubmit={handleSubmitRule}
            className="rounded-2xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                {editingRuleId
                  ? `Editing Firewall Rule (${editingRuleId})`
                  : 'Create Custom Firewall Rule'}
              </h3>
              {editingRuleId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingRuleId(null);
                    setRuleName('');
                  }}
                  className="text-xs font-semibold text-[#64748B] hover:text-[#172554] dark:text-slate-300"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="rule-name"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Rule Name
                </label>
                <input
                  id="rule-name"
                  type="text"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="e.g., Block SSH Brute IP"
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="rule-src-ip"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Source IP Address
                </label>
                <input
                  id="rule-src-ip"
                  type="text"
                  value={ruleSourceIp}
                  onChange={(e) => setRuleSourceIp(e.target.value)}
                  placeholder="ANY or 192.168.1.50"
                  className="font-mono-tech mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="rule-dst-ip"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Destination IP (Optional)
                </label>
                <input
                  id="rule-dst-ip"
                  type="text"
                  value={ruleDestIp}
                  onChange={(e) => setRuleDestIp(e.target.value)}
                  placeholder="ANY"
                  className="font-mono-tech mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="rule-port"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Port Number
                </label>
                <input
                  id="rule-port"
                  type="text"
                  value={rulePort}
                  onChange={(e) => setRulePort(e.target.value)}
                  placeholder="443 or ANY"
                  className="font-mono-tech mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="rule-protocol"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Protocol
                </label>
                <select
                  id="rule-protocol"
                  value={ruleProtocol}
                  onChange={(e) =>
                    setRuleProtocol(e.target.value as FirewallProtocol)
                  }
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white"
                >
                  <option value="TCP">TCP</option>
                  <option value="UDP">UDP</option>
                  <option value="ICMP">ICMP</option>
                  <option value="ANY">ANY</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="rule-direction"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Traffic Direction
                </label>
                <select
                  id="rule-direction"
                  value={ruleDirection}
                  onChange={(e) =>
                    setRuleDirection(e.target.value as TrafficDirection)
                  }
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white"
                >
                  <option value="Incoming">Incoming</option>
                  <option value="Outgoing">Outgoing</option>
                  <option value="Both">Both</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="rule-action"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Action
                </label>
                <select
                  id="rule-action"
                  value={ruleAction}
                  onChange={(e) => setRuleAction(e.target.value as RuleAction)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white"
                >
                  <option value="ALLOW">ALLOW</option>
                  <option value="BLOCK">BLOCK</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="rule-priority"
                  className="block text-xs font-semibold text-[#172554] dark:text-slate-200"
                >
                  Priority
                </label>
                <select
                  id="rule-priority"
                  value={rulePriority}
                  onChange={(e) =>
                    setRulePriority(e.target.value as RulePriority)
                  }
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white"
                >
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>

            {ruleFormError && (
              <p className="mt-3 text-xs font-semibold text-[#EF4444] dark:text-red-400">
                {ruleFormError}
              </p>
            )}

            <div className="mt-4">
              <button
                type="submit"
                className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {editingRuleId ? 'SAVE RULE CHANGES' : 'ADD FIREWALL RULE'}
                </span>
              </button>
            </div>
          </form>

          {/* Firewall Rules Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] dark:border-[#A78BFA]/15 dark:text-slate-400">
                  <th className="py-3 pr-2">Rule ID</th>
                  <th className="py-3 px-2">Rule Name</th>
                  <th className="py-3 px-2">Source IP</th>
                  <th className="py-3 px-2">Destination IP</th>
                  <th className="py-3 px-2">Port</th>
                  <th className="py-3 px-2">Protocol</th>
                  <th className="py-3 px-2">Direction</th>
                  <th className="py-3 px-2">Action</th>
                  <th className="py-3 px-2">Priority</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#A78BFA]/15">
                {orderedRules.map((rule) => (
                  <tr
                    key={rule.id}
                    className={rule.enabled ? '' : 'opacity-55'}
                  >
                    <td className="py-3 pr-2 font-mono-tech text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
                      {rule.id}
                    </td>
                    <td className="py-3 px-2 text-xs sm:text-sm font-semibold text-[#172554] dark:text-white">
                      {rule.name}
                    </td>
                    <td className="py-3 px-2 font-mono-tech text-xs text-[#172554] dark:text-slate-200">
                      {rule.sourceIp}
                    </td>
                    <td className="py-3 px-2 font-mono-tech text-xs text-[#172554] dark:text-slate-200">
                      {rule.destinationIp}
                    </td>
                    <td className="py-3 px-2 font-mono-tech text-xs text-[#172554] dark:text-slate-200">
                      {rule.port}
                    </td>
                    <td className="py-3 px-2 font-mono-tech text-xs text-[#172554] dark:text-slate-200">
                      {rule.protocol}
                    </td>
                    <td className="py-3 px-2 text-xs text-[#64748B] dark:text-slate-300">
                      {rule.direction}
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${
                          rule.action === 'ALLOW'
                            ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-emerald-300'
                            : 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#DC2626] dark:text-red-300'
                        }`}
                      >
                        {rule.action}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <select
                        aria-label={`Priority for ${rule.name}`}
                        value={rule.priority}
                        onChange={(e) =>
                          handleChangeRulePriority(
                            rule.id,
                            e.target.value as RulePriority
                          )
                        }
                        className="rounded-lg border border-[#E2E8F0] bg-[#F5F9FF] px-2 py-1 text-xs font-semibold text-[#172554] dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                      >
                        <option value="HIGH">HIGH</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="LOW">LOW</option>
                      </select>
                    </td>
                    <td className="py-3 px-2">
                      <button
                        type="button"
                        onClick={() => handleToggleRuleStatus(rule.id)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          rule.enabled
                            ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-emerald-300'
                            : 'border-[#E2E8F0] bg-[#EEF0FF] text-[#64748B] dark:border-[#A78BFA]/20 dark:bg-[#18224A] dark:text-slate-400'
                        }`}
                      >
                        {rule.enabled ? 'ENABLED' : 'DISABLED'}
                      </button>
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditRule(rule)}
                          aria-label={`Edit rule ${rule.name}`}
                          className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-300 dark:hover:text-[#38BDF8]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRule(rule)}
                          aria-label={`Delete rule ${rule.name}`}
                          className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:border-[#EF4444]/40 hover:text-[#EF4444] dark:border-[#A78BFA]/20 dark:text-slate-300 dark:hover:text-red-400"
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
        </section>

        {/* 7. NETWORK TRAFFIC MONITOR TABLE */}
        <section
          aria-label="Network Traffic Monitor"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
                PACKET MONITOR
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                Network Traffic Monitor ({trafficLogs.length})
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'ALL', label: 'All Traffic' },
                    { id: 'ALLOWED', label: 'Allowed' },
                    { id: 'BLOCKED', label: 'Blocked' },
                    { id: 'SUSPICIOUS', label: 'Suspicious' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTrafficFilter(f.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      trafficFilter === f.id
                        ? 'bg-[#635BFF] text-white'
                        : 'bg-[#EEF0FF] text-[#64748B] hover:text-[#172554] dark:bg-[#0B1026] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={trafficSearch}
                  onChange={(e) => setTrafficSearch(e.target.value)}
                  placeholder="Search IP, port, protocol..."
                  aria-label="Search traffic logs"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] py-2 pr-3 pl-9 text-xs sm:text-sm text-[#172554] placeholder:text-[#64748B] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] dark:border-[#A78BFA]/15 dark:text-slate-400">
                  <th className="py-3 pr-2">Timestamp</th>
                  <th className="py-3 px-2">Source IP</th>
                  <th className="py-3 px-2">Destination IP</th>
                  <th className="py-3 px-2">Port</th>
                  <th className="py-3 px-2">Protocol</th>
                  <th className="py-3 px-2">Direction</th>
                  <th className="py-3 px-2">Matched Rule</th>
                  <th className="py-3 px-2">Firewall Action</th>
                  <th className="py-3 pl-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#A78BFA]/15">
                {filteredTraffic.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-8 text-center text-sm text-[#64748B] dark:text-slate-400"
                    >
                      No simulated traffic recorded matching this filter. Click <strong>SIMULATE TRAFFIC</strong> or <strong>START LIVE SIMULATION</strong>.
                    </td>
                  </tr>
                ) : (
                  filteredTraffic.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-3 pr-2 font-mono-tech text-xs text-[#64748B] dark:text-slate-300 tabular-nums">
                        {ev.timestamp}
                      </td>
                      <td className="py-3 px-2 font-mono-tech text-xs font-semibold text-[#635BFF] dark:text-[#38BDF8]">
                        {ev.sourceIp}
                      </td>
                      <td className="py-3 px-2 font-mono-tech text-xs text-[#172554] dark:text-slate-200">
                        {ev.destinationIp}
                      </td>
                      <td className="py-3 px-2 font-mono-tech text-xs text-[#172554] dark:text-slate-200 tabular-nums">
                        {ev.port}
                      </td>
                      <td className="py-3 px-2 font-mono-tech text-xs text-[#172554] dark:text-slate-200">
                        {ev.protocol}
                      </td>
                      <td className="py-3 px-2 text-xs text-[#64748B] dark:text-slate-300">
                        {ev.direction}
                      </td>
                      <td className="py-3 px-2 text-xs text-[#172554] dark:text-slate-200">
                        {ev.matchedRuleName}
                      </td>
                      <td className="py-3 px-2 font-mono-tech text-xs font-bold">
                        <span
                          className={
                            ev.action === 'ALLOWED'
                              ? 'text-[#059669] dark:text-emerald-300'
                              : ev.action === 'BLOCKED'
                                ? 'text-[#EF4444] dark:text-red-400'
                                : 'text-[#D97706] dark:text-amber-300'
                          }
                        >
                          {ev.action}
                        </span>
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <span
                          className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${
                            ev.status === 'ALLOWED'
                              ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-emerald-300'
                              : ev.status === 'BLOCKED'
                                ? 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#DC2626] dark:text-red-300'
                                : ev.status === 'SUSPICIOUS'
                                  ? 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#D97706] dark:text-amber-300'
                                  : 'border-[#E2E8F0] bg-[#EEF0FF] text-[#64748B] dark:border-[#A78BFA]/20 dark:bg-[#18224A] dark:text-slate-300'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 8 & 9. SECURITY ALERTS + TEST YOUR FIREWALL KNOWLEDGE */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Security Alerts */}
          <section className="aurora-card lg:col-span-6 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold text-[#EF4444] dark:text-red-400">
              <AlertOctagon className="h-4 w-4" aria-hidden="true" />
              <span>THREAT MONITORING</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#172554] dark:text-white">
              Security Alerts ({alerts.length})
            </h2>
            <p className="mt-1 text-xs text-[#64748B] dark:text-slate-300">
              Flags repeated connection attempts, blocked insecure ports, flagged IPs, and unfiltered bypasses.
            </p>

            {alerts.length === 0 ? (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-4 text-sm text-[#059669] dark:text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  No security alerts triggered yet. Simulate blocked Telnet or suspicious IP traffic to inspect alert generation.
                </span>
              </div>
            ) : (
              <div className="mt-5 max-h-[520px] space-y-3 overflow-y-auto pr-1">
                {alerts.map((al) => (
                  <div
                    key={al.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="font-display text-sm font-bold text-[#172554] dark:text-white">
                          {al.alertName}
                        </h3>
                        <div className="mt-0.5 font-mono-tech text-xs text-[#64748B] dark:text-slate-400">
                          Source IP: {al.sourceIp} · Port: {al.destinationPort} ·{' '}
                          {al.detectionTime}
                        </div>
                      </div>
                      <span
                        className={`inline-block shrink-0 self-start rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${getSeverityBadgeClasses(
                          al.severity
                        )}`}
                      >
                        {al.severity}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs sm:text-sm text-[#172554] dark:text-slate-200">
                      {al.description}
                    </p>
                    <p className="mt-1.5 text-xs text-[#008E7B] dark:text-[#00BFA6]">
                      <strong>Recommendation: </strong>
                      {al.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 9. FIREWALL RULE TESTING LAB */}
          <section className="aurora-card lg:col-span-6 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>FIREWALL RULE TESTING LAB</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#172554] dark:text-white">
              Test Your Firewall Knowledge
            </h2>
            <p className="mt-1 text-xs text-[#64748B] dark:text-slate-300">
              Predict whether each connection should be allowed or blocked, then run it through your live firewall rules.
            </p>

            <div className="mt-5 space-y-4">
              {KNOWLEDGE_LAB_SCENARIOS.map((sc) => {
                const state = labAnswers[sc.id];
                return (
                  <div
                    key={sc.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]"
                  >
                    <div className="text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
                      {sc.title}
                    </div>
                    <div className="mt-1.5 font-mono-tech text-xs text-[#172554] dark:text-slate-200">
                      Source: {sc.sourceIp} → Port: {sc.port} ({sc.protocol} /{' '}
                      {sc.direction})
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#172554] dark:text-white">
                      {sc.question}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleRunKnowledgeScenario(sc, 'ALLOW')}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                          state?.userChoice === 'ALLOW'
                            ? 'border-[#00BFA6] bg-[#00BFA6] text-white'
                            : 'border-[#E2E8F0] bg-white text-[#172554] hover:border-[#00BFA6] dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white'
                        }`}
                      >
                        Predict: ALLOW
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunKnowledgeScenario(sc, 'BLOCK')}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                          state?.userChoice === 'BLOCK'
                            ? 'border-[#EF4444] bg-[#EF4444] text-white'
                            : 'border-[#E2E8F0] bg-white text-[#172554] hover:border-[#EF4444] dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-white'
                        }`}
                      >
                        Predict: BLOCK
                      </button>
                    </div>

                    {state?.simulatedEvent && (
                      <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs dark:border-[#A78BFA]/20 dark:bg-[#111836]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#172554] dark:text-white">
                            Firewall Result: {state.simulatedEvent.action} (
                            {state.simulatedEvent.matchedRuleName})
                          </span>
                          {state.userChoice && (
                            <span
                              className={`font-bold ${
                                (state.userChoice === 'ALLOW' &&
                                  sc.expectedDecision === 'ALLOW') ||
                                (state.userChoice === 'BLOCK' &&
                                  sc.expectedDecision === 'BLOCK')
                                  ? 'text-[#059669] dark:text-emerald-300'
                                  : 'text-orange-600 dark:text-orange-400'
                              }`}
                            >
                              {state.userChoice === sc.expectedDecision
                                ? 'Correct Prediction!'
                                : `Expected Policy: ${sc.expectedDecision}`}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 leading-relaxed text-[#64748B] dark:text-slate-300">
                          {sc.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* 10. FIREWALL ACTIVITY LOGS */}
        <section
          aria-label="Firewall Activity Logs"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#635BFF] to-[#38BDF8] text-white shadow-sm">
                <History className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                  Firewall Activity Logs ({activityLogs.length})
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Audit trail of firewall state toggles, rule changes, traffic outcomes, and alerts retained in browser localStorage.
                </p>
              </div>
            </div>

            {activityLogs.length > 0 && (
              <button
                type="button"
                onClick={() => setActivityLogs([])}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#EF4444]/35 px-3.5 py-2 text-xs font-semibold text-[#EF4444] transition-colors hover:bg-[#EF4444]/10 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Activity Logs</span>
              </button>
            )}
          </div>

          {activityLogs.length === 0 ? (
            <p className="mt-5 text-sm text-[#64748B] dark:text-slate-400">
              No activity logged yet. Toggle the firewall, edit a rule, or simulate traffic to record audit events.
            </p>
          ) : (
            <div className="mt-5 max-h-80 overflow-x-auto overflow-y-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] dark:border-[#A78BFA]/15 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Timestamp</th>
                    <th className="py-2.5 px-3">Activity</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#A78BFA]/15">
                  {activityLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-3 font-mono-tech text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-2.5 px-3 text-xs font-bold text-[#172554] dark:text-white whitespace-nowrap">
                        {log.activity}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-[#64748B] dark:text-slate-300">
                        {log.description}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <span
                          className={`inline-block rounded-lg border px-2 py-0.5 text-[10px] font-bold ${
                            log.status === 'ALLOWED'
                              ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-emerald-300'
                              : log.status === 'BLOCKED' || log.status === 'ALERT'
                                ? 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#DC2626] dark:text-red-300'
                                : 'border-[#635BFF]/30 bg-[#EEF0FF] text-[#635BFF] dark:bg-[#635BFF]/15 dark:text-[#C4B5FD]'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 12. SECURITY EDUCATION SECTION: UNDERSTANDING FIREWALLS */}
        <section
          aria-label="Understanding Firewalls"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>SECURITY EDUCATION</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#172554] dark:text-white">
            Understanding Firewalls
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                q: 'What is a firewall?',
                a: 'A firewall is a network security barrier that inspects incoming and outgoing traffic and decides whether to allow or block connections based on defined security rules.',
              },
              {
                q: 'How does a firewall work?',
                a: 'Every packet is checked from highest-priority rule to lowest-priority rule for matching source/destination IP addresses, port numbers, protocols, and direction.',
              },
              {
                q: 'What are firewall rules?',
                a: 'Firewall rules are explicit policy statements (e.g., ALLOW TCP 443 for HTTPS or BLOCK TCP 23 for Telnet) that tell the firewall how to treat specific traffic.',
              },
              {
                q: 'What is an IP address?',
                a: 'An IP address (like 192.168.1.10) uniquely identifies a device on a network so routers and firewalls know where traffic originates and where it is heading.',
              },
              {
                q: 'What are TCP and UDP?',
                a: 'TCP provides reliable, connection-oriented delivery (HTTPS, SSH), while UDP is faster and connectionless (DNS queries, video streaming).',
              },
              {
                q: 'What are incoming & outgoing connections?',
                a: 'Incoming (ingress) traffic enters your system from outside networks; outgoing (egress) traffic leaves your host toward external servers.',
              },
              {
                q: 'What is default-deny security?',
                a: 'Default-deny blocks all traffic that does not explicitly match an ALLOW rule—ensuring unknown or unexpected services remain closed by default.',
              },
              {
                q: 'Why are firewalls important?',
                a: 'Firewalls shrink the attack surface by blocking risky legacy ports, stopping suspicious IPs, and alerting defenders to unauthorized probing.',
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]"
              >
                <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                  {item.q}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          {/* Simple Visual Rule Precedence & Default-Deny Reference */}
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#635BFF]/25 bg-[#EEF0FF] p-4 text-xs sm:text-sm text-[#64748B] dark:border-[#A78BFA]/20 dark:bg-[#18224A] dark:text-slate-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#635BFF] dark:text-[#38BDF8]" aria-hidden="true" />
            <span>
              <strong className="text-[#172554] dark:text-white">
                How Priority Order Works:
              </strong>{' '}
              Notice in our default rule set that <strong>Block Suspicious IP (192.168.1.105, HIGH)</strong> is evaluated before or alongside port rules—meaning even if a suspicious IP tries to connect to an allowed service like HTTP (port 80, LOW priority), the HIGH-priority IP block stops it first.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
