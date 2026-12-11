export type ReputationStatus = 'TRUSTED' | 'SUSPICIOUS' | 'MALICIOUS' | 'UNKNOWN';

export type ThreatRiskTier =
  | 'LOW RISK'
  | 'GUARDED'
  | 'MODERATE RISK'
  | 'HIGH RISK'
  | 'CRITICAL RISK';

export type BlacklistResult = 'LISTED' | 'NOT LISTED' | 'UNKNOWN';

export type ThreatIndicatorStatus = 'DETECTED' | 'NOT DETECTED' | 'UNKNOWN';
export type ThreatLevelLabel = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'UNKNOWN';

export interface ThreatCategoryIndicator {
  category:
    | 'Malware Activity'
    | 'Phishing Activity'
    | 'Spam Activity'
    | 'Brute-Force Attempts'
    | 'Port Scanning'
    | 'Botnet Activity'
    | 'Suspicious Network Behavior';
  status: ThreatIndicatorStatus;
  sampleReports: number;
  threatLevel: ThreatLevelLabel;
  explanation: string;
  recommendation: string;
}

export interface BlacklistSummary {
  dnsbl: BlacklistResult;
  spamDb: BlacklistResult;
  malwareDb: BlacklistResult;
  threatIntel: BlacklistResult;
}

export interface IpReputationRecord {
  id: string;
  ipAddress: string;
  ipVersion: 'IPv4';
  addressType: string;
  addressClassification: string;
  sampleCountryContext: string;
  networkCategory: string;
  reputationStatus: ReputationStatus;
  threatScore: number; // 0-100 where higher = greater risk
  riskTier: ThreatRiskTier;
  primaryThreatCategory: string;
  totalSampleReports: number;
  summaryExplanation: string;
  threatIndicators: ThreatCategoryIndicator[];
  blacklistStatus: BlacklistSummary;
  recommendations: string[];
  lookupDate: string;
  isPrivateOrReserved: boolean;
}

interface SampleIpSeed {
  ipAddress: string;
  reputationStatus: Exclude<ReputationStatus, 'UNKNOWN'>;
  threatScore: number;
  sampleCountryContext: string;
  networkCategory: string;
  primaryThreatCategory: string;
  totalSampleReports: number;
  summaryExplanation: string;
  detectedCategories: Partial<
    Record<
      ThreatCategoryIndicator['category'],
      { reports: number; level: ThreatLevelLabel; detail: string; rec: string }
    >
  >;
  blacklistStatus: BlacklistSummary;
  recommendations: string[];
}

export const IP_ANALYSIS_STAGES = [
  'Initializing IP Analyzer.',
  'Validating IP Address.',
  'Checking Sample Reputation Database.',
  'Analyzing Threat Indicators.',
  'Evaluating Suspicious Activity.',
  'Calculating Reputation Score.',
  'Generating Security Report.',
] as const;

export const SAMPLE_IP_PRESETS: { ip: string; label: string }[] = [
  { ip: '8.8.8.8', label: 'Trusted Public DNS (8.8.8.8)' },
  { ip: '198.51.100.42', label: 'Suspicious Demo IP (198.51.100.42)' },
  { ip: '203.0.113.105', label: 'Malicious Brute-Force Demo (203.0.113.105)' },
  { ip: '192.0.2.211', label: 'Malicious Botnet Demo (192.0.2.211)' },
  { ip: '192.168.1.25', label: 'Private RFC 1918 IP (192.168.1.25)' },
  { ip: '93.184.216.34', label: 'Unlisted Unknown IP (93.184.216.34)' },
];

const ALL_THREAT_CATEGORIES: ThreatCategoryIndicator['category'][] = [
  'Malware Activity',
  'Phishing Activity',
  'Spam Activity',
  'Brute-Force Attempts',
  'Port Scanning',
  'Botnet Activity',
  'Suspicious Network Behavior',
];

