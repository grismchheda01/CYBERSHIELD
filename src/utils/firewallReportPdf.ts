import { jsPDF } from 'jspdf';
import type {
  FirewallRule,
  FirewallSecurityAlert,
  SimulatedTrafficEvent,
} from './firewallEngine';

export interface FirewallPdfInput {
  firewallEnabled: boolean;
  stats: {
    totalRequests: number;
    allowedCount: number;
    blockedCount: number;
    suspiciousCount: number;
  };
  rules: FirewallRule[];
  trafficLogs: SimulatedTrafficEvent[];
  alerts: FirewallSecurityAlert[];
}

export function downloadFirewallReportPdf(data: FirewallPdfInput): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  // Header Banner
  doc.setFillColor(5, 11, 20);
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setTextColor(0, 200, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('CYBERSHIELD – FIREWALL LAB', margin, 36);

  doc.setTextColor(57, 255, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    'Secure Today  •  Safer Tomorrow  |  Interactive Network Firewall Simulator',
    margin,
    53
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DEMONSTRATION FIREWALL ANALYSIS REPORT', margin, 73);

  y = 114;

  // Status & Summary Stats
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Simulation Summary', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryLines = [
    `Firewall Status: ${data.firewallEnabled ? 'ACTIVE (Rule Enforcement Enabled)' : 'INACTIVE (Traffic Not Filtered)'}`,
    `Generated At: ${new Date().toLocaleString('en-US')}`,
    `Total Traffic Requests: ${data.stats.totalRequests}`,
    `Allowed Connections: ${data.stats.allowedCount}`,
    `Blocked Connections: ${data.stats.blockedCount}`,
    `Suspicious Activities Flagged: ${data.stats.suspiciousCount}`,
  ];
  summaryLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 15;
  });

  y += 10;

  // Active Firewall Rules
  ensureSpace(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Configured Firewall Rules (${data.rules.length})`, margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  data.rules.forEach((rule) => {
    ensureSpace(22);
    const line = `[${rule.enabled ? 'ENABLED' : 'DISABLED'}] ${rule.id} | ${rule.name} | Src: ${rule.sourceIp} -> Dst: ${rule.destinationIp} | ${rule.protocol}:${rule.port} (${rule.direction}) | ${rule.action} | Priority: ${rule.priority}`;
    const wrapped = doc.splitTextToSize(line, maxWidth);
    doc.setTextColor(rule.action === 'BLOCK' ? 185 : 21, rule.action === 'BLOCK' ? 28 : 128, rule.action === 'BLOCK' ? 28 : 61);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 12 + 3;
  });

  y += 10;

  // Recent Traffic Logs
  ensureSpace(60);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Recent Simulated Traffic Logs', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const recentTraffic = data.trafficLogs.slice(0, 12);
  if (recentTraffic.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text('No simulated traffic events recorded in this session yet.', margin, y);
    y += 16;
  } else {
    recentTraffic.forEach((ev) => {
      ensureSpace(24);
      doc.setTextColor(51, 65, 85);
      const line = `${ev.timestamp} | ${ev.sourceIp} -> ${ev.destinationIp}:${ev.port} (${ev.protocol}, ${ev.direction}) | ${ev.action} | Rule: ${ev.matchedRuleName}`;
      const wrapped = doc.splitTextToSize(line, maxWidth);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 11 + 3;
    });
  }

  y += 10;

  // Security Alerts
  ensureSpace(60);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Security Alerts (${data.alerts.length})`, margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  if (data.alerts.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text('No security alerts generated in this session.', margin, y);
    y += 16;
  } else {
    data.alerts.slice(0, 10).forEach((al, idx) => {
      ensureSpace(40);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(185, 28, 28);
      doc.text(
        `${idx + 1}. ${al.alertName} [Severity: ${al.severity}] - Src: ${al.sourceIp}:${al.destinationPort}`,
        margin,
        y
      );
      y += 12;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const desc = doc.splitTextToSize(`${al.description} Recommendation: ${al.recommendation}`, maxWidth);
      doc.text(desc, margin, y);
      y += desc.length * 11 + 5;
    });
  }

  // Recommendations
  ensureSpace(70);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Firewall Security Recommendations', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const recs = [
    'Keep firewall protection ACTIVE and maintain a strict default-deny policy for unmatched ports.',
    'Keep legacy insecure protocols such as Telnet (TCP 23) blocked in favor of encrypted SSH.',
    'Review repeated blocked attempts from flagged source IPs and verify rule priority order regularly.',
  ];
  recs.forEach((rec, i) => {
    ensureSpace(22);
    const wrapped = doc.splitTextToSize(`${i + 1}. ${rec}`, maxWidth);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 12 + 4;
  });

  // Footer
  ensureSpace(34);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y + 6, pageWidth - margin, y + 6);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'CYBERSHIELD – FIREWALL LAB | DEMONSTRATION FIREWALL ANALYSIS REPORT (Frontend Simulator)',
    margin,
    y + 20
  );

  doc.save('cybershield-firewall-lab-report.pdf');
}
