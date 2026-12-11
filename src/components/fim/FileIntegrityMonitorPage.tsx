import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  FileCheck2,
  FileKey2,
  FileSearch,
  Filter,
  Fingerprint,
  History,
  Info,
  Loader2,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  ALLOWED_FIM_EXTENSIONS,
  computeFileSha256,
  computeTextSha256,
  formatFileSize,
  formatTimestamp,
  getDisplayFileType,
  getFileExtension,
  validateFimFile,
  type FimIntegrityStatus,
  type FimReportPayload,
  type MonitoredFileBaseline,
  type StagedFileItem,
  type VerificationHistoryRecord,
} from '../../utils/fileIntegrityCrypto';
import { downloadFimIntegrityPdf } from '../../utils/fimReportPdf';
import { FimDetailReportModal } from './FimDetailReportModal';

interface FileIntegrityMonitorPageProps {
  onBackHome: () => void;
}

const BASELINES_STORAGE_KEY = 'cybershield_fim_baselines';
const HISTORY_STORAGE_KEY = 'cybershield_fim_history';

type DashboardFilter = 'ALL' | 'VERIFIED' | 'MODIFIED' | 'PENDING';

const FEATURE_CARDS = [
  {
    title: 'File Hash Generation',
    description: 'Generate unique SHA-256 fingerprints for files.',
    icon: Fingerprint,
    gradient: 'from-blue-500 to-[#38BDF8]',
  },
  {
    title: 'File Integrity Verification',
    description: 'Compare file hashes to identify modifications.',
    icon: FileCheck2,
    gradient: 'from-[#635BFF] to-[#38BDF8]',
  },
  {
    title: 'Tampering Detection',
    description: 'Identify changes in monitored files.',
    icon: ShieldAlert,
    gradient: 'from-[#00BFA6] to-[#38BDF8]',
  },
];

interface ActiveVerificationOutcome {
  baselineId: string;
  fileName: string;
  fileType: string;
  fileSizeLabel: string;
  originalHash: string;
  currentHash: string;
  verificationDate: string;
  status: 'INTEGRITY VERIFIED' | 'FILE MODIFIED';
  message: string;
  explanation: string;
  recommendation: string;
}

