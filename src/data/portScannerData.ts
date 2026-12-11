export type PortStatus = 'OPEN' | 'CLOSED' | 'FILTERED';
export type PortRiskLevel = 'Low' | 'Medium' | 'High';
export type ScanType = 'Quick Scan' | 'Common Ports Scan' | 'Full Demo Scan';
export type TargetScope = 'localhost' | 'private' | 'demo';

export interface PortCatalogEntry {
  port: number;
  service: string;
  protocol: 'TCP' | 'UDP' | 'TCP / UDP';
  openRisk: PortRiskLevel;
  summary: string;
  openExplanation: string;
  recommendation: string;
  configNote: string;
}

export interface ScannedPortResult extends PortCatalogEntry {
  status: PortStatus;
  effectiveRisk: PortRiskLevel;
}

export interface ScanRecord {
  id: string;
  targetIp: string;
  domainName: string;
  scope: TargetScope;
  scanType: ScanType;
  scanDate: string;
  overallRisk: PortRiskLevel;
  totalChecked: number;
  openCount: number;
  closedCount: number;
  filteredCount: number;
  ports: ScannedPortResult[];
}

export const PORT_SCAN_STAGES = [
  'Initializing Port Scanner.',
  'Validating Target.',
  'Loading Port Database.',
  'Checking Common Ports.',
  'Identifying Running Services.',
  'Evaluating Security Risks.',
  'Generating Scan Report.',
] as const;

export const SAMPLE_TARGET_PRESETS: {
  label: string;
  targetIp: string;
  domainName: string;
  scope: TargetScope;
  scanType: ScanType;
}[] = [
  {
    label: 'Campus Lab Server (Private)',
    targetIp: '192.168.1.10',
    domainName: 'lab-server.northbridge.local',
    scope: 'private',
    scanType: 'Full Demo Scan',
  },
  {
    label: 'Developer Workstation (Localhost)',
    targetIp: '127.0.0.1',
    domainName: 'localhost.dev.internal',
    scope: 'localhost',
    scanType: 'Common Ports Scan',
  },
  {
    label: 'Hardened Web Gateway (Demo Target)',
    targetIp: '198.51.100.42',
    domainName: 'gateway-demo.cybershield.edu',
    scope: 'demo',
    scanType: 'Full Demo Scan',
  },
];