export const SAMPLE_IP_DATABASE: SampleIpSeed[] = [
  // A. TRUSTED IP ADDRESSES (4)
  {
    ipAddress: '8.8.8.8',
    reputationStatus: 'TRUSTED',
    threatScore: 4,
    sampleCountryContext: 'Global Anycast (Sample Reference)',
    networkCategory: 'Public DNS Infrastructure',
    primaryThreatCategory: 'None (Trusted Resolver)',
    totalSampleReports: 0,
    summaryExplanation:
      'Demonstration record for a well-known public DNS resolver with no simulated abuse or threat activity.',
    detectedCategories: {},
    blacklistStatus: {
      dnsbl: 'NOT LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'NOT LISTED',
    },
    recommendations: [
      'No threat indicators found in the demonstration database.',
      'Continue normal DNS filtering and monitor unexpected tunneling volume if high traffic occurs.',
    ],
  },
  {
    ipAddress: '1.1.1.1',
    reputationStatus: 'TRUSTED',
    threatScore: 3,
    sampleCountryContext: 'Global Anycast (Sample Reference)',
    networkCategory: 'Public DNS Infrastructure',
    primaryThreatCategory: 'None (Trusted Resolver)',
    totalSampleReports: 0,
    summaryExplanation:
      'Demonstration record representing a trusted public DNS service with clean reputation indicators.',
    detectedCategories: {},
    blacklistStatus: {
      dnsbl: 'NOT LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'NOT LISTED',
    },
    recommendations: [
      'No remediation required; standard trusted public DNS endpoint.',
      'Ensure outbound DNS requests follow organizational resolver policy.',
    ],
  },
  {
    ipAddress: '208.67.222.222',
    reputationStatus: 'TRUSTED',
    threatScore: 5,
    sampleCountryContext: 'Global Anycast (Sample Reference)',
    networkCategory: 'Public DNS / Security Filtering',
    primaryThreatCategory: 'None (Trusted Resolver)',
    totalSampleReports: 0,
    summaryExplanation:
      'Demonstration record for a trusted recursive DNS service with clean historical telemetry.',
    detectedCategories: {},
    blacklistStatus: {
      dnsbl: 'NOT LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'NOT LISTED',
    },
    recommendations: [
      'Trusted infrastructure address in demonstration records; no block action needed.',
    ],
  },
  {
    ipAddress: '9.9.9.9',
    reputationStatus: 'TRUSTED',
    threatScore: 4,
    sampleCountryContext: 'Global Anycast (Sample Reference)',
    networkCategory: 'Public DNS Infrastructure',
    primaryThreatCategory: 'None (Trusted Resolver)',
    totalSampleReports: 0,
    summaryExplanation:
      'Demonstration record for a security-focused public DNS resolver with zero simulated abuse listings.',
    detectedCategories: {},
    blacklistStatus: {
      dnsbl: 'NOT LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'NOT LISTED',
    },
    recommendations: [
      'Trusted demonstration entry; retain normal monitoring baselines.',
    ],
  },

  // B. SUSPICIOUS IP ADDRESSES (4 Fictional / RFC 5737 TEST-NET addresses)
  {
    ipAddress: '198.51.100.42',
    reputationStatus: 'SUSPICIOUS',
    threatScore: 48,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'Unverified External Host',
    primaryThreatCategory: 'Port Scanning & Probing',
    totalSampleReports: 14,
    summaryExplanation:
      'Demonstration record flagged for intermittent TCP port probing and anomalous HTTP requests against public endpoints.',
    detectedCategories: {
      'Port Scanning': {
        reports: 9,
        level: 'MEDIUM',
        detail:
          'The demonstration dataset logs 9 sequential connection probes across common web and admin ports.',
        rec: 'Verify firewall logs and apply connection rate limiting if probing persists.',
      },
      'Suspicious Network Behavior': {
        reports: 5,
        level: 'MEDIUM',
        detail:
          'Automated scanner user-agents and directory probing patterns appeared in sample telemetry.',
        rec: 'Enable WAF rules or temporary rate-limiting for repetitive endpoint probes.',
      },
    },
    blacklistStatus: {
      dnsbl: 'NOT LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Monitor traffic originating from this IP for escalated scanning or credential attacks.',
      'Ensure unnecessary ports are closed and rate-limiting is enabled on public endpoints.',
    ],
  },
  {
    ipAddress: '203.0.113.45',
    reputationStatus: 'SUSPICIOUS',
    threatScore: 54,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'External VPN / Proxy Node (Demo)',
    primaryThreatCategory: 'Suspicious Network Behavior',
    totalSampleReports: 19,
    summaryExplanation:
      'Demonstration record showing unusual off-hours login attempts and rapid IP switching across user accounts.',
    detectedCategories: {
      'Brute-Force Attempts': {
        reports: 7,
        level: 'MEDIUM',
        detail:
          'Moderate number of failed login attempts recorded across demonstration portal accounts.',
        rec: 'Confirm whether the legitimate user is using a VPN and require MFA verification.',
      },
      'Suspicious Network Behavior': {
        reports: 12,
        level: 'MEDIUM',
        detail:
          'Sample activity shows login attempts from multiple accounts within a short interval.',
        rec: 'Audit authentication logs and trigger step-up MFA challenges.',
      },
    },
    blacklistStatus: {
      dnsbl: 'NOT LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Review recent login sessions and verify user identity before granting sensitive access.',
      'Enforce multi-factor authentication (MFA) on all remote login portals.',
    ],
  },
  {
    ipAddress: '192.0.2.88',
    reputationStatus: 'SUSPICIOUS',
    threatScore: 42,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'Cloud Hosting Subnet (Demo)',
    primaryThreatCategory: 'Spam & Scraper Activity',
    totalSampleReports: 11,
    summaryExplanation:
      'Demonstration record linked to automated web scraping and unsolicited form submissions.',
    detectedCategories: {
      'Spam Activity': {
        reports: 6,
        level: 'LOW',
        detail:
          'Sample contact-form spam and automated bulk POST submissions logged.',
        rec: 'Protect forms with CAPTCHA or rate-limiting.',
      },
      'Suspicious Network Behavior': {
        reports: 5,
        level: 'MEDIUM',
        detail:
          'High request cadence resembling non-browser scraping traffic.',
        rec: 'Throttle high-frequency client requests at the reverse proxy.',
      },
    },
    blacklistStatus: {
      dnsbl: 'NOT LISTED',
      spamDb: 'LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'NOT LISTED',
    },
    recommendations: [
      'Apply request throttling and anti-bot validation on public web forms.',
    ],
  },
  {
    ipAddress: '198.51.100.77',
    reputationStatus: 'SUSPICIOUS',
    threatScore: 58,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'External Scanner Host (Demo)',
    primaryThreatCategory: 'Directory & Vulnerability Probing',
    totalSampleReports: 23,
    summaryExplanation:
      'Demonstration dataset records repeated 404/403 directory traversal probes against simulated web servers.',
    detectedCategories: {
      'Port Scanning': {
        reports: 8,
        level: 'MEDIUM',
        detail: 'Probe attempts across ports 80, 443, 8080, and 8443.',
        rec: 'Restrict management ports to internal subnets.',
      },
      'Suspicious Network Behavior': {
        reports: 15,
        level: 'HIGH',
        detail:
          'Repeated path traversal strings (e.g., /.env and /admin probes) in sample logs.',
        rec: 'Verify web server access controls and block repeated traversal attempts.',
      },
    },
    blacklistStatus: {
      dnsbl: 'LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Inspect web access logs for successful 200 responses to sensitive paths.',
      'Consider temporary IP blocking if reconnaissance continues.',
    ],
  },

  // C. MALICIOUS IP ADDRESSES (7 Fictional / RFC 5737 TEST-NET demonstration addresses)
  {
    ipAddress: '203.0.113.105',
    reputationStatus: 'MALICIOUS',
    threatScore: 84,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'High-Risk Threat Source (Demo)',
    primaryThreatCategory: 'Brute-Force Attempts',
    totalSampleReports: 64,
    summaryExplanation:
      'Demonstration record representing an aggressive brute-force attacker targeting SSH (port 22) and admin login portals.',
    detectedCategories: {
      'Brute-Force Attempts': {
        reports: 46,
        level: 'HIGH',
        detail:
          'The demonstration reputation database contains repeated failed authentication activity associated with this sample IP address.',
        rec: 'Investigate the source, review authentication logs, and block or rate-limit the IP.',
      },
      'Port Scanning': {
        reports: 12,
        level: 'MEDIUM',
        detail:
          'Initial SSH and Telnet port sweeps preceded credential stuffing attempts.',
        rec: 'Close unused legacy ports and enforce key-based SSH authentication.',
      },
      'Suspicious Network Behavior': {
        reports: 6,
        level: 'HIGH',
        detail: 'Automated credential dictionary spraying across admin usernames.',
        rec: 'Enable account lockout policies and multi-factor authentication.',
      },
    },
    blacklistStatus: {
      dnsbl: 'LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Block this source IP at the perimeter firewall or rate-limit SSH/auth endpoints.',
      'Audit authentication logs for any successful logins from this address.',
      'Enforce MFA and disable password-only SSH access.',
    ],
  },
  {
    ipAddress: '198.51.100.201',
    reputationStatus: 'MALICIOUS',
    threatScore: 92,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'Simulated C2 / Exfiltration Node',
    primaryThreatCategory: 'Malware Activity',
    totalSampleReports: 88,
    summaryExplanation:
      'Demonstration record linked to simulated malware command-and-control (C2) callbacks and unauthorized outbound data transfers.',
    detectedCategories: {
      'Malware Activity': {
        reports: 52,
        level: 'CRITICAL',
        detail:
          'Simulated threat feed identifies payload staging and C2 beaconing patterns.',
        rec: 'Isolate any internal host communicating with this IP and run malware scans.',
      },
      'Botnet Activity': {
        reports: 19,
        level: 'HIGH',
        detail: 'Associated with coordinated botnet command traffic in sample logs.',
        rec: 'Block outbound connections at egress firewall and inspect infected hosts.',
      },
      'Suspicious Network Behavior': {
        reports: 17,
        level: 'HIGH',
        detail: 'Unusual high-volume encrypted outbound transfers logged.',
        rec: 'Inspect DNS and proxy logs for beaconing intervals.',
      },
    },
    blacklistStatus: {
      dnsbl: 'LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Immediately block inbound and outbound traffic to this IP in firewall rules.',
      'Quarantine any internal endpoint exhibiting outbound connections to this address.',
    ],
  },
  {
    ipAddress: '192.0.2.150',
    reputationStatus: 'MALICIOUS',
    threatScore: 74,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'Automated Reconnaissance Host (Demo)',
    primaryThreatCategory: 'Port Scanning',
    totalSampleReports: 51,
    summaryExplanation:
      'Demonstration record associated with widespread port scanning across TCP ports 21, 22, 23, 445, and 3389.',
    detectedCategories: {
      'Port Scanning': {
        reports: 39,
        level: 'HIGH',
        detail:
          'Simulated network telemetry shows rapid SYN scans targeting multiple internal hosts.',
        rec: 'Enable IDS/IPS scan thresholds and drop unsolicited packets.',
      },
      'Suspicious Network Behavior': {
        reports: 12,
        level: 'MEDIUM',
        detail: 'Banner-grabbing attempts on exposed service ports.',
        rec: 'Minimize exposed network ports and verify firewall default-deny rules.',
      },
    },
    blacklistStatus: {
      dnsbl: 'LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Verify firewall rules to ensure administrative ports (22, 23, 3389) are not publicly reachable.',
      'Monitor SIEM logs for follow-up exploitation attempts.',
    ],
  },
  {
    ipAddress: '203.0.113.199',
    reputationStatus: 'MALICIOUS',
    threatScore: 88,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'Simulated Phishing & Malware Host',
    primaryThreatCategory: 'Phishing Activity',
    totalSampleReports: 73,
    summaryExplanation:
      'Demonstration record flagged for hosting spoofed credential-harvesting pages and malicious attachments.',
    detectedCategories: {
      'Phishing Activity': {
        reports: 41,
        level: 'CRITICAL',
        detail:
          'Sample intelligence indicates deceptive login pages impersonating institutional portals.',
        rec: 'Block domain/IP in web proxy and alert users who visited links.',
      },
      'Malware Activity': {
        reports: 20,
        level: 'HIGH',
        detail: 'Hosted malicious script payloads in demonstration archive.',
        rec: 'Scan downloads and purge phishing emails referencing this IP.',
      },
      'Spam Activity': {
        reports: 12,
        level: 'MEDIUM',
        detail: 'Sent bulk phishing lure messages in sample data.',
        rec: 'Update email gateway blocklists.',
      },
    },
    blacklistStatus: {
      dnsbl: 'LISTED',
      spamDb: 'LISTED',
      malwareDb: 'LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Block access at DNS/web filtering layers and quarantine matching emails.',
      'Force password resets for any user who interacted with links pointing to this host.',
    ],
  },
  {
    ipAddress: '198.51.100.164',
    reputationStatus: 'MALICIOUS',
    threatScore: 68,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'Abusive Mail Relay (Demo)',
    primaryThreatCategory: 'Spam Activity',
    totalSampleReports: 45,
    summaryExplanation:
      'Demonstration record representing an open mail relay distributing high-volume spam and phishing campaigns.',
    detectedCategories: {
      'Spam Activity': {
        reports: 31,
        level: 'HIGH',
        detail: 'High volume of unsolicited SMTP traffic flagged in sample feeds.',
        rec: 'Reject SMTP connections from this IP and enforce SPF/DKIM/DMARC.',
      },
      'Phishing Activity': {
        reports: 14,
        level: 'MEDIUM',
        detail: 'Included deceptive links in simulated spam batches.',
        rec: 'Quarantine inbound messages from this sender IP.',
      },
    },
    blacklistStatus: {
      dnsbl: 'LISTED',
      spamDb: 'LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Enforce SPF, DKIM, and DMARC verification on inbound mail gateways.',
      'Block unsolicited SMTP relays matching this sample address.',
    ],
  },
  {
    ipAddress: '192.0.2.211',
    reputationStatus: 'MALICIOUS',
    threatScore: 95,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'Botnet Infected Endpoint (Demo)',
    primaryThreatCategory: 'Botnet Activity',
    totalSampleReports: 112,
    summaryExplanation:
      'Demonstration record representing a compromised botnet participant performing DDoS amplification, credential stuffing, and malware propagation.',
    detectedCategories: {
      'Botnet Activity': {
        reports: 58,
        level: 'CRITICAL',
        detail:
          'Active botnet participation observed in simulated threat intelligence telemetry.',
        rec: 'Block at perimeter firewall and enable DDoS/rate-limit mitigations.',
      },
      'Malware Activity': {
        reports: 24,
        level: 'HIGH',
        detail: 'Distributing worm-like propagation probes in demo logs.',
        rec: 'Update endpoint signatures and block lateral SMB/SSH attempts.',
      },
      'Brute-Force Attempts': {
        reports: 18,
        level: 'HIGH',
        detail: 'Coordinated dictionary login attempts alongside botnet peers.',
        rec: 'Deploy fail2ban / automated IP lockout controls.',
      },
      'Port Scanning': {
        reports: 12,
        level: 'MEDIUM',
        detail: 'Automated scanning for vulnerable services.',
        rec: 'Audit exposed perimeter services.',
      },
    },
    blacklistStatus: {
      dnsbl: 'LISTED',
      spamDb: 'LISTED',
      malwareDb: 'LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Immediately block all traffic from this botnet node at the edge firewall.',
      'Inspect network logs for any internal hosts exhibiting botnet callback behavior.',
    ],
  },
  {
    ipAddress: '203.0.113.89',
    reputationStatus: 'MALICIOUS',
    threatScore: 76,
    sampleCountryContext: 'Demonstration Test-Net (RFC 5737)',
    networkCategory: 'Credential Stuffing Source (Demo)',
    primaryThreatCategory: 'Suspicious Network Behavior',
    totalSampleReports: 49,
    summaryExplanation:
      'Demonstration record representing automated credential stuffing and geo-policy violations against authentication APIs.',
    detectedCategories: {
      'Brute-Force Attempts': {
        reports: 27,
        level: 'HIGH',
        detail:
          'Simulated API logs show rapid breached-password replay attempts.',
        rec: 'Require MFA and implement breached-password screening.',
      },
      'Suspicious Network Behavior': {
        reports: 22,
        level: 'HIGH',
        detail: 'High failure ratio on /api/v1/auth/login endpoints.',
        rec: 'Apply bot detection and IP reputation rate-limiting.',
      },
    },
    blacklistStatus: {
      dnsbl: 'LISTED',
      spamDb: 'NOT LISTED',
      malwareDb: 'NOT LISTED',
      threatIntel: 'LISTED',
    },
    recommendations: [
      'Rate-limit authentication APIs and monitor affected user accounts.',
    ],
  },
];

