export type FirewallProtocol = 'TCP' | 'UDP' | 'ICMP' | 'ANY';
export type TrafficDirection = 'Incoming' | 'Outgoing' | 'Both';
export type RequestDirection = 'Incoming' | 'Outgoing';
export type RuleAction = 'ALLOW' | 'BLOCK';
export type RulePriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface FirewallRule {
  id: string;
  name: string;
  sourceIp: string;
  destinationIp: string;
  port: string; // numeric string e.g. '443' or 'ANY'
  protocol: FirewallProtocol;
  direction: TrafficDirection;
  action: RuleAction;
  priority: RulePriority;
  enabled: boolean;
  isDefault?: boolean;
}

export interface TrafficRequestInput {
  sourceIp: string;
  destinationIp: string;
  port: string;
  protocol: Exclude<FirewallProtocol, 'ANY'>;
  direction: RequestDirection;
}

export type TrafficActionOutcome = 'ALLOWED' | 'BLOCKED' | 'NOT FILTERED';
export type TrafficStatusBadge = 'ALLOWED' | 'BLOCKED' | 'SUSPICIOUS' | 'PENDING';

export interface SimulatedTrafficEvent {
  id: string;
  timestamp: string;
  sourceIp: string;
  destinationIp: string;
  port: string;
  protocol: Exclude<FirewallProtocol, 'ANY'>;
  direction: RequestDirection;
  matchedRuleId: string;
  matchedRuleName: string;
  action: TrafficActionOutcome;
  status: TrafficStatusBadge;
  explanation: string;
  isSuspicious: boolean;
}

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface FirewallSecurityAlert {
  id: string;
  alertName: string;
  sourceIp: string;
  destinationPort: string;
  detectionTime: string;
  severity: AlertSeverity;
  description: string;
  recommendation: string;
}

export interface FirewallActivityLog {
  id: string;
  timestamp: string;
  activity: string;
  description: string;
  status: 'CONFIG' | 'ALLOWED' | 'BLOCKED' | 'ALERT' | 'INFO';
}

export interface KnowledgeLabScenario {
  id: string;
  title: string;
  sourceIp: string;
  destinationIp: string;
  port: string;
  protocol: Exclude<FirewallProtocol, 'ANY'>;
  direction: RequestDirection;
  question: string;
  expectedDecision: RuleAction;
  explanation: string;
}

export const DEFAULT_FIREWALL_RULES: FirewallRule[] = [
  {
    id: 'FW-001',
    name: 'Block Suspicious IP',
    sourceIp: '192.168.1.105',
    destinationIp: 'ANY',
    port: 'ANY',
    protocol: 'ANY',
    direction: 'Both',
    action: 'BLOCK',
    priority: 'HIGH',
    enabled: true,
    isDefault: true,
  },
  {
    id: 'FW-002',
    name: 'Allow HTTPS',
    sourceIp: 'ANY',
    destinationIp: 'ANY',
    port: '443',
    protocol: 'TCP',
    direction: 'Both',
    action: 'ALLOW',
    priority: 'HIGH',
    enabled: true,
    isDefault: true,
  },
  {
    id: 'FW-003',
    name: 'Allow DNS',
    sourceIp: 'ANY',
    destinationIp: 'ANY',
    port: '53',
    protocol: 'UDP',
    direction: 'Both',
    action: 'ALLOW',
    priority: 'MEDIUM',
    enabled: true,
    isDefault: true,
  },
  {
    id: 'FW-004',
    name: 'Block Telnet',
    sourceIp: 'ANY',
    destinationIp: 'ANY',
    port: '23',
    protocol: 'TCP',
    direction: 'Both',
    action: 'BLOCK',
    priority: 'HIGH',
    enabled: true,
    isDefault: true,
  },
  {
    id: 'FW-005',
    name: 'Allow HTTP',
    sourceIp: 'ANY',
    destinationIp: 'ANY',
    port: '80',
    protocol: 'TCP',
    direction: 'Both',
    action: 'ALLOW',
    priority: 'LOW',
    enabled: true,
    isDefault: true,
  },
  {
    id: 'FW-006',
    name: 'Block Unknown Access',
    sourceIp: '10.10.10.50',
    destinationIp: 'ANY',
    port: 'ANY',
    protocol: 'ANY',
    direction: 'Both',
    action: 'BLOCK',
    priority: 'HIGH',
    enabled: true,
    isDefault: true,
  },
];