export const PORT_CATALOG: PortCatalogEntry[] = [
  {
    port: 20,
    service: 'FTP Data',
    protocol: 'TCP',
    openRisk: 'High',
    summary: 'Transfers file payloads during active FTP sessions.',
    openExplanation:
      'Active FTP data channels typically operate without transport encryption, exposing transferred files to interception on untrusted networks.',
    recommendation:
      'Replace legacy FTP workflows with SFTP (over SSH) or FTPS, and close port 20 when not actively required.',
    configNote:
      'Risk depends on whether traffic is isolated to a private management VLAN or exposed externally.',
  },
  {
    port: 21,
    service: 'FTP',
    protocol: 'TCP',
    openRisk: 'High',
    summary: 'File Transfer Protocol control channel.',
    openExplanation:
      'FTP may transmit credentials and data without encryption when configured insecurely, making logins susceptible to credential sniffing.',
    recommendation:
      'Use secure file transfer protocols (SFTP or FTPS) and restrict unnecessary FTP access via firewall rules.',
    configNote:
      'An open FTP port with anonymous login disabled and explicit TLS is less exposed than plaintext FTP, though SFTP remains preferred.',
  },
  {
    port: 22,
    service: 'SSH',
    protocol: 'TCP',
    openRisk: 'Medium',
    summary: 'Secure Shell encrypted remote administration.',
    openExplanation:
      'SSH provides encrypted remote access, but publicly reachable SSH endpoints frequently attract automated brute-force login attempts.',
    recommendation:
      'Use strong key-based authentication, disable root password logins, and restrict access to trusted IP ranges.',
    configNote:
      'When properly hardened with SSH keys and rate limiting, port 22 is a standard, low-concern administrative service.',
  },
  {
    port: 23,
    service: 'Telnet',
    protocol: 'TCP',
    openRisk: 'High',
    summary: 'Legacy unencrypted remote terminal protocol.',
    openExplanation:
      'Telnet sends all session commands and authentication credentials in cleartext, allowing anyone on the network path to capture logins.',
    recommendation:
      'Prefer SSH instead of Telnet and disable the Telnet daemon immediately.',
    configNote:
      'Because Telnet lacks built-in encryption, leaving it open carries high exposure in almost every deployment.',
  },
  {
    port: 25,
    service: 'SMTP',
    protocol: 'TCP',
    openRisk: 'Medium',
    summary: 'Simple Mail Transfer Protocol for email routing.',
    openExplanation:
      'Exposed SMTP servers without strict relay restrictions or TLS enforcement can be abused for spam relaying or spoofing.',
    recommendation:
      'Enforce STARTTLS, disable open relaying, and configure SPF, DKIM, and DMARC records.',
    configNote:
      'Public mail gateways intentionally expose port 25; risk depends heavily on relay authentication and TLS policies.',
  },
  {
    port: 53,
    service: 'DNS',
    protocol: 'TCP / UDP',
    openRisk: 'Low',
    summary: 'Domain Name System host resolution service.',
    openExplanation:
      'DNS resolves domain names to IP addresses. If open recursion is enabled externally, it can be misused in DNS amplification attacks.',
    recommendation:
      'Disable open recursive queries on public interfaces and keep DNS software patched with DNSSEC validation.',
    configNote:
      'Internal or authoritative-only DNS servers have low risk when recursion is restricted to local clients.',
  },
  {
    port: 80,
    service: 'HTTP',
    protocol: 'TCP',
    openRisk: 'Medium',
    summary: 'Unencrypted Hypertext Transfer Protocol web service.',
    openExplanation:
      'HTTP transmits web requests and session cookies in plaintext unless it serves strictly as an automatic redirect to HTTPS.',
    recommendation:
      'Redirect all HTTP traffic to HTTPS (port 443) and enable HTTP Strict Transport Security (HSTS).',
    configNote:
      'Port 80 is commonly open solely to redirect users to port 443; risk rises only if sensitive forms or sessions run over plaintext HTTP.',
  },
  {
    port: 110,
    service: 'POP3',
    protocol: 'TCP',
    openRisk: 'High',
    summary: 'Post Office Protocol v3 mail retrieval.',
    openExplanation:
      'Standard POP3 transmits mailbox credentials and downloaded messages without encryption unless upgraded via TLS.',
    recommendation:
      'Migrate to encrypted POP3S (port 995) or IMAPS (port 993) and disable unencrypted POP3.',
    configNote:
      'Risk is elevated whenever legacy mail clients connect without mandatory TLS negotiation.',
  },
  {
    port: 143,
    service: 'IMAP',
    protocol: 'TCP',
    openRisk: 'Medium',
    summary: 'Internet Message Access Protocol for mailbox sync.',
    openExplanation:
      'IMAP without enforced STARTTLS can expose mailbox credentials and message headers over shared networks.',
    recommendation:
      'Require TLS encryption or switch exclusively to IMAPS on port 993.',
    configNote:
      'Internal mail relays enforcing STARTTLS present lower risk than unencrypted internet-facing IMAP.',
  },
  {
    port: 443,
    service: 'HTTPS',
    protocol: 'TCP',
    openRisk: 'Low',
    summary: 'Encrypted TLS web application transport.',
    openExplanation:
      'HTTPS encrypts client-server web traffic using TLS. Opening port 443 is expected and normal for modern web services.',
    recommendation:
      'Maintain valid TLS certificates, prefer TLS 1.2/1.3, and keep web application frameworks updated.',
    configNote:
      'Low risk by default; actual security depends on valid TLS configuration and the underlying web application.',
  },
  {
    port: 445,
    service: 'SMB',
    protocol: 'TCP',
    openRisk: 'High',
    summary: 'Server Message Block file and printer sharing.',
    openExplanation:
      'Externally exposed SMB ports are high-value targets for lateral movement, credential relay, and worm propagation.',
    recommendation:
      'Block port 445 at perimeter firewalls, enforce SMBv3 encryption, and restrict file sharing to trusted internal subnets.',
    configNote:
      'Normal inside isolated office LANs, but critical risk if exposed to untrusted or public networks.',
  },
  {
    port: 3306,
    service: 'MySQL',
    protocol: 'TCP',
    openRisk: 'High',
    summary: 'MySQL / MariaDB relational database listener.',
    openExplanation:
      'Direct network exposure of a database engine increases susceptibility to brute-force attacks and privilege escalation.',
    recommendation:
      'Restrict database access to trusted application hosts or localhost, and require TLS for remote administration.',
    configNote:
      'High risk if unnecessarily exposed externally; low risk when bound strictly to 127.0.0.1 or a private backend subnet.',
  },
  {
    port: 3389,
    service: 'RDP',
    protocol: 'TCP / UDP',
    openRisk: 'High',
    summary: 'Microsoft Remote Desktop Protocol graphical access.',
    openExplanation:
      'Internet-exposed RDP endpoints are frequently targeted by credential stuffing and remote desktop exploits.',
    recommendation:
      'Place RDP behind a VPN or zero-trust gateway, enforce Network Level Authentication (NLA), and require MFA.',
    configNote:
      'Risk drops substantially when access is gated behind a private VPN tunnel with multi-factor authentication.',
  },
  {
    port: 5432,
    service: 'PostgreSQL',
    protocol: 'TCP',
    openRisk: 'High',
    summary: 'PostgreSQL relational database service.',
    openExplanation:
      'Exposing database ports outside the application tier expands the attack surface for credential guessing and data exfiltration.',
    recommendation:
      'Limit listening interfaces in postgresql.conf, enforce strict pg_hba.conf rules, and require SSL connections.',
    configNote:
      'Intended for internal service-to-service communication rather than direct untrusted network access.',
  },
  {
    port: 8080,
    service: 'HTTP Proxy',
    protocol: 'TCP',
    openRisk: 'Medium',
    summary: 'Alternative HTTP / proxy / development app port.',
    openExplanation:
      'Port 8080 often hosts staging web servers, admin dashboards, or proxy interfaces that may lack production TLS or authentication.',
    recommendation:
      'Restrict development or proxy interfaces to internal networks, enforce authentication, and serve production traffic via HTTPS.',
    configNote:
      'Risk depends on whether port 8080 exposes an unauthenticated admin console or an authenticated internal proxy.',
  },
];