export function validateIpv4Input(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter an IPv4 address (e.g., 8.8.8.8 or 203.0.113.105).',
    };
  }

  const parts = trimmed.split('.');
  if (parts.length !== 4) {
    return {
      valid: false,
      normalized: '',
      error:
        'Incomplete or malformed IPv4 address. An IPv4 address must contain exactly four dot-separated octets (e.g., 198.51.100.42).',
    };
  }

  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return {
        valid: false,
        normalized: '',
        error:
          'Invalid IPv4 characters detected. Each octet must be a numeric value between 0 and 255.',
      };
    }
    const num = Number(part);
    if (num < 0 || num > 255) {
      return {
        valid: false,
        normalized: '',
        error: `Out-of-range octet "${part}". Each IPv4 octet must be between 0 and 255.`,
      };
    }
  }

  const normalized = parts.map((p) => String(Number(p))).join('.');
  return { valid: true, normalized };
}

function classifyPrivateOrReserved(ip: string): {
  isPrivateOrReserved: boolean;
  addressType: string;
  classification: string;
  explanation: string;
} {
  const [a, b, c] = ip.split('.').map(Number);

  if (a === 10) {
    return {
      isPrivateOrReserved: true,
      addressType: 'Private Network (RFC 1918)',
      classification: 'Private / Internal Address (10.0.0.0/8)',
      explanation:
        'This IP belongs to the RFC 1918 private address space used inside local/enterprise networks rather than the public internet.',
    };
  }
  if (a === 172 && b >= 16 && b <= 31) {
    return {
      isPrivateOrReserved: true,
      addressType: 'Private Network (RFC 1918)',
      classification: 'Private / Internal Address (172.16.0.0/12)',
      explanation:
        'This IP belongs to the RFC 1918 private address range reserved for internal networks.',
    };
  }
  if (a === 192 && b === 168) {
    return {
      isPrivateOrReserved: true,
      addressType: 'Private Network (RFC 1918)',
      classification: 'Private / Local Network Address (192.168.0.0/16)',
      explanation:
        'This IP is a private LAN address (RFC 1918) and does not carry a public internet threat reputation.',
    };
  }
  if (a === 127) {
    return {
      isPrivateOrReserved: true,
      addressType: 'Loopback Address (RFC 1122)',
      classification: 'Reserved Loopback Range (127.0.0.0/8)',
      explanation:
        'Loopback addresses refer strictly to the local host device itself and are not routable on public networks.',
    };
  }
  if (a === 169 && b === 254) {
    return {
      isPrivateOrReserved: true,
      addressType: 'Link-Local Address (RFC 3927)',
      classification: 'Reserved Link-Local Range (169.254.0.0/16)',
      explanation:
        'Link-local addresses are auto-assigned on local segments when DHCP is unavailable.',
    };
  }
  if (a === 100 && b >= 64 && b <= 127) {
    return {
      isPrivateOrReserved: true,
      addressType: 'Carrier-Grade NAT (RFC 6598)',
      classification: 'Shared Address Space (100.64.0.0/10)',
      explanation:
        'Reserved for ISP Carrier-Grade NAT rather than individual public reputation tracking.',
    };
  }
  if (a >= 224 && a <= 239) {
    return {
      isPrivateOrReserved: true,
      addressType: 'Multicast Reserved (RFC 5771)',
      classification: 'Multicast Range (224.0.0.0/4)',
      explanation: 'Reserved for multicast group communication.',
    };
  }
  if (a === 0 || (a === 255 && b === 255 && c === 255)) {
    return {
      isPrivateOrReserved: true,
      addressType: 'Special Reserved Address',
      classification: 'Non-Routable / Broadcast Address',
      explanation:
        'Special-purpose IPv4 address not assigned to public internet hosts.',
    };
  }

  return {
    isPrivateOrReserved: false,
    addressType: 'Public IPv4 Address',
    classification: 'Public Routable IPv4',
    explanation: '',
  };
}

