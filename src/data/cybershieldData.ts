export type ToolCategory = 'Detect' | 'Analyze' | 'Protect';

export interface CyberTool {
  id: string;
  name: string;
  shortDesc: string;
  overview: string;
  category: ToolCategory;
  side: 'left' | 'right';
  iconName:
    | 'MailWarning'
    | 'Radar'
    | 'KeyRound'
    | 'FileText'
    | 'FileCheck2'
    | 'ShieldAlert'
    | 'ShieldCheck'
    | 'GlobeLock';
  highlights: string[];
  sampleInputLabel: string;
  sampleInputPlaceholder: string;
}

export type ResourceTabId =
  | 'articles'
  | 'tips'
  | 'learning'
  | 'awareness'
  | 'faqs';

export interface ResourceTab {
  id: ResourceTabId;
  label: string;
  description: string;
  items: {
    title: string;
    meta: string;
    summary: string;
  }[];
}

export interface HeroSlide {
  id: number;
  headingLine1: string;
  headingLine2Prefix: string;
  headingHighlight: string;
  subheading: string;
  description: string;
  keywords: [string, string, string];
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 0,
    headingLine1: 'Smarter Security.',
    headingLine2Prefix: '',
    headingHighlight: 'Stronger Digital Future.',
    subheading: 'Your Digital Safety, Our Priority.',
    description:
      'Discover intelligent cybersecurity tools designed to protect your digital world, identify threats, and strengthen your online security.',
    keywords: ['Detect', 'Analyze', 'Protect'],
  },
  {
    id: 1,
    headingLine1: 'Proactive Threat',
    headingLine2Prefix: 'Defense & ',
    headingHighlight: 'Rapid Analysis',
    subheading: 'Spot Suspicious Activity Before It Escalates',
    description:
      'Inspect deceptive phishing links, audit open network ports, and trace anomalous log patterns from one unified security workspace.',
    keywords: ['Scan', 'Inspect', 'Defend'],
  },
  {
    id: 2,
    headingLine1: 'Harden Every',
    headingLine2Prefix: 'Digital ',
    headingHighlight: 'Layer Today',
    subheading: 'Built for Modern Security Learners & Defenders',
    description:
      'Test password resilience, simulate firewall rules, and verify critical file integrity with clarity, speed, and precision.',
    keywords: ['Verify', 'Simulate', 'Secure'],
  },
];

