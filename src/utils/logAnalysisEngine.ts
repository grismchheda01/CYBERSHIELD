import type {
  EventCategory,
  LogLevel,
  RawLogEntry,
} from '../data/logAnalyzerData';

export type SecurityStatus = 'Normal' | 'Warning' | 'Suspicious' | 'Threat';
export type ThreatSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AnalyzedLogEntry extends RawLogEntry {
  securityStatus: SecurityStatus;
  threatTags: string[];
  detectionExplanation: string;
  recommendedAction: string;
}

export interface DetectedThreatFinding {
  id: string;
  name: string;
  category:
    | 'Failed Login'
    | 'Brute Force'
    | 'Suspicious IP'
    | 'Privilege Escalation'
    | 'Malware Alert';
  sourceIp: string;
  detectionTime: string;
  severity: ThreatSeverity;
  relatedEventCount: number;
  relatedEntryIds: string[];
  detectedActivity: string;
  explanation: string;
  recommendation: string;
}

export interface LogAnalysisReport {
  id: string;
  fileName: string;
  analysisDate: string;
  isSampleData: boolean;
  overallStatus: 'HEALTHY' | 'ELEVATED' | 'CRITICAL';
  stats: {
    totalEntries: number;
    successfulActivities: number;
    warningEvents: number;
    failedLogins: number;
    criticalEvents: number;
    threatsDetected: number;
  };
  levelDistribution: {
    name: LogLevel;
    value: number;
    color: string;
  }[];
  eventsOverTime: {
    time: string;
    totalEvents: number;
    securityEvents: number;
  }[];
  threatCategoryDistribution: {
    category: string;
    count: number;
  }[];
  entries: AnalyzedLogEntry[];
  threats: DetectedThreatFinding[];
  suspiciousIps: string[];
  recommendations: string[];
}

function normalizeLevel(raw?: string): LogLevel {
  const val = (raw ?? '').trim().toUpperCase();
  if (val === 'CRITICAL' || val === 'CRIT' || val === 'ALERT' || val === 'EMERG') {
    return 'CRITICAL';
  }
  if (val === 'ERROR' || val === 'ERR' || val === 'FAIL') {
    return 'ERROR';
  }
  if (val === 'WARN' || val === 'WARNING') {
    return 'WARNING';
  }
  return 'INFO';
}

function parseCsvRow(line: string): string[] {
  const cols: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cols.push(current.trim());
  return cols;
}

function inferCategoryFromText(text: string, level: LogLevel): EventCategory {
  const lower = text.toLowerCase();
  if (
    lower.includes('malware') ||
    lower.includes('virus') ||
    lower.includes('suspicious executable') ||
    lower.includes('unauthorized modification') ||
    lower.includes('exfiltration')
  ) {
    return 'Malware Alert';
  }
  if (
    lower.includes('privilege escalation') ||
    lower.includes('unauthorized administrator') ||
    lower.includes('sudo') ||
    lower.includes('sudoers') ||
    lower.includes('privilege change')
  ) {
    return 'Privilege Escalation';
  }
  if (lower.includes('brute-force') || lower.includes('brute force')) {
    return 'Brute Force';
  }
  if (
    lower.includes('failed login') ||
    lower.includes('incorrect password') ||
    lower.includes('failed authentication') ||
    lower.includes('invalid login') ||
    lower.includes('authentication failure')
  ) {
    return 'Failed Login';
  }
  if (
    lower.includes('unrecognized ip') ||
    lower.includes('unfamiliar external ip') ||
    lower.includes('different ips') ||
    lower.includes('security violation') ||
    lower.includes('unauthorized access')
  ) {
    return 'Suspicious IP';
  }
  if (
    lower.includes('database connection failure') ||
    lower.includes('service shutdown') ||
    lower.includes('application failure') ||
    level === 'ERROR' ||
    level === 'CRITICAL'
  ) {
    return 'System Error';
  }
  if (level === 'WARNING') {
    return 'Warning Event';
  }
  return 'Normal Activity';
}