const QUICK_PORTS = [21, 22, 80, 443, 3306, 8080];
const COMMON_PORTS = [21, 22, 23, 25, 53, 80, 443, 445, 3306, 3389];

export function validateSimulationTarget(
  rawIp: string,
  scope: TargetScope
): { valid: boolean; error?: string; normalizedIp: string } {
  const ip = rawIp.trim();
  if (!ip) {
    return { valid: false, error: 'Please enter a target IP address or click "LOAD SAMPLE TARGET".', normalizedIp: '' };
  }

  // Allow 'localhost' literal when scope is localhost
  if (ip.toLowerCase() === 'localhost') {
    if (scope !== 'localhost') {
      return {
        valid: false,
        error: 'Select the "Localhost (127.0.0.1)" scope to scan localhost.',
        normalizedIp: ip,
      };
    }
    return { valid: true, normalizedIp: '127.0.0.1' };
  }

  const ipv4Match = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4Match) {
    return {
      valid: false,
      error: 'Enter a valid IPv4 address (e.g., 127.0.0.1, 192.168.1.10, or 198.51.100.42).',
      normalizedIp: ip,
    };
  }

  const octets = ipv4Match.slice(1).map(Number);
  if (octets.some((o) => o < 0 || o > 255)) {
    return {
      valid: false,
      error: 'Each IPv4 octet must be between 0 and 255.',
      normalizedIp: ip,
    };
  }

  const [a, b] = octets;
  const isLocalhost = a === 127;
  const isPrivate =
    (a === 192 && b === 168) ||
    a === 10 ||
    (a === 172 && b >= 16 && b <= 31);
  const isDocDemo =
    (a === 198 && b === 51 && octets[2] === 100) ||
    (a === 203 && b === 0 && octets[2] === 113) ||
    (a === 192 && b === 0 && octets[2] === 2);

  if (!isLocalhost && !isPrivate && !isDocDemo) {
    return {
      valid: false,
      error:
        'Simulation Restricted: Only localhost (127.0.0.1), private network (192.168.x.x / 10.x.x.x), or reserved demo targets (198.51.100.x) are allowed.',
      normalizedIp: ip,
    };
  }

  if (scope === 'localhost' && !isLocalhost) {
    return {
      valid: false,
      error: 'Localhost scope requires a 127.0.0.x address (e.g., 127.0.0.1).',
      normalizedIp: ip,
    };
  }

  if (scope === 'private' && !isPrivate) {
    return {
      valid: false,
      error: 'Private Network scope requires a private IP (e.g., 192.168.1.10 or 10.0.0.5).',
      normalizedIp: ip,
    };
  }

  return { valid: true, normalizedIp: ip };
}