export const CYBER_TOOLS: CyberTool[] = [
  {
    id: 'phishing-detection',
    name: 'Phishing Detection',
    shortDesc: 'Identify deceptive URLs, spoofed domains, and malicious email lures.',
    overview:
      'Evaluates suspicious links, sender headers, and domain lookalikes to flag social engineering attempts before users click.',
    category: 'Detect',
    side: 'left',
    iconName: 'MailWarning',
    highlights: [
      'Domain similarity & typosquatting check',
      'SSL certificate & redirect chain inspection',
      'Email header spoofing indicators',
    ],
    sampleInputLabel: 'Target URL or Sender Domain',
    sampleInputPlaceholder: 'https://secure-login-verify.example.com',
  },
  {
    id: 'port-scanner',
    name: 'Port Scanner',
    shortDesc: 'Map exposed TCP/UDP ports and active network services.',
    overview:
      'Discovers open ports, identifies running service banners, and highlights unnecessary network exposure across host targets.',
    category: 'Analyze',
    side: 'left',
    iconName: 'Radar',
    highlights: [
      'Common service & protocol fingerprinting',
      'Exposed port risk classification',
      'Clean latency & response summary',
    ],
    sampleInputLabel: 'Host or IP Range',
    sampleInputPlaceholder: '192.168.1.10',
  },
  {
    id: 'password-checker',
    name: 'Password Checker',
    shortDesc: 'Measure password entropy, complexity, and crack-time resilience.',
    overview:
      'Analyzes length, character diversity, and predictable patterns locally to help users adopt strong, breach-resistant credentials.',
    category: 'Protect',
    side: 'left',
    iconName: 'KeyRound',
    highlights: [
      'Real-time entropy & brute-force estimation',
      'Common pattern & dictionary detection',
      'Actionable passphrase recommendations',
    ],
    sampleInputLabel: 'Test Passphrase Pattern',
    sampleInputPlaceholder: 'Enter a sample passphrase to inspect',
  },
  {
    id: 'log-analyzer',
    name: 'Log Analyzer',
    shortDesc: 'Parse authentication and firewall logs to surface anomalies.',
    overview:
      'Transforms raw server, SSH, and HTTP access logs into structured timelines showing failed logins, spikes, and suspicious IPs.',
    category: 'Analyze',
    side: 'left',
    iconName: 'FileText',
    highlights: [
      'Brute-force & repeated failure clustering',
      'HTTP status & error spike visibility',
      'Chronological event timeline extraction',
    ],
    sampleInputLabel: 'Log Sample Format',
    sampleInputPlaceholder: 'auth.log / nginx access.log',
  },
  {
    id: 'file-integrity-monitor',
    name: 'File Integrity Monitor',
    shortDesc: 'Verify cryptographic hashes to detect unauthorized file tampering.',
    overview:
      'Computes and compares SHA-256 baselines for critical system and web files to immediately alert on unexpected modifications.',
    category: 'Protect',
    side: 'right',
    iconName: 'FileCheck2',
    highlights: [
      'SHA-256 baseline checksum verification',
      'Unauthorized modification & drift alerts',
      'Configuration file change tracking',
    ],
    sampleInputLabel: 'File Path or Checksum',
    sampleInputPlaceholder: '/etc/nginx/nginx.conf',
  },
  {
    id: 'firewall-lab',
    name: 'Firewall Lab',
    shortDesc: 'Simulate inbound and outbound packet rules in a safe sandbox.',
    overview:
      'Allows students and administrators to test allow/deny rule ordering, CIDR blocks, and port filtering logic without production risk.',
    category: 'Protect',
    side: 'right',
    iconName: 'ShieldAlert',
    highlights: [
      'Interactive rule priority simulation',
      'CIDR subnet & protocol packet testing',
      'Instant allow vs. drop trace feedback',
    ],
    sampleInputLabel: 'Simulated Rule',
    sampleInputPlaceholder: 'ALLOW TCP 443 FROM 10.0.0.0/24',
  },
  {
    id: 'vulnerability-assessment',
    name: 'Vulnerability Assessment',
    shortDesc: 'Review system configurations for known security weaknesses.',
    overview:
      'Combines misconfiguration checks, outdated software indicators, and severity prioritization to guide fast remediation.',
    category: 'Analyze',
    side: 'right',
    iconName: 'ShieldCheck',
    highlights: [
      'CVSS-aligned severity prioritization',
      'Security header & TLS posture checks',
      'Step-by-step remediation guidance',
    ],
    sampleInputLabel: 'Target Asset',
    sampleInputPlaceholder: 'app.cybershield-demo.local',
  },
  {
    id: 'ip-reputation-checker',
    name: 'IP Reputation Checker',
    shortDesc: 'Assess IP addresses for threat feeds, ASN risk, and abuse history.',
    overview:
      'Cross-references IPv4/IPv6 addresses against known botnet, proxy, and malicious relay indicators to support rapid triage.',
    category: 'Detect',
    side: 'right',
    iconName: 'GlobeLock',
    highlights: [
      'ASN, geolocation & ISP context',
      'Abuse & blocklist reputation scoring',
      'Suspicious proxy / Tor exit indicators',
    ],
    sampleInputLabel: 'IPv4 or IPv6 Address',
    sampleInputPlaceholder: '203.0.113.42',
  },
];