function parseTextLine(line: string, index: number): RawLogEntry | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Extract timestamp if present at start or ISO format
  const tsMatch = trimmed.match(
    /(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?)/
  );
  const syslogTsMatch = trimmed.match(/^([A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})/);
  const timestamp = tsMatch
    ? tsMatch[1].replace('T', ' ').replace('Z', '')
    : syslogTsMatch
      ? syslogTsMatch[1]
      : `Entry #${index + 1}`;

  // Extract log level
  const levelMatch = trimmed.match(
    /\b(CRITICAL|CRIT|ERROR|ERR|WARNING|WARN|INFO)\b/i
  );
  let level = normalizeLevel(levelMatch?.[1]);

  // If no explicit level tag, infer from keywords
  const lower = trimmed.toLowerCase();
  if (!levelMatch) {
    if (lower.includes('malware') || lower.includes('exfiltration') || lower.includes('critical')) {
      level = 'CRITICAL';
    } else if (lower.includes('failed') || lower.includes('error') || lower.includes('denied') || lower.includes('sudo')) {
      level = 'ERROR';
    } else if (lower.includes('warning') || lower.includes('unusual') || lower.includes('restart')) {
      level = 'WARNING';
    }
  }

  // Extract IPv4 address
  const ipMatch = trimmed.match(/\b((?:\d{1,3}\.){3}\d{1,3})\b/);
  const sourceIp = ipMatch ? ipMatch[1] : '127.0.0.1';

  // Extract username
  const userKv = trimmed.match(/(?:user|username|usr)=["']?([a-zA-Z0-9._-]+)["']?/i);
  const userFor = trimmed.match(/\bfor\s+(?:invalid\s+user\s+)?([a-zA-Z0-9._-]+)\b/i);
  const username = userKv?.[1] ?? userFor?.[1] ?? 'unknown';

  // Extract msg="..." or clean remainder
  const msgKv = trimmed.match(/msg=["']([^"']+)["']/i);
  let description = msgKv ? msgKv[1] : trimmed;
  if (!msgKv) {
    description = description
      .replace(tsMatch?.[0] ?? '', '')
      .replace(/\[(CRITICAL|ERROR|WARNING|WARN|INFO)\]/gi, '')
      .replace(/\bip=\S+/gi, '')
      .replace(/\buser=\S+/gi, '')
      .trim();
    if (!description) description = trimmed;
  }

  // Require at least some recognizable log structure (timestamp, level, IP, or multi-word log line)
  if (!tsMatch && !syslogTsMatch && !levelMatch && !ipMatch && trimmed.split(/\s+/).length < 3) {
    return null;
  }

  return {
    id: `uploaded-${index + 1}`,
    timestamp,
    level,
    sourceIp,
    username,
    description,
    category: inferCategoryFromText(description, level),
    rawLine: trimmed,
  };
}

function mapObjectToLogEntry(
  obj: Record<string, unknown>,
  index: number
): RawLogEntry | null {
  const getString = (keys: string[]): string => {
    for (const k of keys) {
      const val = obj[k];
      if (typeof val === 'string' && val.trim()) return val.trim();
      if (typeof val === 'number') return String(val);
    }
    return '';
  };

  const description = getString([
    'description',
    'message',
    'msg',
    'event',
    'event_description',
    'detail',
  ]);
  if (!description) return null;

  const timestamp =
    getString(['timestamp', 'time', 'date', 'created_at', '@timestamp']) ||
    `Entry #${index + 1}`;
  const rawLevel = getString(['level', 'severity', 'log_level', 'status']);
  const level = normalizeLevel(rawLevel || undefined);
  const sourceIp =
    getString(['sourceIp', 'source_ip', 'ip', 'client_ip', 'remote_addr']) ||
    '127.0.0.1';
  const username =
    getString(['username', 'user', 'account', 'actor']) || 'unknown';
  const rawCat = getString(['category', 'event_category', 'type']);
  const category = (rawCat as EventCategory) || inferCategoryFromText(description, level);

  return {
    id: `uploaded-${index + 1}`,
    timestamp,
    level,
    sourceIp,
    username,
    description,
    category: [
      'Normal Activity',
      'Warning Event',
      'Failed Login',
      'Brute Force',
      'Suspicious IP',
      'Privilege Escalation',
      'Malware Alert',
      'System Error',
    ].includes(category)
      ? category
      : inferCategoryFromText(description, level),
    rawLine: JSON.stringify(obj),
  };
}

export function parseUploadedLogFile(
  fileName: string,
  content: string
): { entries: RawLogEntry[]; error?: string } {
  const trimmed = content.trim();
  if (!trimmed) {
    return { entries: [], error: 'The uploaded file is empty.' };
  }

  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';

  if (ext === 'json') {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      const parsedObj =
        parsed && typeof parsed === 'object' && !Array.isArray(parsed)
          ? (parsed as Record<string, unknown>)
          : null;
      const list: unknown[] | null = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsedObj?.logs)
          ? (parsedObj.logs as unknown[])
          : Array.isArray(parsedObj?.entries)
            ? (parsedObj.entries as unknown[])
            : null;

      if (!list) {
        return {
          entries: [],
          error:
            'JSON log files must contain an array of log objects or newline-delimited JSON objects.',
        };
      }

      const entries = list
        .map((item: unknown, idx: number) =>
          item && typeof item === 'object'
            ? mapObjectToLogEntry(item as Record<string, unknown>, idx)
            : null
        )
        .filter((e: RawLogEntry | null): e is RawLogEntry => e !== null);

      if (entries.length === 0) {
        return {
          entries: [],
          error:
            'Could not locate log fields (message/description, timestamp, level) in the JSON file.',
        };
      }
      return { entries };
    } catch {
      // Fallback: Try Newline-Delimited JSON (NDJSON)
      const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
      const entries: RawLogEntry[] = [];
      for (let i = 0; i < lines.length; i++) {
        try {
          const obj = JSON.parse(lines[i]);
          if (obj && typeof obj === 'object') {
            const mapped = mapObjectToLogEntry(obj as Record<string, unknown>, i);
            if (mapped) entries.push(mapped);
          }
        } catch {
          return {
            entries: [],
            error:
              'Invalid JSON format. Provide either a valid JSON array or newline-delimited JSON (NDJSON).',
          };
        }
      }
      if (entries.length === 0) {
        return { entries: [], error: 'No valid log objects found in NDJSON file.' };
      }
      return { entries };
    }
  }

  if (ext === 'csv') {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return {
        entries: [],
        error: 'CSV file must contain a header row and at least one log row.',
      };
    }

    const headers = parseCsvRow(lines[0]).map((h) => h.toLowerCase());
    const entries: RawLogEntry[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCsvRow(lines[i]);
      if (values.length < 2) continue;

      const rowObj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        rowObj[h] = values[idx] ?? '';
      });

      const mapped = mapObjectToLogEntry(rowObj, i - 1);
      if (mapped) {
        mapped.rawLine = lines[i];
        entries.push(mapped);
      }
    }

    if (entries.length === 0) {
      return {
        entries: [],
        error:
          'Could not parse CSV rows. Expected columns such as timestamp, level, source_ip, username, description.',
      };
    }
    return { entries };
  }

  // .log or .txt
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const entries = lines
    .map((line, idx) => parseTextLine(line, idx))
    .filter((e): e is RawLogEntry => e !== null);

  if (entries.length === 0) {
    return {
      entries: [],
      error:
        'Unable to recognize log entries in this text file. Ensure lines contain timestamps, log levels, IPs, or descriptive event messages.',
    };
  }

  return { entries };
}