export const KNOWLEDGE_LAB_SCENARIOS: KnowledgeLabScenario[] = [
  {
    id: 'lab-1',
    title: 'Scenario 1: Suspicious IP Targeting Telnet',
    sourceIp: '192.168.1.105',
    destinationIp: '192.168.1.10',
    port: '23',
    protocol: 'TCP',
    direction: 'Incoming',
    question: 'Should this connection be allowed or blocked?',
    expectedDecision: 'BLOCK',
    explanation:
      'Both the high-priority "Block Suspicious IP" rule (192.168.1.105) and "Block Telnet" rule (TCP 23) block this connection because unencrypted Telnet and flagged IPs pose high intrusion risk.',
  },
  {
    id: 'lab-2',
    title: 'Scenario 2: Standard Encrypted Web Request',
    sourceIp: '192.168.1.20',
    destinationIp: '10.0.0.15',
    port: '443',
    protocol: 'TCP',
    direction: 'Outgoing',
    question: 'Should this connection be allowed or blocked?',
    expectedDecision: 'ALLOW',
    explanation:
      'The source IP 192.168.1.20 is not flagged, and TCP port 443 (HTTPS) matches the high-priority "Allow HTTPS" rule.',
  },
  {
    id: 'lab-3',
    title: 'Scenario 3: Domain Name Resolution (DNS)',
    sourceIp: '192.168.1.35',
    destinationIp: '10.0.0.53',
    port: '53',
    protocol: 'UDP',
    direction: 'Outgoing',
    question: 'Should this connection be allowed or blocked?',
    expectedDecision: 'ALLOW',
    explanation:
      'DNS lookups over UDP port 53 match the medium-priority "Allow DNS" rule when coming from a non-blocked source IP.',
  },
  {
    id: 'lab-4',
    title: 'Scenario 4: Unconfigured Custom Port (Default-Deny Test)',
    sourceIp: '192.168.1.48',
    destinationIp: '192.168.1.10',
    port: '4444',
    protocol: 'TCP',
    direction: 'Incoming',
    question: 'Should this connection be allowed or blocked?',
    expectedDecision: 'BLOCK',
    explanation:
      'No enabled rule explicitly permits TCP port 4444, so the firewall applies its Default-Deny policy and blocks the connection.',
  },
];

export const LIVE_SIMULATION_PRESETS: TrafficRequestInput[] = [
  {
    sourceIp: '192.168.1.24',
    destinationIp: '10.0.0.15',
    port: '443',
    protocol: 'TCP',
    direction: 'Outgoing',
  },
  {
    sourceIp: '192.168.1.32',
    destinationIp: '10.0.0.53',
    port: '53',
    protocol: 'UDP',
    direction: 'Outgoing',
  },
  {
    sourceIp: '192.168.1.105',
    destinationIp: '192.168.1.10',
    port: '23',
    protocol: 'TCP',
    direction: 'Incoming',
  },
  {
    sourceIp: '192.168.1.41',
    destinationIp: '10.0.0.22',
    port: '80',
    protocol: 'TCP',
    direction: 'Outgoing',
  },
  {
    sourceIp: '10.10.10.50',
    destinationIp: '192.168.1.10',
    port: '443',
    protocol: 'TCP',
    direction: 'Incoming',
  },
  {
    sourceIp: '203.0.113.77',
    destinationIp: '192.168.1.10',
    port: '4444',
    protocol: 'TCP',
    direction: 'Incoming',
  },
  {
    sourceIp: '192.168.1.105',
    destinationIp: '192.168.1.10',
    port: '22',
    protocol: 'TCP',
    direction: 'Incoming',
  },
  {
    sourceIp: '192.168.1.58',
    destinationIp: '10.0.0.15',
    port: '23',
    protocol: 'TCP',
    direction: 'Incoming',
  },
  {
    sourceIp: '192.168.1.19',
    destinationIp: '10.0.0.15',
    port: '443',
    protocol: 'TCP',
    direction: 'Incoming',
  },
  {
    sourceIp: '192.168.1.105',
    destinationIp: '192.168.1.10',
    port: '3389',
    protocol: 'TCP',
    direction: 'Incoming',
  },
];

