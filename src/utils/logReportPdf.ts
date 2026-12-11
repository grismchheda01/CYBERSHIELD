import { jsPDF } from 'jspdf';
import type { LogAnalysisReport } from './logAnalysisEngine';

export function downloadLogSecurityPdf(report: LogAnalysisReport): void {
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

  // CYBERSHIELD Branding Header
  doc.setFillColor(5, 11, 20);
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setTextColor(0, 200, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('CYBERSHIELD – LOG ANALYZER', margin, 36);

  doc.setTextColor(57, 255, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Secure Today  •  Safer Tomorrow  |  SOC Log Monitoring & Threat Detection', margin, 53);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DEMONSTRATION SECURITY ANALYSIS REPORT', margin, 73);

  y = 114;

  // Report Metadata
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Analysis Summary', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const metaLines = [
    `Source File: ${report.fileName} (${report.isSampleData ? 'Sample Dataset' : 'Uploaded File'})`,
    `Analysis Date: ${report.analysisDate}`,
    `Total Log Entries: ${report.stats.totalEntries}`,
    `Overall Security Status: ${report.overallStatus}`,
    `Threats Detected: ${report.stats.threatsDetected}`,
  ];
  metaLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 15;
  });

  y += 8;

  // Log Level Statistics Strip
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, maxWidth, 46, 6, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  const colW = maxWidth / 4;
  report.levelDistribution.forEach((lvl, idx) => {
    if (lvl.name === 'CRITICAL') doc.setTextColor(220, 38, 38);
    else if (lvl.name === 'ERROR') doc.setTextColor(234, 88, 12);
    else if (lvl.name === 'WARNING') doc.setTextColor(217, 119, 6);
    else doc.setTextColor(22, 163, 74);

    doc.text(`${lvl.name}: ${lvl.value}`, margin + 12 + colW * idx, y + 27);
  });

  y += 68;

  // Suspicious IP Addresses
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Flagged Source IP Addresses', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const ipText =
    report.suspiciousIps.length > 0
      ? report.suspiciousIps.join(', ')
      : 'None flagged in this log set.';
  const ipLines = doc.splitTextToSize(ipText, maxWidth);
  doc.text(ipLines, margin, y);
  y += ipLines.length * 13 + 14;

  // Detected Threats
  ensureSpace(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Detected Threats & Simulated Findings', margin, y);
  y += 18;

  if (report.threats.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('No major security threats were triggered by the detection rules.', margin, y);
    y += 18;
  } else {
    report.threats.forEach((threat, idx) => {
      ensureSpace(88);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      if (threat.severity === 'CRITICAL') doc.setTextColor(220, 38, 38);
      else if (threat.severity === 'HIGH') doc.setTextColor(234, 88, 12);
      else doc.setTextColor(217, 119, 6);

      doc.text(
        `${idx + 1}. ${threat.name} [Severity: ${threat.severity}]`,
        margin,
        y
      );
      y += 14;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      doc.text(
        `Category: ${threat.category} | Source IP: ${threat.sourceIp} | Related Events: ${threat.relatedEventCount}`,
        margin,
        y
      );
      y += 13;

      const expLines = doc.splitTextToSize(`Analysis: ${threat.explanation}`, maxWidth);
      doc.text(expLines, margin, y);
      y += expLines.length * 12 + 3;

      const recLines = doc.splitTextToSize(`Recommendation: ${threat.recommendation}`, maxWidth);
      doc.text(recLines, margin, y);
      y += recLines.length * 12 + 12;
    });
  }

  // Security Recommendations
  ensureSpace(60);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Security Recommendations', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  report.recommendations.forEach((rec, idx) => {
    ensureSpace(26);
    const lines = doc.splitTextToSize(`${idx + 1}. ${rec}`, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 12 + 5;
  });

  // Footer
  ensureSpace(34);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y + 4, pageWidth - margin, y + 4);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'CYBERSHIELD – LOG ANALYZER | DEMONSTRATION SECURITY ANALYSIS REPORT (Browser-Local Rule Analysis)',
    margin,
    y + 18
  );

  const safeName = report.fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  doc.save(`cybershield-log-report-${safeName}.pdf`);
}