export const RESOURCE_TABS: ResourceTab[] = [
  {
    id: 'articles',
    label: 'Cybersecurity Articles',
    description:
      'Focused briefings covering modern attack vectors, network defense fundamentals, and secure architecture.',
    items: [
      {
        title: 'Anatomy of a Modern Phishing Campaign',
        meta: 'Threat Intelligence · 6 min read',
        summary:
          'How attackers combine lookalike domains, adversary-in-the-middle proxies, and urgent pretexting—and how to spot them early.',
      },
      {
        title: 'Understanding Port Exposure & Attack Surfaces',
        meta: 'Network Security · 5 min read',
        summary:
          'Why minimizing open services and enforcing strict egress rules drastically reduces lateral movement.',
      },
      {
        title: 'Zero Trust Principles for Small Teams',
        meta: 'Architecture · 7 min read',
        summary:
          'Practical steps to verify every identity, segment internal tools, and monitor file integrity continuously.',
      },
    ],
  },
  {
    id: 'tips',
    label: 'Security Tips',
    description:
      'Actionable daily habits that strengthen personal accounts, endpoints, and developer environments.',
    items: [
      {
        title: 'Adopt Hardware Keys or App-Based MFA',
        meta: 'Identity · High Impact',
        summary:
          'Replace SMS one-time codes with phishing-resistant FIDO2 passkeys or authenticator apps on every critical account.',
      },
      {
        title: 'Use Unique 16+ Character Passphrases',
        meta: 'Credentials · Essential',
        summary:
          'Combine four unrelated words with a password manager so credential-stuffing breaches never cascade across services.',
      },
      {
        title: 'Verify Checksums Before Running Scripts',
        meta: 'Integrity · Developer Tip',
        summary:
          'Always compare SHA-256 hashes on downloaded binaries and configuration packages before deployment.',
      },
    ],
  },
  {
    id: 'learning',
    label: 'Learning Resources',
    description:
      'Structured study tracks designed for cybersecurity students, analysts, and curious builders.',
    items: [
      {
        title: 'TCP/IP & Packet Filtering Foundations',
        meta: 'Module 01 · Beginner',
        summary:
          'Master OSI layers, stateful firewall inspection, and how port states (open, closed, filtered) behave in practice.',
      },
      {
        title: 'Reading Linux Auth & Web Server Logs',
        meta: 'Module 02 · Intermediate',
        summary:
          'Learn how to spot brute-force bursts, directory enumeration, and anomalous user-agent strings in raw logs.',
      },
      {
        title: 'Vulnerability Triage & Remediation Workflow',
        meta: 'Module 03 · Intermediate',
        summary:
          'Prioritize findings using exploitability, asset criticality, and compensating controls rather than raw severity alone.',
      },
    ],
  },
  {
    id: 'awareness',
    label: 'Cybersecurity Awareness',
    description:
      'Clear guidance to help campuses, teams, and individuals recognize social engineering and digital fraud.',
    items: [
      {
        title: 'Spotting Urgent Invoice & MFA Fatigue Scams',
        meta: 'Social Engineering · Awareness',
        summary:
          'Attackers rely on artificial urgency and repeated login prompts; pause, verify out-of-band, and never approve unexpected prompts.',
      },
      {
        title: 'Public Wi-Fi & Browser Hygiene Checklist',
        meta: 'Endpoint Safety · Awareness',
        summary:
          'Enforce HTTPS-only browsing, disable automatic network joining, and keep browser extensions audited.',
      },
      {
        title: 'Incident Reporting Within the First 15 Minutes',
        meta: 'Response · Awareness',
        summary:
          'Fast reporting limits blast radius—preserve suspicious emails, note timestamps, and rotate compromised sessions immediately.',
      },
    ],
  },
  {
    id: 'faqs',
    label: 'FAQs',
    description:
      'Answers to common questions about the CyberShield platform, its eight core modules, and project scope.',
    items: [
      {
        title: 'What is CYBERSHIELD?',
        meta: 'Platform Overview',
        summary:
          'CYBERSHIELD is an all-in-one cybersecurity platform concept bringing threat detection, vulnerability analysis, and defensive labs into a unified interface.',
      },
      {
        title: 'Which tools are included in the platform?',
        meta: '8 Core Modules',
        summary:
          'The suite features Phishing Detection, Port Scanner, Password Checker, Log Analyzer, File Integrity Monitor, Firewall Lab, Vulnerability Assessment, and IP Reputation Checker.',
      },
      {
        title: 'Is CYBERSHIELD suitable for students and learners?',
        meta: 'Education & Practice',
        summary:
          'Yes—each module pairs defensive capabilities with clear explanations and learning resources so beginners and practitioners can build strong security habits.',
      },
    ],
  },
];
