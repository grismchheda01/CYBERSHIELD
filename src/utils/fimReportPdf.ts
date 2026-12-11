import { jsPDF } from 'jspdf';
import type { FimReportPayload } from './fileIntegrityCrypto';

export function downloadFimIntegrityPdf(report: FimReportPayload): void {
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

  // CYBERSHIELD Branding Banner
  doc.setFillColor(5, 11, 20);
  doc.rect(0, 0, pageWidth, 90, 'F');

  doc.setTextColor(0, 200, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('CYBERSHIELD – FILE INTEGRITY MONITOR', margin, 36);

  doc.setTextColor(57, 255, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    'Secure Today  •  Safer Tomorrow  |  Web Crypto SHA-256 File Verification',
    margin,
    54
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DEMONSTRATION FILE INTEGRITY REPORT', margin, 74);

  y = 118;

  // Status Banner
  const isModified =
    report.status === 'MODIFIED' || report.status === 'FILE MODIFIED';
  const isVerified = report.status === 'INTEGRITY VERIFIED';

  if (isModified) {
    doc.setFillColor(254, 226, 226);
    doc.setTextColor(185, 28, 28);
  } else if (isVerified) {
    doc.setFillColor(220, 252, 231);
    doc.setTextColor(21, 128, 61);
  } else {
    doc.setFillColor(254, 243, 199);
    doc.setTextColor(180, 83, 9);
  }
  doc.roundedRect(margin, y, maxWidth, 34, 6, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`INTEGRITY STATUS: ${report.status}`, margin + 14, y + 21);

  y += 56;

  // File Metadata
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Monitored File Details', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const metadataLines = [
    `File Name: ${report.fileName}`,
    `File Type: ${report.fileType}`,
    `File Size: ${report.fileSizeLabel}`,
    `Verification / Report Date: ${report.verificationDate}`,
  ];
  metadataLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 16;
  });

  y += 10;

  // SHA-256 Fingerprints
  ensureSpace(120);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('SHA-256 Cryptographic Fingerprints', margin, y);
  y += 18;

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, maxWidth, 44, 6, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text('ORIGINAL BASELINE SHA-256:', margin + 10, y + 16);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(report.originalHash, margin + 10, y + 32);
  y += 56;

  doc.setFillColor(isModified ? 254 : 241, isModified ? 242 : 245, isModified ? 242 : 249);
  doc.roundedRect(margin, y, maxWidth, 44, 6, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(isModified ? 185 : 51, isModified ? 28 : 65, isModified ? 28 : 85);
  doc.text('CURRENT FILE SHA-256:', margin + 10, y + 16);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(isModified ? 185 : 15, isModified ? 28 : 23, isModified ? 28 : 42);
  doc.text(
    report.currentHash || 'Not yet compared (Verification Pending)',
    margin + 10,
    y + 32
  );
  y += 64;

  // Security Explanation
  ensureSpace(80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Security Explanation', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const expLines = doc.splitTextToSize(report.explanation, maxWidth);
  doc.text(expLines, margin, y);
  y += expLines.length * 14 + 14;

  // Recommended Action
  ensureSpace(80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Recommended Action', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const recLines = doc.splitTextToSize(report.recommendation, maxWidth);
  doc.text(recLines, margin, y);
  y += recLines.length * 14 + 22;

  // Footer Disclaimer
  ensureSpace(40);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'CYBERSHIELD – FILE INTEGRITY MONITOR | DEMONSTRATION FILE INTEGRITY REPORT (Browser-Local Web Crypto SHA-256)',
    margin,
    y + 16
  );

  const safeName = report.fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  doc.save(`cybershield-fim-report-${safeName}.pdf`);
}
