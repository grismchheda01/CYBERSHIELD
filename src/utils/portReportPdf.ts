import { jsPDF } from 'jspdf';
import type { ScanRecord } from '../data/portScannerData';

export function downloadPortScanPdf(scan: ScanRecord): void {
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

  // Top Branding Header Banner
  doc.setFillColor(5, 11, 20);
  doc.rect(0, 0, pageWidth, 86, 'F');

  doc.setTextColor(0, 200, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CYBERSHIELD', margin, 36);

  doc.setTextColor(57, 255, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Secure Today  •  Safer Tomorrow  |  Network Port Scanner Module', margin, 52);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DEMONSTRATION REPORT – SIMULATED SCAN RESULTS', margin, 72);

  y = 112;

  // Target Information Section
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Target & Scan Information', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const metaRows = [
    `Target Host / Name: ${scan.domainName}`,
    `Target IP Address: ${scan.targetIp}`,
    `Scan Scope: ${scan.scope.toUpperCase()}`,
    `Scan Type: ${scan.scanType}`,
    `Scan Date: ${scan.scanDate}`,
    `Overall Risk Level: ${scan.overallRisk.toUpperCase()}`,
  ];

  metaRows.forEach((line) => {
    doc.text(line, margin, y);
    y += 15;
  });

  y += 8;

  // Scan Summary Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, maxWidth, 48, 6, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);

  const colW = maxWidth / 4;
  doc.text(`Total Checked: ${scan.totalChecked}`, margin + 12, y + 29);
  doc.setTextColor(22, 163, 74);
  doc.text(`Open Ports: ${scan.openCount}`, margin + colW + 12, y + 29);
  doc.setTextColor(100, 116, 139);
  doc.text(`Closed Ports: ${scan.closedCount}`, margin + colW * 2 + 12, y + 29);
  doc.setTextColor(217, 119, 6);
  doc.text(`Filtered Ports: ${scan.filteredCount}`, margin + colW * 3 + 12, y + 29);

  y += 72;

  // Port Details Table
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Port Scan Results', margin, y);
  y += 16;

  // Table header
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, maxWidth, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.5);
  doc.text('Port', margin + 10, y + 15);
  doc.text('Service', margin + 75, y + 15);
  doc.text('Protocol', margin + 195, y + 15);
  doc.text('Status', margin + 290, y + 15);
  doc.text('Risk Level', margin + 395, y + 15);
  y += 24;

  doc.setFont('helvetica', 'normal');
  scan.ports.forEach((port, idx) => {
    ensureSpace(22);
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y - 2, maxWidth, 20, 'F');
    }
    doc.setTextColor(15, 23, 42);
    doc.text(String(port.port), margin + 10, y + 12);
    doc.text(port.service, margin + 75, y + 12);
    doc.text(port.protocol, margin + 195, y + 12);

    if (port.status === 'OPEN') doc.setTextColor(22, 163, 74);
    else if (port.status === 'FILTERED') doc.setTextColor(217, 119, 6);
    else doc.setTextColor(100, 116, 139);
    doc.text(port.status, margin + 290, y + 12);

    if (port.effectiveRisk === 'High') doc.setTextColor(220, 38, 38);
    else if (port.effectiveRisk === 'Medium') doc.setTextColor(217, 119, 6);
    else doc.setTextColor(22, 163, 74);
    doc.text(port.effectiveRisk, margin + 395, y + 12);

    y += 20;
  });

  y += 18;

  // Open Ports Risk Analysis & Recommendations
  const openPorts = scan.ports.filter((p) => p.status === 'OPEN');
  ensureSpace(60);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Open Ports Risk Analysis & Security Recommendations', margin, y);
  y += 18;

  if (openPorts.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('No open ports were detected in this simulated scan.', margin, y);
    y += 18;
  } else {
    openPorts.forEach((port) => {
      ensureSpace(78);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(
        `Port ${port.port} (${port.service} / ${port.protocol}) — Status: ${port.status} — Risk: ${port.effectiveRisk}`,
        margin,
        y
      );
      y += 14;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const expLines = doc.splitTextToSize(`Explanation: ${port.openExplanation}`, maxWidth);
      doc.text(expLines, margin, y);
      y += expLines.length * 12 + 4;

      const recLines = doc.splitTextToSize(`Recommendation: ${port.recommendation}`, maxWidth);
      doc.text(recLines, margin, y);
      y += recLines.length * 12 + 12;
    });
  }

  // Disclaimer Footer
  ensureSpace(36);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 14;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'DEMONSTRATION REPORT – SIMULATED SCAN RESULTS. Generated locally by CYBERSHIELD Port Scanning Simulator for academic demonstration.',
    margin,
    y
  );

  const safeIp = scan.targetIp.replace(/[^a-zA-Z0-9.-]/g, '_');
  doc.save(`cybershield-port-scan-${safeIp}.pdf`);
}