const PRIORITY_WEIGHT: Record<RulePriority, number> = {
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

const SUSPICIOUS_IPS = new Set(['192.168.1.105', '10.10.10.50', '203.0.113.77']);
const HIGH_RISK_PORTS = new Set(['23', '21', '445', '3389', '4444']);

export function formatNowTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function isValidIpv4(ip: string): boolean {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

export function isValidRuleIp(value: string): boolean {
  const trimmed = value.trim().toUpperCase();
  if (trimmed === 'ANY') return true;
  return isValidIpv4(value);
}

export function isValidRulePort(value: string): boolean {
  const trimmed = value.trim().toUpperCase();
  if (trimmed === 'ANY') return true;
  if (!/^\d+$/.test(trimmed)) return false;
  const num = Number(trimmed);
  return num >= 1 && num <= 65535;
}

export function isValidPacketPort(value: string): boolean {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return false;
  const num = Number(trimmed);
  return num >= 0 && num <= 65535;
}

function ipMatches(ruleIp: string, packetIp: string): boolean {
  const normalized = ruleIp.trim().toUpperCase();
  if (normalized === 'ANY' || normalized === '') return true;
  return ruleIp.trim() === packetIp.trim();
}

function portMatches(rulePort: string, packetPort: string): boolean {
  const normalized = rulePort.trim().toUpperCase();
  if (normalized === 'ANY' || normalized === '') return true;
  return String(Number(normalized)) === String(Number(packetPort.trim()));
}

function protocolMatches(
  ruleProto: FirewallProtocol,
  packetProto: Exclude<FirewallProtocol, 'ANY'>
): boolean {
  return ruleProto === 'ANY' || ruleProto === packetProto;
}

function directionMatches(
  ruleDir: TrafficDirection,
  packetDir: RequestDirection
): boolean {
  return ruleDir === 'Both' || ruleDir === packetDir;
}

export function sortRulesByPriority(rules: FirewallRule[]): FirewallRule[] {
  return rules
    .map((rule, idx) => ({ rule, idx }))
    .sort((a, b) => {
      const diff = PRIORITY_WEIGHT[b.rule.priority] - PRIORITY_WEIGHT[a.rule.priority];
      return diff !== 0 ? diff : a.idx - b.idx;
    })
    .map((x) => x.rule);
}

export function evaluateTrafficRequest(
  request: TrafficRequestInput,
  rules: FirewallRule[],
  firewallEnabled: boolean
): SimulatedTrafficEvent {
  const timestamp = formatNowTime();
  const id = `pkt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const isSuspiciousSource = SUSPICIOUS_IPS.has(request.sourceIp.trim());
  const isRiskyPort = HIGH_RISK_PORTS.has(request.port.trim());
  const isSuspicious = isSuspiciousSource || isRiskyPort;

  if (!firewallEnabled) {
    return {
      id,
      timestamp,
      sourceIp: request.sourceIp.trim(),
      destinationIp: request.destinationIp.trim(),
      port: request.port.trim(),
      protocol: request.protocol,
      direction: request.direction,
      matchedRuleId: 'BYPASS',
      matchedRuleName: 'Firewall Disabled',
      action: 'NOT FILTERED',
      status: isSuspicious ? 'SUSPICIOUS' : 'ALLOWED',
      explanation:
        'Firewall Protection Disabled – Traffic bypassed simulated rule evaluation and was marked NOT FILTERED.',
      isSuspicious,
    };
  }

  const orderedEnabledRules = sortRulesByPriority(
    rules.filter((r) => r.enabled)
  );

  const matched = orderedEnabledRules.find(
    (rule) =>
      ipMatches(rule.sourceIp, request.sourceIp) &&
      ipMatches(rule.destinationIp, request.destinationIp) &&
      portMatches(rule.port, request.port) &&
      protocolMatches(rule.protocol, request.protocol) &&
      directionMatches(rule.direction, request.direction)
  );

  if (matched) {
    const action: TrafficActionOutcome =
      matched.action === 'ALLOW' ? 'ALLOWED' : 'BLOCKED';
    const status: TrafficStatusBadge =
      action === 'BLOCKED'
        ? isSuspicious
          ? 'SUSPICIOUS'
          : 'BLOCKED'
        : isSuspicious
          ? 'SUSPICIOUS'
          : 'ALLOWED';

    return {
      id,
      timestamp,
      sourceIp: request.sourceIp.trim(),
      destinationIp: request.destinationIp.trim(),
      port: request.port.trim(),
      protocol: request.protocol,
      direction: request.direction,
      matchedRuleId: matched.id,
      matchedRuleName: matched.name,
      action,
      status,
      explanation: `Traffic matched the "${matched.name}" rule (${matched.id}, ${matched.priority} priority).`,
      isSuspicious: isSuspicious || action === 'BLOCKED',
    };
  }

  // Default-Deny policy when no enabled rule matches
  return {
    id,
    timestamp,
    sourceIp: request.sourceIp.trim(),
    destinationIp: request.destinationIp.trim(),
    port: request.port.trim(),
    protocol: request.protocol,
    direction: request.direction,
    matchedRuleId: 'DEFAULT-DENY',
    matchedRuleName: 'Default Policy (DENY)',
    action: 'BLOCKED',
    status: isSuspicious ? 'SUSPICIOUS' : 'BLOCKED',
    explanation:
      'No enabled firewall rule matched these traffic parameters; default-deny security policy blocked the connection.',
    isSuspicious: true,
  };
}

export function detectSecurityAlertsForEvent(
  event: SimulatedTrafficEvent,
  previousTraffic: SimulatedTrafficEvent[]
): FirewallSecurityAlert | null {
  const recentFromSameIp = previousTraffic.filter(
    (t) => t.sourceIp === event.sourceIp
  );
  const repeatedBlockedCount = recentFromSameIp.filter(
    (t) => t.action === 'BLOCKED'
  ).length;

  if (event.action === 'NOT FILTERED' && event.isSuspicious) {
    return {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      alertName: 'UNFILTERED SUSPICIOUS CONNECTION (FIREWALL DISABLED)',
      sourceIp: event.sourceIp,
      destinationPort: event.port,
      detectionTime: event.timestamp,
      severity: 'CRITICAL',
      description: `Suspicious ${event.protocol} traffic to port ${event.port} bypassed inspection because the simulated firewall is disabled.`,
      recommendation:
        'Re-enable the simulated firewall immediately so active filtering rules enforce network protection.',
    };
  }

  if (repeatedBlockedCount >= 2 && event.action === 'BLOCKED') {
    return {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      alertName: 'REPEATED BLOCKED CONNECTION ATTEMPTS',
      sourceIp: event.sourceIp,
      destinationPort: event.port,
      detectionTime: event.timestamp,
      severity: 'CRITICAL',
      description: `Source IP ${event.sourceIp} triggered ${repeatedBlockedCount + 1} blocked connection attempts, indicating persistent scanning or unauthorized probing.`,
      recommendation:
        'Keep source IP blocked at the perimeter and review targeted service logs for reconnaissance activity.',
    };
  }

  if (event.port === '23' && event.action === 'BLOCKED') {
    return {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      alertName: 'SUSPICIOUS CONNECTION ATTEMPT (BLOCKED TELNET PORT)',
      sourceIp: event.sourceIp,
      destinationPort: event.port,
      detectionTime: event.timestamp,
      severity: 'HIGH',
      description:
        'A connection attempted to access blocked Telnet port 23 (unencrypted remote administration protocol).',
      recommendation:
        'Investigate the source host, verify SSH is used instead of Telnet, and review firewall rules.',
    };
  }

  if (SUSPICIOUS_IPS.has(event.sourceIp)) {
    return {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      alertName: 'FLAGGED SUSPICIOUS IP CONNECTION',
      sourceIp: event.sourceIp,
      destinationPort: event.port,
      detectionTime: event.timestamp,
      severity: 'HIGH',
      description: `Connection attempt detected from flagged source IP ${event.sourceIp} targeting port ${event.port}/${event.protocol}.`,
      recommendation:
        'Verify whether this host is unauthorized and retain high-priority deny rules for this address.',
    };
  }

  if (event.action === 'BLOCKED') {
    return {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      alertName: 'UNAUTHORIZED PORT / DEFAULT-DENY BLOCK',
      sourceIp: event.sourceIp,
      destinationPort: event.port,
      detectionTime: event.timestamp,
      severity: 'MEDIUM',
      description: `${event.direction} ${event.protocol} connection to port ${event.port} was blocked (${event.matchedRuleName}).`,
      recommendation:
        'Confirm whether port access is legitimately required; otherwise keep blocked under default-deny policy.',
    };
  }

  if (recentFromSameIp.length >= 4) {
    return {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      alertName: 'HIGH CONNECTION FREQUENCY FROM SOURCE',
      sourceIp: event.sourceIp,
      destinationPort: event.port,
      detectionTime: event.timestamp,
      severity: 'LOW',
      description: `Source IP ${event.sourceIp} has generated ${recentFromSameIp.length + 1} simulated traffic requests in this session.`,
      recommendation:
        'Monitor connection burst patterns to confirm expected client traffic.',
    };
  }

  return null;
}
