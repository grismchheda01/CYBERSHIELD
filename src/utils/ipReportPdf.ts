import { jsPDF } from 'jspdf';
import type { IpReputationRecord } from '../data/ipReputationData';

export function downloadIpReputationPdf(record: IpReputationRecord): void {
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

  // CYBERSHIELD Banner
  doc.setFillColor(5, 11, 20);
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setTextColor(0, 200, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('CYBERSHIELD – IP REPUTATION CHECKER', margin, 36);

  doc.setTextColor(57, 255, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    'Secure Today  •  Safer Tomorrow  |  Threat Intelligence Demonstration',
    margin,
    53
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DEMONSTRATION IP REPUTATION REPORT', margin, 73);

  y = 114;

  // Overview
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('IP Address & Reputation Overview', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const overviewLines = [
    `IP Address: ${record.ipAddress} (${record.ipVersion})`,
    `Lookup Date: ${record.lookupDate}`,
    `Address Classification: ${record.addressClassification}`,
    `Network Category: ${record.networkCategory}`,
    `Reputation Status: ${record.reputationStatus}`,
    `Threat Score: ${record.threatScore}/100 (${record.riskTier})`,
    `Primary Threat Category: ${record.primaryThreatCategory}`,
  ];
  overviewLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 15;
  });

  y += 8;

  // Summary Explanation
  const expLines = doc.splitTextToSize(
    `Summary (Demonstration Data): ${record.summaryExplanation}`,
    maxWidth
  );
  doc.setTextColor(51, 65, 85);
  doc.text(expLines, margin, y);
  y += expLines.length * 13 + 12;

  // Blacklist Results
  ensureSpace(75);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Sample Blacklist Database Status', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const blLines = [
    `DNSBL Status: ${record.blacklistStatus.dnsbl} | Spam Database: ${record.blacklistStatus.spamDb}`,
    `Malware Database: ${record.blacklistStatus.malwareDb} | Threat Intelligence: ${record.blacklistStatus.threatIntel}`,
  ];
  blLines.forEach((l) => {
    doc.text(l, margin, y);
    y += 14;
  });

  y += 10;

  // Threat Categories
  ensureSpace(80);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Threat Intelligence Categories', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  record.threatIndicators.forEach((ind) => {
    ensureSpace(34);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(
      ind.status === 'DETECTED' ? 185 : 51,
      ind.status === 'DETECTED' ? 28 : 65,
      ind.status === 'DETECTED' ? 28 : 85
    );
    doc.text(
      `• ${ind.category}: ${ind.status} (Reports: ${ind.sampleReports} | Threat Level: ${ind.threatLevel})`,
      margin,
      y
    );
    y += 12;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const wrapped = doc.splitTextToSize(ind.explanation, maxWidth - 10);
    doc.text(wrapped, margin + 10, y);
    y += wrapped.length * 11 + 5;
  });

  y += 8;

  // Recommendations
  ensureSpace(60);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Security Recommendations', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  record.recommendations.forEach((rec, idx) => {
    ensureSpace(24);
    const lines = doc.splitTextToSize(`${idx + 1}. ${rec}`, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 12 + 4;
  });

  // Footer
  ensureSpace(34);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y + 6, pageWidth - margin, y + 6);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'CYBERSHIELD – IP REPUTATION CHECKER | DEMONSTRATION IP REPUTATION REPORT (Sample Data Only)',
    margin,
    y + 20
  );

  const safeIp = record.ipAddress.replace(/[^0-9.]/g, '_');
  doc.save(`cybershield-ip-reputation-${safeIp}.pdf`);
}