export function getRiskTierFromScore(score: number): ThreatRiskTier {
  if (score <= 20) return 'LOW RISK';
  if (score <= 40) return 'GUARDED';
  if (score <= 60) return 'MODERATE RISK';
  if (score <= 80) return 'HIGH RISK';
  return 'CRITICAL RISK';
}

export function analyzeIpAgainstDemoDatabase(ip: string): IpReputationRecord {
  const lookupDate = new Date().toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // 1. Check predefined demonstration database first
  const seed = SAMPLE_IP_DATABASE.find((entry) => entry.ipAddress === ip);
  if (seed) {
    const threatIndicators: ThreatCategoryIndicator[] = ALL_THREAT_CATEGORIES.map(
      (category) => {
        const hit = seed.detectedCategories[category];
        if (hit) {
          return {
            category,
            status: 'DETECTED',
            sampleReports: hit.reports,
            threatLevel: hit.level,
            explanation: hit.detail,
            recommendation: hit.rec,
          };
        }
        return {
          category,
          status: 'NOT DETECTED',
          sampleReports: 0,
          threatLevel: 'NONE',
          explanation: `No ${category.toLowerCase()} indicators present in the demonstration record for this IP.`,
          recommendation: 'No action required for this category.',
        };
      }
    );

    return {
      id: `ip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ipAddress: ip,
      ipVersion: 'IPv4',
      addressType: 'Public Sample Record (Demo)',
      addressClassification:
        seed.reputationStatus === 'TRUSTED'
          ? 'Trusted Public Infrastructure (Demo)'
          : seed.reputationStatus === 'SUSPICIOUS'
            ? 'Suspicious Demonstration Record'
            : 'Malicious Demonstration Record',
      sampleCountryContext: seed.sampleCountryContext,
      networkCategory: seed.networkCategory,
      reputationStatus: seed.reputationStatus,
      threatScore: seed.threatScore,
      riskTier: getRiskTierFromScore(seed.threatScore),
      primaryThreatCategory: seed.primaryThreatCategory,
      totalSampleReports: seed.totalSampleReports,
      summaryExplanation: seed.summaryExplanation,
      threatIndicators,
      blacklistStatus: seed.blacklistStatus,
      recommendations: seed.recommendations,
      lookupDate,
      isPrivateOrReserved: false,
    };
  }

  // 2. Check Private & Reserved IPv4 ranges
  const rangeCheck = classifyPrivateOrReserved(ip);
  if (rangeCheck.isPrivateOrReserved) {
    return {
      id: `ip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ipAddress: ip,
      ipVersion: 'IPv4',
      addressType: rangeCheck.addressType,
      addressClassification: rangeCheck.classification,
      sampleCountryContext: 'Local / Reserved Scope (Not Public)',
      networkCategory: rangeCheck.addressType,
      reputationStatus: 'UNKNOWN',
      threatScore: 0,
      riskTier: 'LOW RISK',
      primaryThreatCategory: 'Private / Reserved Range',
      totalSampleReports: 0,
      summaryExplanation: `${rangeCheck.explanation} Public threat reputation scores do not apply to private or reserved addresses.`,
      threatIndicators: ALL_THREAT_CATEGORIES.map((category) => ({
        category,
        status: 'NOT DETECTED',
        sampleReports: 0,
        threatLevel: 'NONE',
        explanation:
          'Private or reserved IP addresses are not evaluated in public threat feeds.',
        recommendation:
          'Monitor internal LAN/host logs if unexpected local activity appears from this address.',
      })),
      blacklistStatus: {
        dnsbl: 'NOT LISTED',
        spamDb: 'NOT LISTED',
        malwareDb: 'NOT LISTED',
        threatIntel: 'NOT LISTED',
      },
      recommendations: [
        'This is a private or reserved IP address; public blacklist lookups are not applicable.',
        'Inspect local firewall or DHCP lease logs if investigating internal device traffic.',
      ],
      lookupDate,
      isPrivateOrReserved: true,
    };
  }

  // 3. Unlisted Public IPv4 -> UNKNOWN (Never falsely classify unknown IPs as malicious)
  return {
    id: `ip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ipAddress: ip,
    ipVersion: 'IPv4',
    addressType: 'Public IPv4 (Not in Sample DB)',
    addressClassification: 'Unlisted Public IPv4 (Unknown Reputation)',
    sampleCountryContext: 'Not Determined (No Live GeoIP Lookup)',
    networkCategory: 'Unclassified Public Address',
    reputationStatus: 'UNKNOWN',
    threatScore: 0,
    riskTier: 'LOW RISK',
    primaryThreatCategory: 'Unlisted / Unknown',
    totalSampleReports: 0,
    summaryExplanation:
      'This IPv4 address is not present in the CYBERSHIELD demonstration reputation database. Unknown addresses are never assumed or fabricated as malicious.',
    threatIndicators: ALL_THREAT_CATEGORIES.map((category) => ({
      category,
      status: 'UNKNOWN',
      sampleReports: 0,
      threatLevel: 'UNKNOWN',
      explanation:
        'No demonstration intelligence records exist for this IP address.',
      recommendation:
        'If seen in real logs, cross-check with verified external threat feeds or internal SIEM telemetry.',
    })),
    blacklistStatus: {
      dnsbl: 'UNKNOWN',
      spamDb: 'UNKNOWN',
      malwareDb: 'UNKNOWN',
      threatIntel: 'UNKNOWN',
    },
    recommendations: [
      'This IP was not found in the demonstration dataset.',
      'To test Trusted, Suspicious, or Malicious profiles, click "Load Sample IP".',
    ],
    lookupDate,
    isPrivateOrReserved: false,
  };
}
