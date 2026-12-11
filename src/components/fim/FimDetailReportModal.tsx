import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck2,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { FimReportPayload } from '../../utils/fileIntegrityCrypto';
import { downloadFimIntegrityPdf } from '../../utils/fimReportPdf';

interface FimDetailReportModalProps {
  report: FimReportPayload | null;
  onClose: () => void;
}

export function FimDetailReportModal({
  report,
  onClose,
}: FimDetailReportModalProps) {
  if (!report) return null;

  const isModified =
    report.status === 'MODIFIED' || report.status === 'FILE MODIFIED';
  const isVerified = report.status === 'INTEGRITY VERIFIED';

  const badgeStyle = isModified
    ? 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#EF4444] dark:bg-[#EF4444]/15 dark:text-red-300'
    : isVerified
      ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:bg-[#10B981]/15 dark:text-emerald-300'
      : 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#D97706] dark:bg-[#F59E0B]/15 dark:text-amber-300';

  const StatusIcon = isModified
    ? AlertOctagon
    : isVerified
      ? CheckCircle2
      : AlertTriangle;

  const currentChars = (report.currentHash ?? '').split('');
  const originalChars = report.originalHash.split('');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detailed file security report for ${report.fileName}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172554]/55 p-4 backdrop-blur-sm dark:bg-[#0B1026]/80"
    >
      <div className="aurora-card max-h-[92vh] w-full max-w-4xl overflow-y-auto p-6 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5 dark:border-[#A78BFA]/20">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              <span>DETAILED FILE SECURITY REPORT</span>
            </div>
            <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white break-all">
              {report.fileName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close report"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-300 dark:hover:bg-[#18224A] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Status Strip */}
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <span
            className={`inline-flex items-center gap-2 self-start rounded-xl border px-4 py-2 text-xs sm:text-sm font-bold ${badgeStyle}`}
          >
            <StatusIcon className="h-4 w-4" aria-hidden="true" />
            <span>STATUS: {report.status}</span>
          </span>

          <button
            type="button"
            onClick={() => downloadFimIntegrityPdf(report)}
            className="aurora-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>DOWNLOAD INTEGRITY REPORT</span>
          </button>
        </div>

        {/* File Metadata Grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 sm:grid-cols-4 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]">
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">File Name</div>
            <div className="mt-1 font-mono-tech text-xs sm:text-sm font-semibold text-[#172554] dark:text-white truncate">
              {report.fileName}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">File Type</div>
            <div className="mt-1 font-mono-tech text-xs sm:text-sm font-semibold text-[#635BFF] dark:text-[#38BDF8]">
              {report.fileType}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">File Size</div>
            <div className="mt-1 font-mono-tech text-xs sm:text-sm font-semibold text-[#172554] dark:text-white tabular-nums">
              {report.fileSizeLabel}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Verification Date</div>
            <div className="mt-1 font-mono-tech text-xs font-semibold text-[#172554] dark:text-white tabular-nums">
              {report.verificationDate}
            </div>
          </div>
        </div>

        {/* Visual Hash Comparison */}
        <div className="mt-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
            Visual SHA-256 Hash Comparison
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/5 p-4 dark:border-[#10B981]/30 dark:bg-[#10B981]/10">
              <div className="text-xs font-bold text-[#059669] dark:text-emerald-300">
                ORIGINAL BASELINE SHA-256
              </div>
              <div className="font-mono-tech mt-2 break-all text-xs leading-relaxed text-[#172554] dark:text-slate-100">
                {report.originalHash}
              </div>
            </div>

            <div
              className={`rounded-xl border p-4 ${
                isModified
                  ? 'border-[#EF4444]/35 bg-[#EF4444]/5 dark:bg-[#EF4444]/10'
                  : isVerified
                    ? 'border-[#10B981]/30 bg-[#10B981]/5 dark:bg-[#10B981]/10'
                    : 'border-[#F59E0B]/35 bg-[#F59E0B]/5 dark:bg-[#F59E0B]/10'
              }`}
            >
              <div
                className={`text-xs font-bold ${
                  isModified
                    ? 'text-[#EF4444] dark:text-red-300'
                    : isVerified
                      ? 'text-[#059669] dark:text-emerald-300'
                      : 'text-[#D97706] dark:text-amber-300'
                }`}
              >
                CURRENT FILE SHA-256
              </div>
              {report.currentHash ? (
                <div className="font-mono-tech mt-2 break-all text-xs leading-relaxed">
                  {currentChars.map((ch, idx) => {
                    const matches = originalChars[idx] === ch;
                    return (
                      <span
                        key={`${idx}-${ch}`}
                        className={
                          isModified && !matches
                            ? 'rounded bg-[#EF4444]/20 px-[1px] font-bold text-[#DC2626] dark:text-red-300'
                            : 'text-[#172554] dark:text-slate-100'
                        }
                      >
                        {ch}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-2 text-xs text-[#D97706] dark:text-amber-300">
                  No verification file uploaded yet — upload a version in the File Integrity Verification panel to compare hashes.
                </div>
              )}
            </div>
          </div>

          {report.currentHash && (
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              {isModified
                ? 'Highlighted characters in the Current SHA-256 block indicate byte-level digest divergence from the original saved baseline.'
                : 'All 64 hexadecimal digest characters match identically (256-bit cryptographic match).'}
            </div>
          )}
        </div>

        {/* Explanation & Recommended Action */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]">
            <div className="text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
              Detailed Explanation
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#172554] dark:text-slate-200">
              {report.explanation}
            </p>
          </div>

          <div className="rounded-xl border border-[#00BFA6]/30 bg-[#00BFA6]/5 p-4 dark:border-[#00BFA6]/25 dark:bg-[#00BFA6]/10">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#008E7B] dark:text-[#00BFA6]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Recommended Action</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#172554] dark:text-slate-200">
              {report.recommendation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