export function getPortsForScanType(scanType: ScanType): PortCatalogEntry[] {
  if (scanType === 'Quick Scan') {
    return PORT_CATALOG.filter((p) => QUICK_PORTS.includes(p.port));
  }
  if (scanType === 'Common Ports Scan') {
    return PORT_CATALOG.filter((p) => COMMON_PORTS.includes(p.port));
  }
  return PORT_CATALOG;
}

export function generateSimulatedScan(params: {
  targetIp: string;
  domainName: string;
  scope: TargetScope;
  scanType: ScanType;
}): ScanRecord {
  const { targetIp, domainName, scope, scanType } = params;
  const portsToScan = getPortsForScanType(scanType);

  // Deterministic seed from IP so each target yields consistent, realistic results
  const seed = targetIp
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const results: ScannedPortResult[] = portsToScan.map((entry) => {
    let status: PortStatus = 'CLOSED';

    if (scope === 'localhost') {
      // Localhost dev profile: SSH, HTTP, HTTPS, MySQL/Postgres or 8080 open; Telnet/FTP closed
      if ([22, 80, 443, 3306, 8080].includes(entry.port)) status = 'OPEN';
      else if ([5432, 3389].includes(entry.port)) status = 'FILTERED';
      else status = 'CLOSED';
    } else if (scope === 'demo') {
      // Hardened demo gateway: 80, 443, 53 open; 22, 25, 8080 filtered; legacy risky ports closed
      if ([53, 80, 443].includes(entry.port)) status = 'OPEN';
      else if ([22, 25, 3306, 5432, 8080].includes(entry.port)) status = 'FILTERED';
      else status = 'CLOSED';
    } else {
      // Private network profiles vary deterministically based on last octet
      const variant = seed % 3;
      if (variant === 0) {
        // Legacy campus lab server (realistic demo showing open FTP, SSH, HTTP, HTTPS, MySQL)
        if ([21, 22, 80, 443, 3306, 8080].includes(entry.port)) status = 'OPEN';
        else if ([25, 445, 3389, 5432].includes(entry.port)) status = 'FILTERED';
        else status = 'CLOSED';
      } else if (variant === 1) {
        // Mixed file/remote node
        if ([22, 23, 80, 443, 445].includes(entry.port)) status = 'OPEN';
        else if ([21, 143, 3389, 8080].includes(entry.port)) status = 'FILTERED';
        else status = 'CLOSED';
      } else {
        // Database & mail server profile
        if ([22, 25, 80, 443, 5432].includes(entry.port)) status = 'OPEN';
        else if ([110, 143, 3306, 8080].includes(entry.port)) status = 'FILTERED';
        else status = 'CLOSED';
      }
    }

    const effectiveRisk: PortRiskLevel =
      status === 'OPEN'
        ? entry.openRisk
        : status === 'FILTERED'
          ? entry.openRisk === 'High'
            ? 'Medium'
            : 'Low'
          : 'Low';

    return {
      ...entry,
      status,
      effectiveRisk,
    };
  });

  const openPorts = results.filter((p) => p.status === 'OPEN');
  const closedPorts = results.filter((p) => p.status === 'CLOSED');
  const filteredPorts = results.filter((p) => p.status === 'FILTERED');

  let overallRisk: PortRiskLevel = 'Low';
  if (openPorts.some((p) => p.effectiveRisk === 'High')) {
    overallRisk = 'High';
  } else if (openPorts.some((p) => p.effectiveRisk === 'Medium')) {
    overallRisk = 'Medium';
  }

  const now = new Date();
  const formattedDate = now.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    id: `scan-${Date.now()}`,
    targetIp,
    domainName: domainName.trim() || 'Simulated Host',
    scope,
    scanType,
    scanDate: formattedDate,
    overallRisk,
    totalChecked: results.length,
    openCount: openPorts.length,
    closedCount: closedPorts.length,
    filteredCount: filteredPorts.length,
    ports: results,
  };
}