function parseTimestampMs(ts: string): number | null {
  const normalized = ts.includes('T') ? ts : ts.replace(' ', 'T');
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? null : parsed;
}

export function analyzeParsedLogs(
  rawEntries: RawLogEntry[],
  fileName: string,
  isSampleData: boolean
): LogAnalysisReport {
  const failedLoginEntries: RawLogEntry[] = [];
  const privEscEntries: RawLogEntry[] = [];
  const malwareEntries: RawLogEntry[] = [];
  const suspiciousIpEntries: RawLogEntry[] = [];

  // Per-entry classification
  const analyzedEntries: AnalyzedLogEntry[] = rawEntries.map((entry) => {
    const lower = entry.description.toLowerCase();
    const tags: string[] = [];

    const isFailedLogin =
      lower.includes('failed login') ||
      lower.includes('failed authentication') ||
      lower.includes('incorrect password') ||
      lower.includes('invalid login') ||
      lower.includes('authentication failure') ||
      entry.category === 'Failed Login' ||
      entry.category === 'Brute Force';

    const isPrivEsc =
      lower.includes('privilege escalation') ||
      lower.includes('unauthorized administrator') ||
      lower.includes('unexpected privilege') ||
      lower.includes('sudo') ||
      lower.includes('sudoers') ||
      lower.includes('disable auditd') ||
      entry.category === 'Privilege Escalation';

    const isMalwareOrSysThreat =
      lower.includes('malware detected') ||
      lower.includes('malware detection') ||
      lower.includes('virus detected') ||
      lower.includes('unauthorized modification') ||
      lower.includes('suspicious executable') ||
      lower.includes('security violation') ||
      lower.includes('data exfiltration') ||
      entry.category === 'Malware Alert';

    const isSuspiciousIp =
      lower.includes('unrecognized ip') ||
      lower.includes('unfamiliar external ip') ||
      lower.includes('different ips') ||
      lower.includes('unauthorized access') ||
      entry.category === 'Suspicious IP';

    const isSysError =
      lower.includes('database connection failure') ||
      lower.includes('service shutdown') ||
      lower.includes('service restart') ||
      lower.includes('application failure') ||
      lower.includes('unusual access time') ||
      lower.includes('suspicious file access');

    if (isFailedLogin) {
      tags.push('Failed Login');
      failedLoginEntries.push(entry);
    }
    if (isPrivEsc) {
      tags.push('Privilege Escalation');
      privEscEntries.push(entry);
    }
    if (isMalwareOrSysThreat) {
      tags.push('Malware / Integrity Alert');
      malwareEntries.push(entry);
    }
    if (isSuspiciousIp) {
      tags.push('Suspicious IP');
      suspiciousIpEntries.push(entry);
    }
    if (isSysError && tags.length === 0) {
      tags.push('System / Service Anomaly');
    }

    let securityStatus: SecurityStatus = 'Normal';
    if (isMalwareOrSysThreat || isPrivEsc || entry.level === 'CRITICAL') {
      securityStatus = 'Threat';
    } else if (isFailedLogin || isSuspiciousIp || entry.level === 'ERROR') {
      securityStatus = 'Suspicious';
    } else if (entry.level === 'WARNING' || isSysError) {
      securityStatus = 'Warning';
    }

    let detectionExplanation =
      'Routine operational event matching normal baseline activity.';
    let recommendedAction = 'No immediate action required; retain for audit trail.';

    if (isMalwareOrSysThreat) {
      detectionExplanation =
        'Keyword heuristics matched a critical malware, file modification, or exfiltration indicator in this log message (simulated rule match).';
      recommendedAction =
        'Isolate the affected host, verify file checksums, and run a dedicated endpoint malware scan.';
    } else if (isPrivEsc) {
      detectionExplanation =
        'Detected unauthorized administrator escalation, unexpected sudo invocation, or audit-tampering attempt.';
      recommendedAction =
        'Review administrator permissions, audit recent sudo commands, and revoke unauthorized temporary privileges.';
    } else if (isFailedLogin) {
      detectionExplanation =
        'Authentication failure detected. Multiple failures from the same IP within five minutes indicate potential brute-force activity.';
      recommendedAction =
        'Verify whether the user mistyped credentials or if an automated login attack is targeting the account.';
    } else if (isSuspiciousIp) {
      detectionExplanation =
        'Source IP exhibited unrecognized origin, multi-IP account hopping, or blocked access patterns.';
      recommendedAction =
        'Cross-check the IP against trusted campus/corporate ranges and consider temporary rate-limiting.';
    } else if (entry.level === 'ERROR' || entry.level === 'WARNING') {
      detectionExplanation =
        'Operational warning or service failure detected that may impact availability or require review.';
      recommendedAction =
        'Inspect service health logs and verify recent configuration or deployment changes.';
    }

    return {
      ...entry,
      securityStatus,
      threatTags: tags,
      detectionExplanation,
      recommendedAction,
    };
  });

  // B. Brute-Force Detection (5+ failed logins from same IP within 5 minutes)
  const threats: DetectedThreatFinding[] = [];
  const bruteForceIps = new Set<string>();
  const failedByIp = new Map<string, RawLogEntry[]>();

  failedLoginEntries.forEach((entry) => {
    const list = failedByIp.get(entry.sourceIp) ?? [];
    list.push(entry);
    failedByIp.set(entry.sourceIp, list);
  });

  failedByIp.forEach((events, ip) => {
    // Sort by timestamp if parseable
    const withMs = events.map((ev, idx) => ({
      ev,
      ms: parseTimestampMs(ev.timestamp) ?? idx * 15000,
    }));
    withMs.sort((a, b) => a.ms - b.ms);

    let maxInWindow = 0;
    let windowStartIdx = 0;
    let bestSlice: RawLogEntry[] = [];

    for (let i = 0; i < withMs.length; i++) {
      while (withMs[i].ms - withMs[windowStartIdx].ms > 5 * 60 * 1000) {
        windowStartIdx++;
      }
      const count = i - windowStartIdx + 1;
      if (count > maxInWindow) {
        maxInWindow = count;
        bestSlice = withMs.slice(windowStartIdx, i + 1).map((x) => x.ev);
      }
    }

    if (maxInWindow >= 5) {
      bruteForceIps.add(ip);
      threats.push({
        id: `threat-bf-${ip}`,
        name: 'THREAT DETECTED: POSSIBLE BRUTE-FORCE ATTACK',
        category: 'Brute Force',
        sourceIp: ip,
        detectionTime: bestSlice[bestSlice.length - 1]?.timestamp ?? events[0].timestamp,
        severity: 'HIGH',
        relatedEventCount: events.length,
        relatedEntryIds: events.map((e) => e.id),
        detectedActivity: `${events.length} failed login attempts within five minutes.`,
        explanation:
          'Repeated authentication failures from the same IP indicate a possible brute-force attack (simulated rule threshold: >= 5 failures in 5 minutes).',
        recommendation:
          'Review the affected account, enforce strong authentication / MFA, and temporarily block or rate-limit the source IP.',
      });
    } else if (events.length >= 2) {
      threats.push({
        id: `threat-fl-${ip}`,
        name: 'REPEATED FAILED LOGIN ATTEMPTS',
        category: 'Failed Login',
        sourceIp: ip,
        detectionTime: events[events.length - 1].timestamp,
        severity: 'MEDIUM',
        relatedEventCount: events.length,
        relatedEntryIds: events.map((e) => e.id),
        detectedActivity: `${events.length} failed authentication events recorded.`,
        explanation:
          'Multiple unsuccessful login attempts were observed from this source IP.',
        recommendation:
          'Monitor account activity and enable lockout thresholds after repeated failed logins.',
      });
    }
  });

  // Update brute-force entries' securityStatus to 'Threat'
  analyzedEntries.forEach((entry) => {
    if (
      bruteForceIps.has(entry.sourceIp) &&
      (entry.category === 'Failed Login' || entry.category === 'Brute Force')
    ) {
      entry.securityStatus = 'Threat';
      if (!entry.threatTags.includes('Brute Force')) {
        entry.threatTags.push('Brute Force');
      }
    }
  });

  // C. Suspicious IP Detection (group non-brute-force suspicious IPs)
  const suspByIp = new Map<string, RawLogEntry[]>();
  suspiciousIpEntries.forEach((ev) => {
    if (bruteForceIps.has(ev.sourceIp)) return;
    const list = suspByIp.get(ev.sourceIp) ?? [];
    list.push(ev);
    suspByIp.set(ev.sourceIp, list);
  });

  suspByIp.forEach((events, ip) => {
    threats.push({
      id: `threat-ip-${ip}`,
      name: 'SUSPICIOUS IP ACTIVITY DETECTED',
      category: 'Suspicious IP',
      sourceIp: ip,
      detectionTime: events[events.length - 1].timestamp,
      severity: 'MEDIUM',
      relatedEventCount: events.length,
      relatedEntryIds: events.map((e) => e.id),
      detectedActivity: `${events.length} anomalous access or geo-policy events from ${ip}.`,
      explanation:
        'Source IP triggered unrecognized IP, multi-IP login switching, or unauthorized endpoint probe indicators.',
      recommendation:
        'Investigate the source IP reputation, confirm user travel/VPN status, and restrict unauthorized endpoints.',
    });
  });

  // D. Privilege Escalation Findings
  if (privEscEntries.length > 0) {
    const ips = Array.from(new Set(privEscEntries.map((e) => e.sourceIp)));
    threats.push({
      id: 'threat-priv-esc',
      name: 'THREAT DETECTED: PRIVILEGE ESCALATION',
      category: 'Privilege Escalation',
      sourceIp: ips.join(', '),
      detectionTime: privEscEntries[privEscEntries.length - 1].timestamp,
      severity: 'CRITICAL',
      relatedEventCount: privEscEntries.length,
      relatedEntryIds: privEscEntries.map((e) => e.id),
      detectedActivity: `${privEscEntries.length} unauthorized administrator or sudo privilege events detected.`,
      explanation:
        'Unexpected administrative privilege activity, sudoers modification, or audit-log tampering was identified.',
      recommendation:
        'Review administrator permissions immediately, audit command history, and rotate privileged credentials.',
    });
  }

  // E. Malware & System Integrity Findings
  if (malwareEntries.length > 0) {
    const ips = Array.from(new Set(malwareEntries.map((e) => e.sourceIp)));
    threats.push({
      id: 'threat-malware',
      name: 'CRITICAL ALERT: MALWARE & SYSTEM INTEGRITY THREAT',
      category: 'Malware Alert',
      sourceIp: ips.join(', '),
      detectionTime: malwareEntries[malwareEntries.length - 1].timestamp,
      severity: 'CRITICAL',
      relatedEventCount: malwareEntries.length,
      relatedEntryIds: malwareEntries.map((e) => e.id),
      detectedActivity: `${malwareEntries.length} critical malware, system modification, or exfiltration keyword matches.`,
      explanation:
        'Log entries matched critical malware or unauthorized modification keywords (note: keyword matching is a simulation heuristic, not full binary EDR analysis).',
      recommendation:
        'Quarantine affected endpoints, restore tampered configuration files from verified backups, and inspect outbound network flows.',
    });
  }

  // Compute Statistics
  const infoCount = analyzedEntries.filter((e) => e.level === 'INFO').length;
  const warningCount = analyzedEntries.filter((e) => e.level === 'WARNING').length;
  const errorCount = analyzedEntries.filter((e) => e.level === 'ERROR').length;
  const criticalCount = analyzedEntries.filter((e) => e.level === 'CRITICAL').length;

  const successfulActivities = analyzedEntries.filter(
    (e) => e.level === 'INFO' && e.securityStatus === 'Normal'
  ).length;

  // Chart 1: Log Level Distribution
  const levelDistribution: LogAnalysisReport['levelDistribution'] = [
    { name: 'INFO', value: infoCount, color: '#00BFA6' },
    { name: 'WARNING', value: warningCount, color: '#F59E0B' },
    { name: 'ERROR', value: errorCount, color: '#F97316' },
    { name: 'CRITICAL', value: criticalCount, color: '#EF4444' },
  ];

  // Chart 2: Events Over Time (bucketed into chronological slices)
  const bucketMap = new Map<
    string,
    { time: string; totalEvents: number; securityEvents: number }
  >();

  analyzedEntries.forEach((entry, idx) => {
    const timeMatch = entry.timestamp.match(/(\d{2}:\d{2})/);
    let bucketLabel = `Batch ${Math.floor(idx / 6) + 1}`;
    if (timeMatch) {
      const [hh, mm] = timeMatch[1].split(':');
      const roundedMin = Math.floor(Number(mm) / 10) * 10;
      bucketLabel = `${hh}:${String(roundedMin).padStart(2, '0')}`;
    }

    const existing = bucketMap.get(bucketLabel) ?? {
      time: bucketLabel,
      totalEvents: 0,
      securityEvents: 0,
    };
    existing.totalEvents += 1;
    if (entry.securityStatus !== 'Normal') {
      existing.securityEvents += 1;
    }
    bucketMap.set(bucketLabel, existing);
  });

  const eventsOverTime = Array.from(bucketMap.values());

  // Chart 3: Threat Category Distribution
  const threatCategoryDistribution = [
    {
      category: 'Failed Login',
      count: failedLoginEntries.length,
    },
    {
      category: 'Brute Force',
      count: analyzedEntries.filter((e) => e.threatTags.includes('Brute Force')).length,
    },
    {
      category: 'Suspicious IP',
      count: suspiciousIpEntries.length,
    },
    {
      category: 'Privilege Escalation',
      count: privEscEntries.length,
    },
    {
      category: 'Malware Alert',
      count: malwareEntries.length,
    },
  ];

  const suspiciousIps = Array.from(
    new Set([
      ...Array.from(bruteForceIps),
      ...suspiciousIpEntries.map((e) => e.sourceIp),
      ...privEscEntries.map((e) => e.sourceIp),
      ...malwareEntries.map((e) => e.sourceIp),
    ])
  );

  // Dynamic Security Recommendations
  const recommendations: string[] = [];
  if (failedLoginEntries.length > 0 || bruteForceIps.size > 0) {
    recommendations.push(
      'Investigate repeated failed login attempts and enable multi-factor authentication (MFA) across admin and user portals.'
    );
  }
  if (privEscEntries.length > 0) {
    recommendations.push(
      'Review administrator privileges, audit sudoers changes, and enforce least-privilege role controls.'
    );
  }
  if (suspiciousIps.length > 0) {
    recommendations.push(
      `Monitor and apply rate-limiting or firewall rules for flagged source IPs (${suspiciousIps.slice(0, 3).join(', ')}).`
    );
  }
  if (malwareEntries.length > 0) {
    recommendations.push(
      'Isolate hosts triggering malware or unauthorized file-modification alerts and verify system integrity.'
    );
  }
  if (warningCount > 0 || errorCount > 0) {
    recommendations.push(
      'Review unexpected service restarts, database timeouts, and update outdated server packages.'
    );
  }
  recommendations.push(
    'Maintain centralized security log retention and continuous automated alert monitoring.'
  );

  const overallStatus: LogAnalysisReport['overallStatus'] =
    criticalCount > 0 || bruteForceIps.size > 0 || privEscEntries.length > 0
      ? 'CRITICAL'
      : warningCount > 0 || threats.length > 0
        ? 'ELEVATED'
        : 'HEALTHY';

  const analysisDate = new Date().toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    id: `log-report-${Date.now()}`,
    fileName,
    analysisDate,
    isSampleData,
    overallStatus,
    stats: {
      totalEntries: analyzedEntries.length,
      successfulActivities,
      warningEvents: warningCount,
      failedLogins: failedLoginEntries.length,
      criticalEvents: criticalCount,
      threatsDetected: threats.length,
    },
    levelDistribution,
    eventsOverTime,
    threatCategoryDistribution,
    entries: analyzedEntries,
    threats,
    suspiciousIps,
    recommendations,
  };
}