export function FileIntegrityMonitorPage({
  onBackHome,
}: FileIntegrityMonitorPageProps) {
  const uploadSectionRef = useRef<HTMLElement | null>(null);
  const verifySectionRef = useRef<HTMLElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const verifyInputRef = useRef<HTMLInputElement | null>(null);

  // 1. Staged files in memory only (never stored in localStorage)
  const [stagedFiles, setStagedFiles] = useState<StagedFileItem[]>([]);
  const [isUploadDragging, setIsUploadDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [isHashingStaged, setIsHashingStaged] = useState(false);
  const [expandedHashId, setExpandedHashId] = useState<string | null>(null);
  const [copiedHashId, setCopiedHashId] = useState<string | null>(null);

  // 2. Monitored Baselines (localStorage metadata + SHA-256 only, no file contents)
  const [baselines, setBaselines] = useState<MonitoredFileBaseline[]>(() => {
    try {
      const saved = localStorage.getItem(BASELINES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as MonitoredFileBaseline[]) : [];
    } catch {
      return [];
    }
  });

  // 3. Verification History (localStorage metadata + hashes only)
  const [history, setHistory] = useState<VerificationHistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as VerificationHistoryRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BASELINES_STORAGE_KEY, JSON.stringify(baselines));
    } catch {
      // ignore quota errors
    }
  }, [baselines]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore quota errors
    }
  }, [history]);

  // 4. Verification Workspace State
  const [selectedBaselineId, setSelectedBaselineId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(BASELINES_STORAGE_KEY);
      const parsed = saved ? (JSON.parse(saved) as MonitoredFileBaseline[]) : [];
      return parsed[0]?.id ?? '';
    } catch {
      return '';
    }
  });
  const [isVerifyDragging, setIsVerifyDragging] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyCandidateFile, setVerifyCandidateFile] = useState<File | null>(null);
  const [verificationOutcome, setVerificationOutcome] =
    useState<ActiveVerificationOutcome | null>(null);

  // 5. Dashboard Search & Filter & Detail Report Modal
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DashboardFilter>('ALL');
  const [activeReportModal, setActiveReportModal] =
    useState<FimReportPayload | null>(null);
  const [inspectedOriginalBaseline, setInspectedOriginalBaseline] =
    useState<MonitoredFileBaseline | null>(null);

  // 6. Security Education Live SHA-256 Avalanche Demo
  const [demoOriginalText, setDemoOriginalText] = useState(
    'CYBERSHIELD Integrity Record v1'
  );
  const [demoModifiedText, setDemoModifiedText] = useState(
    'CYBERSHIELD Integrity Record v2'
  );
  const [demoOriginalHash, setDemoOriginalHash] = useState('');
  const [demoModifiedHash, setDemoModifiedHash] = useState('');

  useEffect(() => {
    let cancelled = false;
    computeTextSha256(demoOriginalText)
      .then((h) => {
        if (!cancelled) setDemoOriginalHash(h);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [demoOriginalText]);

  useEffect(() => {
    let cancelled = false;
    computeTextSha256(demoModifiedText)
      .then((h) => {
        if (!cancelled) setDemoModifiedHash(h);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [demoModifiedText]);

  // Keep selectedBaselineId synchronized when baselines list changes
  useEffect(() => {
    if (baselines.length === 0) {
      setSelectedBaselineId('');
    } else if (!baselines.some((b) => b.id === selectedBaselineId)) {
      setSelectedBaselineId(baselines[0].id);
    }
  }, [baselines, selectedBaselineId]);

  const selectedBaseline = useMemo(
    () => baselines.find((b) => b.id === selectedBaselineId) ?? null,
    [baselines, selectedBaselineId]
  );

  // Upload & Staging Handlers
  const stageSelectedFiles = (fileList: FileList | File[]) => {
    setUploadError('');
    const incoming = Array.from(fileList);
    const errors: string[] = [];
    const nextItems: StagedFileItem[] = [];

    incoming.forEach((file, idx) => {
      const err = validateFimFile(file);
      if (err) {
        errors.push(err);
        return;
      }
      nextItems.push({
        id: `staged-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        fileName: file.name,
        fileType: getDisplayFileType(file),
        fileExtension: getFileExtension(file.name),
        fileSizeBytes: file.size,
        fileSizeLabel: formatFileSize(file.size),
        lastModifiedDate: formatTimestamp(new Date(file.lastModified)),
        uploadStatus: 'Ready for Hashing',
      });
    });

    if (errors.length > 0) {
      setUploadError(errors.join(' '));
    }

    if (nextItems.length > 0) {
      setStagedFiles((prev) => [...nextItems, ...prev]);
    }
  };

  const handleUploadInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      stageSelectedFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleUploadDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsUploadDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      stageSelectedFiles(e.dataTransfer.files);
    }
  };

  const handleGenerateAllHashes = async () => {
    if (stagedFiles.length === 0) {
      setUploadError(
        'Please browse or drag and drop at least one supported file before generating hashes.'
      );
      return;
    }

    setUploadError('');
    setIsHashingStaged(true);

    const updated = await Promise.all(
      stagedFiles.map(async (item): Promise<StagedFileItem> => {
        if (item.generatedHash) return item;
        try {
          const sha256 = await computeFileSha256(item.file);
          return {
            ...item,
            uploadStatus: 'SHA-256 Generated',
            generatedHash: sha256,
            generationDate: formatTimestamp(new Date()),
            errorMessage: undefined,
          };
        } catch (err) {
          return {
            ...item,
            uploadStatus: 'Error',
            errorMessage:
              err instanceof Error
                ? err.message
                : 'Failed to compute SHA-256 digest in browser.',
          };
        }
      })
    );

    setStagedFiles(updated);
    setIsHashingStaged(false);
  };

  const handleSaveBaseline = (item: StagedFileItem) => {
    if (!item.generatedHash) return;

    const existing = baselines.find(
      (b) =>
        b.fileName === item.fileName && b.originalHash === item.generatedHash
    );
    if (existing) {
      setSelectedBaselineId(existing.id);
      return;
    }

    const newBaseline: MonitoredFileBaseline = {
      id: `base-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fileName: item.fileName,
      fileType: item.fileType,
      fileSizeBytes: item.fileSizeBytes,
      fileSizeLabel: item.fileSizeLabel,
      lastModifiedDate: item.lastModifiedDate,
      originalHash: item.generatedHash,
      baselineSavedAt: formatTimestamp(new Date()),
      integrityStatus: 'PENDING VERIFICATION',
    };

    setBaselines((prev) => [newBaseline, ...prev]);
    setSelectedBaselineId(newBaseline.id);
  };

  const handleRemoveStagedFile = (id: string) => {
    setStagedFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRemoveFromMonitoring = (baselineId: string) => {
    setBaselines((prev) => prev.filter((b) => b.id !== baselineId));
    if (verificationOutcome?.baselineId === baselineId) {
      setVerificationOutcome(null);
      setVerifyCandidateFile(null);
    }
    if (inspectedOriginalBaseline?.id === baselineId) {
      setInspectedOriginalBaseline(null);
    }
  };

  const handleCopyHash = async (id: string, hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedHashId(id);
      window.setTimeout(() => setCopiedHashId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // File Integrity Verification Logic
  const runIntegrityVerification = async (
    file: File,
    baseline: MonitoredFileBaseline
  ) => {
    setVerifyError('');
    const err = validateFimFile(file);
    if (err) {
      setVerifyError(err);
      return;
    }

    setVerifyCandidateFile(file);
    setIsVerifying(true);

    try {
      const currentHash = await computeFileSha256(file);
      const verificationDate = formatTimestamp(new Date());
      const isMatch = currentHash === baseline.originalHash;

      const status: 'INTEGRITY VERIFIED' | 'FILE MODIFIED' = isMatch
        ? 'INTEGRITY VERIFIED'
        : 'FILE MODIFIED';

      const message = isMatch
        ? 'No changes detected. The current file matches the original baseline.'
        : 'File modification detected. The current file does not match the original baseline.';

      const explanation = isMatch
        ? 'The computed Web Crypto SHA-256 digest of the uploaded file is byte-for-byte identical to the trusted original baseline hash.'
        : 'The SHA-256 fingerprint of the uploaded file differs from the saved original baseline.';

      const recommendation = isMatch
        ? 'No remediation needed. Retain the verified baseline and re-check after authorized updates.'
        : 'Verify the source of the modification and restore the original file if the change was unauthorized.';

      const outcome: ActiveVerificationOutcome = {
        baselineId: baseline.id,
        fileName: file.name,
        fileType: getDisplayFileType(file),
        fileSizeLabel: formatFileSize(file.size),
        originalHash: baseline.originalHash,
        currentHash,
        verificationDate,
        status,
        message,
        explanation,
        recommendation,
      };

      setVerificationOutcome(outcome);

      // Update monitored baseline status
      setBaselines((prev) =>
        prev.map((b) =>
          b.id === baseline.id
            ? {
                ...b,
                currentHash,
                lastVerified: verificationDate,
                integrityStatus: isMatch ? 'INTEGRITY VERIFIED' : 'MODIFIED',
              }
            : b
        )
      );

      // Append to localStorage history (no file contents stored)
      const historyEntry: VerificationHistoryRecord = {
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        baselineId: baseline.id,
        fileName: `${baseline.fileName}${
          file.name !== baseline.fileName ? ` (checked: ${file.name})` : ''
        }`,
        fileType: getDisplayFileType(file),
        fileSizeLabel: formatFileSize(file.size),
        originalHash: baseline.originalHash,
        currentHash,
        verificationDate,
        result: status,
        explanation,
        recommendation,
      };

      setHistory((prev) => [historyEntry, ...prev].slice(0, 25));
    } catch (e) {
      setVerifyError(
        e instanceof Error
          ? e.message
          : 'Unable to hash the uploaded verification file.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerifyFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedBaseline) {
      void runIntegrityVerification(file, selectedBaseline);
    } else if (file && !selectedBaseline) {
      setVerifyError('Save a baseline file first before running verification.');
    }
    e.target.value = '';
  };

  const handleVerifyDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsVerifyDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && selectedBaseline) {
      void runIntegrityVerification(file, selectedBaseline);
    } else if (file && !selectedBaseline) {
      setVerifyError('Save a baseline file first before running verification.');
    }
  };

  // Dashboard Statistics
  const dashboardStats = useMemo(() => {
    const totalMonitored = baselines.length;
    const verifiedCount = baselines.filter(
      (b) => b.integrityStatus === 'INTEGRITY VERIFIED'
    ).length;
    const modifiedCount = baselines.filter(
      (b) => b.integrityStatus === 'MODIFIED'
    ).length;
    const pendingCount = baselines.filter(
      (b) => b.integrityStatus === 'PENDING VERIFICATION'
    ).length;

    return {
      totalMonitored,
      verifiedCount,
      modifiedCount,
      pendingCount,
      totalChecks: history.length,
    };
  }, [baselines, history]);

  // Combined table rows: saved baselines + staged unmonitored files (shown as NOT MONITORED when viewing ALL)
  const filteredBaselines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baselines.filter((b) => {
      if (statusFilter === 'VERIFIED' && b.integrityStatus !== 'INTEGRITY VERIFIED')
        return false;
      if (statusFilter === 'MODIFIED' && b.integrityStatus !== 'MODIFIED')
        return false;
      if (statusFilter === 'PENDING' && b.integrityStatus !== 'PENDING VERIFICATION')
        return false;
      if (q && !b.fileName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [baselines, searchQuery, statusFilter]);

  const unmonitoredStagedRows = useMemo(() => {
    if (statusFilter !== 'ALL') return [];
    const q = searchQuery.trim().toLowerCase();
    return stagedFiles.filter((s) => {
      const alreadySaved = baselines.some(
        (b) => b.fileName === s.fileName && b.originalHash === s.generatedHash
      );
      if (alreadySaved) return false;
      if (q && !s.fileName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [stagedFiles, baselines, statusFilter, searchQuery]);

  const modifiedBaselines = useMemo(
    () => baselines.filter((b) => b.integrityStatus === 'MODIFIED'),
    [baselines]
  );

  const openReportForBaseline = (baseline: MonitoredFileBaseline) => {
    const isMod = baseline.integrityStatus === 'MODIFIED';
    const isVer = baseline.integrityStatus === 'INTEGRITY VERIFIED';

    setActiveReportModal({
      fileName: baseline.fileName,
      fileType: baseline.fileType,
      fileSizeLabel: baseline.fileSizeLabel,
      originalHash: baseline.originalHash,
      currentHash: baseline.currentHash,
      verificationDate: baseline.lastVerified || baseline.baselineSavedAt,
      status: baseline.integrityStatus,
      explanation: isMod
        ? 'The SHA-256 fingerprint of the uploaded file differs from the saved original baseline.'
        : isVer
          ? 'No changes detected. The current file SHA-256 hash matches the saved original baseline identically.'
          : 'This baseline has been saved locally in your browser. Re-upload the current file in the verification panel to compare hashes.',
      recommendation: isMod
        ? 'Verify the source of the modification and restore the original file if the change was unauthorized.'
        : isVer
          ? 'Keep the baseline archived and re-verify periodically or after authorized updates.'
          : 'Upload the current file version in the File Integrity Verification section to complete verification.',
    });
  };

  const getStatusBadgeClasses = (status: FimIntegrityStatus) => {
    if (status === 'INTEGRITY VERIFIED') {
      return 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:bg-[#10B981]/15 dark:text-emerald-300';
    }
    if (status === 'MODIFIED') {
      return 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#EF4444] dark:bg-[#EF4444]/15 dark:text-red-300';
    }
    if (status === 'PENDING VERIFICATION') {
      return 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#D97706] dark:bg-[#F59E0B]/15 dark:text-amber-300';
    }
    return 'border-[#E2E8F0] bg-[#EEF0FF] text-[#64748B] dark:border-[#A78BFA]/20 dark:bg-[#18224A] dark:text-slate-300';
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] pb-20 dark:bg-[#0B1026]">
      {/* 1. HERO / LANDING HEADER */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-br from-[#F5F9FF] via-white to-[#EEF0FF] pt-10 pb-14 dark:border-[#A78BFA]/15 dark:from-[#0B1026] dark:via-[#111836] dark:to-[#0B1026]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 15%, rgba(99, 91, 255, 0.12), transparent 45%), radial-gradient(circle at 82% 25%, rgba(0, 191, 166, 0.12), transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#172554] shadow-xs transition-colors hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:bg-[#111836] dark:text-slate-200 dark:hover:border-[#38BDF8] dark:hover:text-[#38BDF8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to CYBERSHIELD Home</span>
          </button>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#635BFF]/25 bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#635BFF] dark:border-[#A78BFA]/30 dark:bg-[#635BFF]/15 dark:text-[#C4B5FD]">
                <FileKey2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CYBERSHIELD · Browser-Based Demonstration (Web Crypto SHA-256)</span>
              </div>
              <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#172554] dark:text-white">
                File Integrity Monitor
              </h1>
              <p className="mt-3 text-base sm:text-lg text-[#64748B] dark:text-slate-300">
                Protect your digital files by detecting unauthorized modifications and verifying file integrity.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  uploadSectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  })
                }
                className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Add Files to Monitor</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  verifySectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  })
                }
                className="aurora-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Verify File Integrity</span>
              </button>
            </div>
          </div>

          {/* Clear Browser Scope Notice */}
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#38BDF8]/35 bg-white/90 px-4 py-3 text-xs sm:text-sm text-[#64748B] shadow-xs dark:border-[#38BDF8]/25 dark:bg-[#111836] dark:text-slate-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0EA5E9] dark:text-[#38BDF8]" aria-hidden="true" />
            <span>
              <strong className="text-[#172554] dark:text-white">
                Browser-Based Demonstration Scope:
              </strong>{' '}
              All SHA-256 digests are calculated locally from your actual file bytes using the browser Web Crypto API (<code className="font-mono-tech text-[#635BFF] dark:text-[#38BDF8]">crypto.subtle.digest</code>). Uploaded files are never executed or sent to external servers, and file contents are never saved in <code className="font-mono-tech">localStorage</code>. Browser-based monitoring verifies files only when you upload or select them again—it does not continuously watch your operating system filesystem.
            </span>
          </div>

          {/* 3 Feature Cards */}
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="aurora-card p-6"
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-md`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-display text-lg font-bold text-[#172554] dark:text-white">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-10 px-4 pt-10 sm:px-6 lg:px-8">
        {/* 2, 3, 4. FILE UPLOAD, SHA-256 GENERATION & ORIGINAL BASELINE */}
        <section
          ref={uploadSectionRef}
          aria-label="File Upload and Baseline Hash Generation"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
                STEP 1 · UPLOAD & BASELINE CREATION
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                Upload Files & Generate SHA-256 Fingerprint
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
                Select one or multiple files to calculate real SHA-256 digests locally and save trusted original baselines.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGenerateAllHashes}
              disabled={isHashingStaged || stagedFiles.length === 0}
              className="aurora-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isHashingStaged ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>GENERATING SHA-256...</span>
                </>
              ) : (
                <>
                  <Fingerprint className="h-4 w-4" aria-hidden="true" />
                  <span>GENERATE FILE HASH</span>
                </>
              )}
            </button>
          </div>

          {/* Drag & Drop Input */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsUploadDragging(true);
            }}
            onDragLeave={() => setIsUploadDragging(false)}
            onDrop={handleUploadDrop}
            className={`mt-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              isUploadDragging
                ? 'border-[#635BFF] bg-[#EEF0FF] dark:bg-[#18224A]'
                : 'border-[#CBD5E1] bg-[#F5F9FF] hover:border-[#635BFF]/60 dark:border-[#A78BFA]/25 dark:bg-[#0B1026]'
            }`}
          >
            <input
              ref={uploadInputRef}
              type="file"
              multiple
              accept={ALLOWED_FIM_EXTENSIONS.map((e) => `.${e}`).join(',')}
              onChange={handleUploadInputChange}
              className="hidden"
              aria-label="Browse files to hash and monitor"
            />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#38BDF8] text-white shadow-md">
              <Upload className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-base font-semibold text-[#172554] dark:text-white">
              Drag and drop files here to compute SHA-256 hashes
            </p>
            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="mt-2 text-sm font-semibold text-[#635BFF] underline underline-offset-4 hover:text-[#00BFA6] dark:text-[#38BDF8]"
            >
              or Browse Files (Multiple Selection Supported)
            </button>
            <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
              Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG, ZIP, CSV, XLSX, EXE · Max 20 MB per file · Files are never executed or uploaded externally
            </p>
          </div>

          {uploadError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 text-sm text-[#DC2626] dark:text-red-300"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Staged Uploaded Files & Generated Hash Cards */}
          {stagedFiles.length > 0 && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                  Selected Files & SHA-256 Fingerprints ({stagedFiles.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setStagedFiles([])}
                  className="text-xs font-semibold text-[#64748B] hover:text-[#EF4444] dark:text-slate-400 dark:hover:text-red-400"
                >
                  Clear Staged List
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {stagedFiles.map((item) => {
                  const matchedBaseline = item.generatedHash
                    ? baselines.find(
                        (b) =>
                          b.fileName === item.fileName &&
                          b.originalHash === item.generatedHash
                      )
                    : undefined;
                  const isBaselineSaved = Boolean(matchedBaseline);
                  const showFullHash = expandedHashId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]"
                    >
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                        <div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">
                            File Name
                          </div>
                          <div className="mt-0.5 font-mono-tech text-xs sm:text-sm font-bold text-[#172554] dark:text-white truncate">
                            {item.fileName}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">
                            File Type
                          </div>
                          <div className="mt-0.5 font-mono-tech text-xs sm:text-sm font-semibold text-[#635BFF] dark:text-[#38BDF8]">
                            {item.fileType}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">
                            File Size
                          </div>
                          <div className="mt-0.5 font-mono-tech text-xs sm:text-sm font-semibold text-[#172554] dark:text-white tabular-nums">
                            {item.fileSizeLabel}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">
                            Last Modified Date
                          </div>
                          <div className="mt-0.5 font-mono-tech text-xs text-[#64748B] dark:text-slate-300">
                            {item.lastModifiedDate}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">
                            Upload Status
                          </div>
                          <div className="mt-0.5 text-xs font-bold text-[#00BFA6] dark:text-emerald-300">
                            {item.uploadStatus}
                          </div>
                        </div>
                      </div>

                      {item.errorMessage && (
                        <p className="mt-3 text-xs font-medium text-[#EF4444] dark:text-red-400">
                          {item.errorMessage}
                        </p>
                      )}

                      {item.generatedHash && (
                        <div className="mt-4 rounded-xl border border-[#635BFF]/20 bg-white p-4 dark:border-[#A78BFA]/20 dark:bg-[#111836]">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
                                  GENERATED SHA-256 HASH
                                </span>
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                                    isBaselineSaved
                                      ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-emerald-300'
                                      : 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#D97706] dark:text-amber-300'
                                  }`}
                                >
                                  Baseline Status:{' '}
                                  {isBaselineSaved ? 'SAVED' : 'NOT SAVED'}
                                </span>
                              </div>
                              <div className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
                                Generated: {item.generationDate} · Integrity Status:{' '}
                                {matchedBaseline
                                  ? matchedBaseline.integrityStatus
                                  : 'NOT MONITORED'}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {!isBaselineSaved && (
                                <button
                                  type="button"
                                  onClick={() => handleSaveBaseline(item)}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#00BFA6] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#00A892]"
                                >
                                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Save Baseline</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedHashId(showFullHash ? null : item.id)
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#172554] hover:border-[#635BFF] hover:text-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-200 dark:hover:text-[#38BDF8]"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {showFullHash ? 'Hide Hash' : 'View Original Hash'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyHash(item.id, item.generatedHash!)
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#172554] hover:border-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-200"
                              >
                                {copiedHashId === item.id ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                              {matchedBaseline ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveFromMonitoring(matchedBaseline.id)
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EF4444]/35 px-3 py-2 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/10 dark:text-red-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Remove from Monitoring</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveStagedFile(item.id)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#64748B] hover:text-[#EF4444] dark:border-[#A78BFA]/20 dark:text-slate-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="mt-3 rounded-lg bg-[#EEF0FF]/70 p-3 font-mono-tech text-xs text-[#172554] dark:bg-[#0B1026] dark:text-[#38BDF8] break-all">
                            {showFullHash
                              ? item.generatedHash
                              : `${item.generatedHash.slice(0, 24)}...${item.generatedHash.slice(-16)}`}
                          </div>
                          <p className="mt-2 text-[11px] text-[#64748B] dark:text-slate-400">
                            Saving a baseline stores only the file name, size, timestamp, and SHA-256 hash in browser <code className="font-mono-tech">localStorage</code> for this demonstration — actual file contents are never persisted.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* 5. FILE INTEGRITY VERIFICATION INTERFACE */}
        <section
          ref={verifySectionRef}
          aria-label="File Integrity Verification"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-bold text-[#00BFA6] dark:text-[#00BFA6]">
                STEP 2 · HASH COMPARISON & TAMPER CHECK
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                Verify File Integrity Against Saved Baseline
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
                Select a previously monitored file baseline and upload the current version of that file to verify whether any bytes have changed.
              </p>
            </div>
          </div>

          {baselines.length === 0 ? (
            <div className="mt-6 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-5 text-sm text-[#B45309] dark:text-amber-200">
              <div className="flex items-center gap-2 font-bold">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>No Monitored Baselines Saved Yet</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm">
                Upload a file in Step 1, click <strong>GENERATE FILE HASH</strong>, and press <strong>Save Baseline</strong> first. Once a baseline is saved, you can verify modified or unmodified versions of that file here.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Baseline Selector & Upload Current File */}
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <label
                    htmlFor="baseline-select"
                    className="block text-xs font-bold text-[#172554] dark:text-slate-200"
                  >
                    1. Select Monitored Baseline File
                  </label>
                  <select
                    id="baseline-select"
                    value={selectedBaselineId}
                    onChange={(e) => {
                      setSelectedBaselineId(e.target.value);
                      setVerificationOutcome(null);
                      setVerifyCandidateFile(null);
                      setVerifyError('');
                    }}
                    className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-4 py-3 text-sm font-medium text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                  >
                    {baselines.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.fileName} ({b.fileSizeLabel}) — Original:{' '}
                        {b.originalHash.slice(0, 12)}...
                      </option>
                    ))}
                  </select>
                </div>

                {selectedBaseline && (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]">
                    <div className="text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
                      SELECTED TRUSTED BASELINE
                    </div>
                    <div className="mt-2 text-sm font-semibold text-[#172554] dark:text-white">
                      {selectedBaseline.fileName}
                    </div>
                    <div className="mt-1 font-mono-tech text-xs text-[#64748B] dark:text-slate-300 break-all">
                      Original SHA-256: {selectedBaseline.originalHash}
                    </div>
                  </div>
                )}

                <div>
                  <div className="text-xs font-bold text-[#172554] dark:text-slate-200">
                    2. Upload Current Version of the File
                  </div>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsVerifyDragging(true);
                    }}
                    onDragLeave={() => setIsVerifyDragging(false)}
                    onDrop={handleVerifyDrop}
                    className={`mt-2 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                      isVerifyDragging
                        ? 'border-[#635BFF] bg-[#EEF0FF] dark:bg-[#18224A]'
                        : 'border-[#CBD5E1] bg-[#F5F9FF] hover:border-[#635BFF]/60 dark:border-[#A78BFA]/25 dark:bg-[#0B1026]'
                    }`}
                  >
                    <input
                      ref={verifyInputRef}
                      type="file"
                      accept={ALLOWED_FIM_EXTENSIONS.map((e) => `.${e}`).join(',')}
                      onChange={handleVerifyFileChange}
                      className="hidden"
                      aria-label="Upload file version for integrity verification"
                    />
                    {isVerifying ? (
                      <Loader2
                        className="h-8 w-8 animate-spin text-[#635BFF] dark:text-[#38BDF8]"
                        aria-hidden="true"
                      />
                    ) : (
                      <FileSearch
                        className="h-8 w-8 text-[#635BFF] dark:text-[#38BDF8]"
                        aria-hidden="true"
                      />
                    )}
                    <p className="mt-3 text-sm font-semibold text-[#172554] dark:text-white">
                      Drag and drop the current file here
                    </p>
                    <button
                      type="button"
                      onClick={() => verifyInputRef.current?.click()}
                      disabled={isVerifying}
                      className="mt-2 rounded-xl bg-[#EEF0FF] px-4 py-2 text-xs font-bold text-[#635BFF] transition-colors hover:bg-[#635BFF] hover:text-white dark:bg-[#635BFF]/20 dark:text-[#C4B5FD] dark:hover:bg-[#635BFF]"
                    >
                      Select File to Verify
                    </button>
                  </div>
                </div>

                {verifyError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-3.5 text-xs sm:text-sm text-[#DC2626] dark:text-red-300"
                  >
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{verifyError}</span>
                  </div>
                )}
              </div>

              {/* Right: Verification Result Card (Case 1, Case 2, or Case 3) */}
              <div className="lg:col-span-6">
                {!verificationOutcome ? (
                  /* CASE 3: FILE NOT UPLOADED YET -> VERIFICATION PENDING */
                  <div className="flex h-full flex-col justify-center rounded-2xl border border-[#F59E0B]/35 bg-[#F59E0B]/5 p-6 sm:p-8 dark:bg-[#F59E0B]/10">
                    <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/15 px-3.5 py-1.5 text-xs font-bold text-[#D97706] dark:text-amber-300">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      <span>Status: VERIFICATION PENDING</span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-[#172554] dark:text-white">
                      Awaiting Current File Upload
                    </h3>
                    <p className="mt-2 text-sm text-[#64748B] dark:text-amber-100/90">
                      Please upload a file to verify its integrity.
                    </p>
                    <p className="mt-3 text-xs text-[#64748B] dark:text-slate-300">
                      Once uploaded, CYBERSHIELD will compute its real SHA-256 digest via Web Crypto API and compare it against{' '}
                      <span className="font-mono-tech font-semibold text-[#172554] dark:text-white">
                        {selectedBaseline?.fileName}
                      </span>
                      .
                    </p>
                  </div>
                ) : verificationOutcome.status === 'INTEGRITY VERIFIED' ? (
                  /* CASE 1: FILE UNCHANGED -> GREEN */
                  <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#10B981]/45 bg-[#10B981]/5 p-6 sm:p-8 dark:bg-[#10B981]/10">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-xl border border-[#10B981]/35 bg-[#10B981]/15 px-3.5 py-1.5 text-xs font-bold text-[#059669] dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Status: INTEGRITY VERIFIED</span>
                      </div>
                      <h3 className="mt-4 font-display text-xl font-bold text-[#172554] dark:text-white">
                        File Matches Original Baseline
                      </h3>
                      <p className="mt-2 text-sm font-medium text-[#059669] dark:text-emerald-300">
                        {verificationOutcome.message}
                      </p>

                      <div className="mt-4 space-y-2 rounded-xl border border-[#10B981]/25 bg-white p-4 text-xs dark:bg-[#0B1026]">
                        <div className="text-[#64748B] dark:text-slate-400">
                          Verified File:{' '}
                          <span className="font-mono-tech font-semibold text-[#172554] dark:text-white">
                            {verifyCandidateFile?.name}
                          </span>
                        </div>
                        <div className="font-mono-tech text-[#172554] dark:text-slate-300 break-all">
                          <span className="font-bold text-[#059669] dark:text-emerald-300">
                            Original:
                          </span>{' '}
                          {verificationOutcome.originalHash}
                        </div>
                        <div className="font-mono-tech text-[#172554] dark:text-slate-300 break-all">
                          <span className="font-bold text-[#059669] dark:text-emerald-300">
                            Current:
                          </span>{' '}
                          {verificationOutcome.currentHash}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveReportModal({
                            fileName: verificationOutcome.fileName,
                            fileType: verificationOutcome.fileType,
                            fileSizeLabel: verificationOutcome.fileSizeLabel,
                            originalHash: verificationOutcome.originalHash,
                            currentHash: verificationOutcome.currentHash,
                            verificationDate: verificationOutcome.verificationDate,
                            status: verificationOutcome.status,
                            explanation: verificationOutcome.explanation,
                            recommendation: verificationOutcome.recommendation,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/35 bg-white px-4 py-2.5 text-xs font-bold text-[#059669] hover:bg-[#10B981]/10 dark:bg-[#111836] dark:text-emerald-300"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Report</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadFimIntegrityPdf({
                            fileName: verificationOutcome.fileName,
                            fileType: verificationOutcome.fileType,
                            fileSizeLabel: verificationOutcome.fileSizeLabel,
                            originalHash: verificationOutcome.originalHash,
                            currentHash: verificationOutcome.currentHash,
                            verificationDate: verificationOutcome.verificationDate,
                            status: verificationOutcome.status,
                            explanation: verificationOutcome.explanation,
                            recommendation: verificationOutcome.recommendation,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00BFA6] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#00A892]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>DOWNLOAD INTEGRITY REPORT</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* CASE 2: FILE MODIFIED -> RED */
                  <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#EF4444]/45 bg-[#EF4444]/5 p-6 sm:p-8 dark:bg-[#EF4444]/10">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/15 px-3.5 py-1.5 text-xs font-bold text-[#DC2626] dark:text-red-300">
                        <AlertOctagon className="h-4 w-4" aria-hidden="true" />
                        <span>Status: FILE MODIFIED</span>
                      </div>
                      <h3 className="mt-4 font-display text-xl font-bold text-[#172554] dark:text-white">
                        SHA-256 Hash Mismatch Detected
                      </h3>
                      <p className="mt-2 text-sm font-medium text-[#DC2626] dark:text-red-300">
                        {verificationOutcome.message}
                      </p>

                      <div className="mt-4 space-y-2 rounded-xl border border-[#EF4444]/25 bg-white p-4 text-xs dark:bg-[#0B1026]">
                        <div className="text-[#64748B] dark:text-slate-400">
                          Checked File:{' '}
                          <span className="font-mono-tech font-semibold text-[#172554] dark:text-white">
                            {verifyCandidateFile?.name}
                          </span>
                        </div>
                        <div className="font-mono-tech text-[#172554] dark:text-slate-300 break-all">
                          <span className="font-bold text-[#059669] dark:text-emerald-300">
                            Original:
                          </span>{' '}
                          {verificationOutcome.originalHash}
                        </div>
                        <div className="font-mono-tech text-[#DC2626] dark:text-red-300 break-all">
                          <span className="font-bold">Current:</span>{' '}
                          {verificationOutcome.currentHash}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveReportModal({
                            fileName: verificationOutcome.fileName,
                            fileType: verificationOutcome.fileType,
                            fileSizeLabel: verificationOutcome.fileSizeLabel,
                            originalHash: verificationOutcome.originalHash,
                            currentHash: verificationOutcome.currentHash,
                            verificationDate: verificationOutcome.verificationDate,
                            status: verificationOutcome.status,
                            explanation: verificationOutcome.explanation,
                            recommendation: verificationOutcome.recommendation,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/35 bg-white px-4 py-2.5 text-xs font-bold text-[#DC2626] hover:bg-[#EF4444]/10 dark:bg-[#111836] dark:text-red-300"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Report</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadFimIntegrityPdf({
                            fileName: verificationOutcome.fileName,
                            fileType: verificationOutcome.fileType,
                            fileSizeLabel: verificationOutcome.fileSizeLabel,
                            originalHash: verificationOutcome.originalHash,
                            currentHash: verificationOutcome.currentHash,
                            verificationDate: verificationOutcome.verificationDate,
                            status: verificationOutcome.status,
                            explanation: verificationOutcome.explanation,
                            recommendation: verificationOutcome.recommendation,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#DC2626]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>DOWNLOAD INTEGRITY REPORT</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* 6. FILE MONITORING DASHBOARD */}
        <section
          aria-label="File Monitoring Dashboard"
          className="aurora-card space-y-6 p-6 sm:p-8"
        >
          <div>
            <div className="text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
              MONITORING OVERVIEW
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
              File Monitoring Dashboard
            </h2>
          </div>

          {/* 5 Statistic Cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {[
              {
                label: 'Total Files Monitored',
                value: dashboardStats.totalMonitored,
                icon: FileKey2,
                color: 'text-[#635BFF] dark:text-[#38BDF8]',
                border: 'border-[#635BFF]/25 dark:border-[#38BDF8]/25',
              },
              {
                label: 'Integrity Verified',
                value: dashboardStats.verifiedCount,
                icon: CheckCircle2,
                color: 'text-[#10B981] dark:text-emerald-300',
                border: 'border-[#10B981]/30',
              },
              {
                label: 'Modified Files',
                value: dashboardStats.modifiedCount,
                icon: AlertOctagon,
                color: 'text-[#EF4444] dark:text-red-400',
                border: 'border-[#EF4444]/30',
              },
              {
                label: 'Pending Verification',
                value: dashboardStats.pendingCount,
                icon: Clock,
                color: 'text-[#F59E0B] dark:text-amber-300',
                border: 'border-[#F59E0B]/30',
              },
              {
                label: 'Total Verification Checks',
                value: dashboardStats.totalChecks,
                icon: ShieldCheck,
                color: 'text-[#172554] dark:text-white',
                border: 'border-[#E2E8F0] dark:border-[#A78BFA]/20',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className={`rounded-2xl border bg-[#F5F9FF] p-5 dark:bg-[#0B1026] ${card.border}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {card.label}
                    </span>
                    <Icon className={`h-4 w-4 shrink-0 ${card.color}`} aria-hidden="true" />
                  </div>
                  <div
                    className={`mt-2 font-display text-3xl font-bold tabular-nums ${card.color}`}
                  >
                    {card.value}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col gap-4 border-y border-[#E2E8F0] py-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#A78BFA]/15">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400 mr-1">
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Filter:</span>
              </span>
              {(
                [
                  { id: 'ALL', label: 'All Files' },
                  { id: 'VERIFIED', label: 'Verified' },
                  { id: 'MODIFIED', label: 'Modified' },
                  { id: 'PENDING', label: 'Pending' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === f.id
                      ? 'bg-[#635BFF] text-white'
                      : 'bg-[#EEF0FF] text-[#64748B] hover:text-[#172554] dark:bg-[#0B1026] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search monitored filename..."
                aria-label="Search monitored files by filename"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] py-2 pr-3.5 pl-10 text-sm text-[#172554] placeholder:text-[#64748B] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
              />
            </div>
          </div>

          {/* Monitored Files Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] dark:border-[#A78BFA]/15 dark:text-slate-400">
                  <th className="py-3 pr-3">File Name</th>
                  <th className="py-3 px-3">File Type</th>
                  <th className="py-3 px-3">File Size</th>
                  <th className="py-3 px-3">Original SHA-256</th>
                  <th className="py-3 px-3">Last Verified</th>
                  <th className="py-3 px-3">Integrity Status</th>
                  <th className="py-3 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#A78BFA]/15">
                {filteredBaselines.length === 0 &&
                unmonitoredStagedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-8 text-center text-sm text-[#64748B] dark:text-slate-400"
                    >
                      No monitored files match this view. Upload files above and save their SHA-256 baseline to begin monitoring.
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredBaselines.map((baseline) => (
                      <tr key={baseline.id}>
                        <td className="py-3.5 pr-3 font-mono-tech text-xs font-bold text-[#172554] dark:text-white">
                          {baseline.fileName}
                        </td>
                        <td className="py-3.5 px-3 font-mono-tech text-xs text-[#635BFF] dark:text-[#38BDF8]">
                          {baseline.fileType}
                        </td>
                        <td className="py-3.5 px-3 font-mono-tech text-xs text-[#172554] dark:text-slate-200 tabular-nums">
                          {baseline.fileSizeLabel}
                        </td>
                        <td className="py-3.5 px-3 font-mono-tech text-xs text-[#64748B] dark:text-slate-300">
                          {baseline.originalHash.slice(0, 14)}...
                          {baseline.originalHash.slice(-8)}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[#64748B] dark:text-slate-300">
                          {baseline.lastVerified || 'Not verified yet'}
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-block rounded-lg border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${getStatusBadgeClasses(
                              baseline.integrityStatus
                            )}`}
                          >
                            {baseline.integrityStatus}
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBaselineId(baseline.id);
                                setVerificationOutcome(null);
                                verifySectionRef.current?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'start',
                                });
                              }}
                              className="rounded-lg border border-[#635BFF]/35 bg-[#EEF0FF] px-2.5 py-1.5 text-xs font-semibold text-[#635BFF] hover:bg-[#635BFF] hover:text-white dark:bg-[#635BFF]/15 dark:text-[#C4B5FD]"
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => setInspectedOriginalBaseline(baseline)}
                              className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#172554] hover:border-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-200"
                            >
                              Original Hash
                            </button>
                            <button
                              type="button"
                              onClick={() => openReportForBaseline(baseline)}
                              className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#172554] hover:border-[#635BFF] dark:border-[#A78BFA]/20 dark:text-slate-200"
                            >
                              View Report
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveFromMonitoring(baseline.id)}
                              aria-label={`Remove ${baseline.fileName} from monitoring`}
                              className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:border-[#EF4444]/40 hover:text-[#EF4444] dark:border-[#A78BFA]/20 dark:text-slate-300 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {unmonitoredStagedRows.map((staged) => (
                      <tr key={staged.id} className="opacity-85">
                        <td className="py-3.5 pr-3 font-mono-tech text-xs font-semibold text-[#172554] dark:text-slate-200">
                          {staged.fileName}
                        </td>
                        <td className="py-3.5 px-3 font-mono-tech text-xs text-[#64748B]">
                          {staged.fileType}
                        </td>
                        <td className="py-3.5 px-3 font-mono-tech text-xs text-[#64748B] tabular-nums">
                          {staged.fileSizeLabel}
                        </td>
                        <td className="py-3.5 px-3 font-mono-tech text-xs text-[#64748B]">
                          {staged.generatedHash
                            ? `${staged.generatedHash.slice(0, 14)}...`
                            : 'Hash not generated'}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[#64748B]">—</td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-block rounded-lg border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${getStatusBadgeClasses(
                              'NOT MONITORED'
                            )}`}
                          >
                            NOT MONITORED
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 text-right">
                          {staged.generatedHash ? (
                            <button
                              type="button"
                              onClick={() => handleSaveBaseline(staged)}
                              className="rounded-lg bg-[#00BFA6] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#00A892]"
                            >
                              Save Baseline
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                uploadSectionRef.current?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'start',
                                })
                              }
                              className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#64748B] dark:border-[#A78BFA]/20 dark:text-slate-300"
                            >
                              Generate Hash
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </>
                )}
              </tbody>
            </table>
          </div>

          {inspectedOriginalBaseline && (
            <div className="rounded-xl border border-[#635BFF]/30 bg-[#EEF0FF] p-4 dark:bg-[#18224A]">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]">
                  ORIGINAL BASELINE HASH · {inspectedOriginalBaseline.fileName}
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedOriginalBaseline(null)}
                  className="text-xs font-semibold text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white"
                >
                  Close
                </button>
              </div>
              <div className="mt-2 font-mono-tech text-xs text-[#172554] dark:text-white break-all">
                {inspectedOriginalBaseline.originalHash}
              </div>
              <div className="mt-1 text-[11px] text-[#64748B] dark:text-slate-300">
                Saved: {inspectedOriginalBaseline.baselineSavedAt} · Baseline Status: SAVED
              </div>
            </div>
          )}
        </section>

        {/* 7. FILE CHANGE DETECTION SECTION */}
        <section
          aria-label="File Change Detection"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#EF4444] dark:text-red-400">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>FILE CHANGE DETECTION</span>
          </div>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
            Detected Modifications & Hash Mismatches ({modifiedBaselines.length})
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
            Highlights any monitored file whose verified SHA-256 fingerprint diverges from its trusted original baseline.
          </p>

          {modifiedBaselines.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-4 text-sm text-[#059669] dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                No unauthorized file modifications currently detected. Any hash mismatch found during verification will appear side-by-side here.
              </span>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {modifiedBaselines.map((mod) => {
                const origChars = mod.originalHash.split('');
                const currChars = (mod.currentHash ?? '').split('');

                return (
                  <div
                    key={mod.id}
                    className="rounded-2xl border border-[#EF4444]/35 bg-[#EF4444]/5 p-6 dark:bg-[#EF4444]/10"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="font-mono-tech text-xs font-bold text-[#DC2626] dark:text-red-400">
                          FILE: {mod.fileName}
                        </div>
                        <div className="mt-1 text-xs text-[#64748B] dark:text-slate-300">
                          Date of Detection: {mod.lastVerified}
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/15 px-3 py-1.5 text-xs font-bold text-[#DC2626] dark:text-red-300">
                        <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>STATUS: MODIFICATION DETECTED</span>
                      </span>
                    </div>

                    {/* Side-by-Side Hash Mismatch */}
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-xl border border-[#10B981]/30 bg-white p-4 dark:bg-[#0B1026]">
                        <div className="text-xs font-bold text-[#059669] dark:text-emerald-300">
                          ORIGINAL HASH
                        </div>
                        <div className="font-mono-tech mt-2 break-all text-xs text-[#172554] dark:text-slate-100">
                          {mod.originalHash}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#EF4444]/35 bg-white p-4 dark:bg-[#0B1026]">
                        <div className="text-xs font-bold text-[#EF4444] dark:text-red-400">
                          CURRENT HASH (MISMATCH HIGHLIGHTED)
                        </div>
                        <div className="font-mono-tech mt-2 break-all text-xs">
                          {currChars.map((ch, idx) => (
                            <span
                              key={`${idx}-${ch}`}
                              className={
                                origChars[idx] !== ch
                                  ? 'rounded bg-[#EF4444]/20 px-[1px] font-bold text-[#DC2626] dark:text-red-300'
                                  : 'text-[#172554] dark:text-slate-100'
                              }
                            >
                              {ch}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-sm">
                      <p className="text-[#172554] dark:text-slate-200">
                        <strong className="font-semibold">
                          Explanation:{' '}
                        </strong>
                        The SHA-256 fingerprint of the uploaded file differs from the saved original baseline.
                      </p>
                      <p className="text-[#DC2626] dark:text-red-300">
                        <strong className="font-semibold">Recommendation: </strong>
                        Verify the source of the modification and restore the original file if the change was unauthorized.
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => openReportForBaseline(mod)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/35 bg-white px-4 py-2 text-xs font-bold text-[#DC2626] hover:bg-[#EF4444]/10 dark:bg-[#111836] dark:text-red-300"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Report</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadFimIntegrityPdf({
                            fileName: mod.fileName,
                            fileType: mod.fileType,
                            fileSizeLabel: mod.fileSizeLabel,
                            originalHash: mod.originalHash,
                            currentHash: mod.currentHash,
                            verificationDate: mod.lastVerified || mod.baselineSavedAt,
                            status: 'MODIFIED',
                            explanation:
                              'The SHA-256 fingerprint of the uploaded file differs from the saved original baseline.',
                            recommendation:
                              'Verify the source of the modification and restore the original file if the change was unauthorized.',
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-bold text-white hover:bg-[#DC2626]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>DOWNLOAD INTEGRITY REPORT</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 8. INTEGRITY MONITORING HISTORY */}
        <section
          aria-label="Integrity Monitoring History"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#635BFF] to-[#38BDF8] text-white shadow-sm">
                <History className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                  Integrity Monitoring History
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Verification audit log persisted in browser localStorage (never stores actual file contents).
                </p>
              </div>
            </div>

            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#EF4444]/35 px-3.5 py-2 text-xs font-semibold text-[#EF4444] transition-colors hover:bg-[#EF4444]/10 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All History</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="mt-5 text-sm text-[#64748B] dark:text-slate-400">
              No verification checks logged yet. Upload a file to compare against a saved baseline to record verification history.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] dark:border-[#A78BFA]/15 dark:text-slate-400">
                    <th className="py-3 pr-3">File Name</th>
                    <th className="py-3 px-3">Verification Date</th>
                    <th className="py-3 px-3">Original Hash</th>
                    <th className="py-3 px-3">Current Hash</th>
                    <th className="py-3 px-3">Verification Result</th>
                    <th className="py-3 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#A78BFA]/15">
                  {history.map((rec) => (
                    <tr key={rec.id}>
                      <td className="py-3 pr-3 font-mono-tech text-xs font-bold text-[#172554] dark:text-white">
                        {rec.fileName}
                      </td>
                      <td className="py-3 px-3 text-xs text-[#64748B] dark:text-slate-300">
                        {rec.verificationDate}
                      </td>
                      <td className="py-3 px-3 font-mono-tech text-xs text-[#64748B] dark:text-slate-300">
                        {rec.originalHash.slice(0, 12)}...
                      </td>
                      <td className="py-3 px-3 font-mono-tech text-xs text-[#64748B] dark:text-slate-300">
                        {rec.currentHash.slice(0, 12)}...
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${
                            rec.result === 'INTEGRITY VERIFIED'
                              ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-emerald-300'
                              : 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#EF4444] dark:text-red-300'
                          }`}
                        >
                          {rec.result}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveReportModal({
                                fileName: rec.fileName,
                                fileType: rec.fileType,
                                fileSizeLabel: rec.fileSizeLabel,
                                originalHash: rec.originalHash,
                                currentHash: rec.currentHash,
                                verificationDate: rec.verificationDate,
                                status: rec.result,
                                explanation: rec.explanation,
                                recommendation: rec.recommendation,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#635BFF]/35 bg-[#EEF0FF] px-2.5 py-1.5 text-xs font-semibold text-[#635BFF] hover:bg-[#635BFF] hover:text-white dark:bg-[#635BFF]/15 dark:text-[#C4B5FD]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Report</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setHistory((prev) =>
                                prev.filter((item) => item.id !== rec.id)
                              )
                            }
                            aria-label={`Remove history entry for ${rec.fileName}`}
                            className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:border-[#EF4444]/40 hover:text-[#EF4444] dark:border-[#A78BFA]/20 dark:text-slate-300 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 11. SECURITY EDUCATION SECTION: UNDERSTANDING FILE INTEGRITY */}
        <section
          aria-label="Understanding File Integrity"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>SECURITY EDUCATION</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#172554] dark:text-white">
            Understanding File Integrity
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                q: 'What is file integrity?',
                a: 'File integrity means a file remains complete, accurate, and unaltered since its trusted creation or baseline—neither corrupted accidentally nor modified by unauthorized users or malware.',
              },
              {
                q: 'What is SHA-256?',
                a: 'SHA-256 (Secure Hash Algorithm 256-bit) is a cryptographic hash function that converts any file of any size into a fixed 64-character hexadecimal fingerprint.',
              },
              {
                q: 'Why are file hashes important?',
                a: 'Because a tiny change produces a completely different digest, comparing hashes lets security teams verify authenticity in milliseconds without comparing entire files byte by byte.',
              },
              {
                q: 'How does file tampering work?',
                a: 'Attackers often alter configuration files, inject malicious code into executables, or replace system binaries so software behaves maliciously while looking normal at a glance.',
              },
              {
                q: 'Why should organizations monitor important files?',
                a: 'Continuous integrity verification on sensitive configs, backups, and compliance documents provides rapid early warning of intrusions, insider changes, or ransomware encryption.',
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]"
              >
                <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                  {item.q}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Single-Character Avalanche Effect Example */}
          <div className="mt-6 rounded-2xl border border-[#635BFF]/25 bg-[#EEF0FF]/70 p-5 sm:p-6 dark:border-[#A78BFA]/20 dark:bg-[#0B1026]">
            <div className="text-xs font-bold text-[#00BFA6] dark:text-[#00BFA6]">
              LIVE EXAMPLE · SINGLE-CHARACTER AVALANCHE EFFECT (REAL WEB CRYPTO SHA-256)
            </div>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
              Notice how changing just one character in a text document produces a completely different 256-bit SHA-256 fingerprint:
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#A78BFA]/20 dark:bg-[#111836]">
                <label
                  htmlFor="demo-orig-text"
                  className="text-xs font-bold text-[#635BFF] dark:text-[#38BDF8]"
                >
                  Original Text Sample
                </label>
                <input
                  id="demo-orig-text"
                  type="text"
                  value={demoOriginalText}
                  onChange={(e) => setDemoOriginalText(e.target.value)}
                  className="font-mono-tech mt-2 w-full rounded-lg border border-[#E2E8F0] bg-[#F5F9FF] px-3 py-2 text-xs text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                />
                <div className="mt-3 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                  SHA-256 Output:
                </div>
                <div className="font-mono-tech mt-1 break-all text-xs text-[#059669] dark:text-emerald-300">
                  {demoOriginalHash}
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#A78BFA]/20 dark:bg-[#111836]">
                <label
                  htmlFor="demo-mod-text"
                  className="text-xs font-bold text-[#F59E0B] dark:text-amber-300"
                >
                  Modified Text Sample (Edit 1 Character)
                </label>
                <input
                  id="demo-mod-text"
                  type="text"
                  value={demoModifiedText}
                  onChange={(e) => setDemoModifiedText(e.target.value)}
                  className="font-mono-tech mt-2 w-full rounded-lg border border-[#E2E8F0] bg-[#F5F9FF] px-3 py-2 text-xs text-[#172554] focus:border-[#635BFF] focus:outline-none dark:border-[#A78BFA]/20 dark:bg-[#0B1026] dark:text-white"
                />
                <div className="mt-3 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                  SHA-256 Output:
                </div>
                <div
                  className={`font-mono-tech mt-1 break-all text-xs ${
                    demoOriginalHash === demoModifiedHash
                      ? 'text-[#059669] dark:text-emerald-300'
                      : 'text-[#EF4444] dark:text-red-400'
                  }`}
                >
                  {demoModifiedHash}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 9 & 10. Detailed File Security Report Modal */}
      <FimDetailReportModal
        report={activeReportModal}
        onClose={() => setActiveReportModal(null)}
      />
    </div>
  );
}
