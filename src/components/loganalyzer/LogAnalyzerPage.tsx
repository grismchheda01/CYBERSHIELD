import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowDownUp,
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileSearch,
  FileText,
  Filter,
  History,
  Info,
  Loader2,
  Play,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  LOG_SCAN_STAGES,
  SAMPLE_LOG_ENTRIES,
  type LogLevel,
  type RawLogEntry,
} from '../../data/logAnalyzerData';
import {
  analyzeParsedLogs,
  parseUploadedLogFile,
  type AnalyzedLogEntry,
  type LogAnalysisReport,
} from '../../utils/logAnalysisEngine';
import { downloadLogSecurityPdf } from '../../utils/logReportPdf';
import { LogChartsSection } from './LogChartsSection';
import { LogEntryDetailView } from './LogEntryDetailView';

interface LogAnalyzerPageProps {
  onBackHome: () => void;
}

const HISTORY_STORAGE_KEY = 'cybershield_log_scan_history';
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['log', 'txt', 'csv', 'json'] as const;

type LevelFilter = 'ALL' | LogLevel;
type ThreatCategoryFilter =
  | 'ALL'
  | 'Failed Login'
  | 'Suspicious IP'
  | 'Brute Force'
  | 'Privilege Escalation'
  | 'Malware Alert';
type SortField = 'timestamp' | 'level' | 'sourceIp' | 'category';

// Summary-only history record (avoids storing raw uploaded log contents in localStorage)
type LogHistoryRecord = Omit<LogAnalysisReport, 'entries'>;

const FEATURE_CARDS = [
  {
    title: 'Log Monitoring',
    description:
      'Analyze system activities and security events across server, authentication, and application logs.',
    icon: Activity,
    gradient: 'from-[#A78BFA] to-[#635BFF]',
  },
  {
    title: 'Threat Detection',
    description:
      'Identify suspicious activities, brute-force bursts, privilege escalation, and potential attacks.',
    icon: ShieldAlert,
    gradient: 'from-rose-500 to-pink-500',
  },
  {
    title: 'Security Reports',
    description:
      'Generate detailed security analysis reports with interactive charts, metrics, and PDF export.',
    icon: FileText,
    gradient: 'from-[#00BFA6] to-[#38BDF8]',
  },
];

const LEVEL_RANK: Record<LogLevel, number> = {
  CRITICAL: 4,
  ERROR: 3,
  WARNING: 2,
  INFO: 1,
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function LogAnalyzerPage({ onBackHome }: LogAnalyzerPageProps) {
  const uploadSectionRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dashboardRef = useRef<HTMLDivElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [pendingSource, setPendingSource] = useState<{
    fileName: string;
    fileSize: string;
    fileFormat: string;
    status: string;
    isSampleData: boolean;
    rawEntries: RawLogEntry[];
  } | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStageIndex, setScanStageIndex] = useState(0);
  const [entriesProcessed, setEntriesProcessed] = useState(0);
  const [pendingAnalysisInput, setPendingAnalysisInput] = useState<{
    entries: RawLogEntry[];
    fileName: string;
    isSampleData: boolean;
  } | null>(null);

  const [currentReport, setCurrentReport] = useState<LogAnalysisReport | null>(null);
  const [viewingSummaryOnlyHistory, setViewingSummaryOnlyHistory] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<AnalyzedLogEntry | null>(null);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<ThreatCategoryFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortAsc, setSortAsc] = useState(true);

  const [history, setHistory] = useState<LogHistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as LogHistoryRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore localStorage quota errors
    }
  }, [history]);

  useEffect(() => {
    if (!isScanning || !pendingAnalysisInput) return;

    const totalEntries = pendingAnalysisInput.entries.length;
    setScanProgress(4);
    setScanStageIndex(0);
    setEntriesProcessed(0);

    const totalDuration = 3200;
    const stepMs = 50;
    let elapsed = 0;

    const timer = window.setInterval(() => {
      elapsed += stepMs;
      const pct = Math.min(100, Math.round((elapsed / totalDuration) * 100));
      setScanProgress(pct);

      const stageIdx = Math.min(
        LOG_SCAN_STAGES.length - 1,
        Math.floor((pct / 100) * LOG_SCAN_STAGES.length)
      );
      setScanStageIndex(stageIdx);

      const processed = Math.min(
        totalEntries,
        Math.max(1, Math.floor((pct / 100) * totalEntries))
      );
      setEntriesProcessed(processed);

      if (elapsed >= totalDuration) {
        window.clearInterval(timer);
        const report = analyzeParsedLogs(
          pendingAnalysisInput.entries,
          pendingAnalysisInput.fileName,
          pendingAnalysisInput.isSampleData
        );
        setCurrentReport(report);
        setViewingSummaryOnlyHistory(false);
        setSelectedEntry(null);
        setLevelFilter('ALL');
        setCategoryFilter('ALL');
        setSearchQuery('');
        setIsScanning(false);

        const { entries: _omitEntries, ...summaryRecord } = report;
        setHistory((prev) => [summaryRecord, ...prev].slice(0, 12));

        window.setTimeout(() => {
          dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [isScanning, pendingAnalysisInput]);

  const handleFileValidationAndRead = (file: File) => {
    setUploadError('');
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

    if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
      setPendingSource(null);
      setUploadError(
        `Unsupported file format ".${ext || 'unknown'}". Please upload a .log, .txt, .csv, or .json log file.`
      );
      return;
    }

    if (file.size === 0) {
      setPendingSource(null);
      setUploadError('The selected file is empty (0 bytes). Choose a file containing log records.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setPendingSource(null);
      setUploadError(
        `File exceeds the 5 MB browser analysis limit (${formatBytes(file.size)}). Please upload a smaller log file.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseUploadedLogFile(file.name, content);
      if (parsed.error || parsed.entries.length === 0) {
        setPendingSource(null);
        setUploadError(
          parsed.error || 'Could not parse recognizable log entries from this file.'
        );
        return;
      }

      setPendingSource({
        fileName: file.name,
        fileSize: formatBytes(file.size),
        fileFormat: `.${ext.toUpperCase()}`,
        status: `Parsed ${parsed.entries.length} log entries locally — Ready to analyze`,
        isSampleData: false,
        rawEntries: parsed.entries,
      });
    };
    reader.onerror = () => {
      setPendingSource(null);
      setUploadError('Failed to read the file locally in your browser. Please try again.');
    };
    reader.readAsText(file);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileValidationAndRead(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileValidationAndRead(file);
    }
  };

  const handleLoadSampleLogs = (autoStart = false) => {
    setUploadError('');
    const sampleSizeBytes = SAMPLE_LOG_ENTRIES.reduce(
      (sum, entry) => sum + entry.rawLine.length + 1,
      0
    );
    setPendingSource({
      fileName: 'cybershield_demo_soc_logs.log',
      fileSize: formatBytes(sampleSizeBytes),
      fileFormat: 'SAMPLE LOGS',
      status: `${SAMPLE_LOG_ENTRIES.length} demonstration log entries loaded — Ready to analyze`,
      isSampleData: true,
      rawEntries: SAMPLE_LOG_ENTRIES,
    });

    if (autoStart) {
      setPendingAnalysisInput({
        entries: SAMPLE_LOG_ENTRIES,
        fileName: 'cybershield_demo_soc_logs.log',
        isSampleData: true,
      });
      setIsScanning(true);
    }
  };

  const handleStartAnalysis = () => {
    if (!pendingSource || pendingSource.rawEntries.length === 0) {
      setUploadError(
        'Please upload a supported log file (.log, .txt, .csv, .json) or click "LOAD SAMPLE LOGS" first.'
      );
      return;
    }
    setUploadError('');
    setPendingAnalysisInput({
      entries: pendingSource.rawEntries,
      fileName: pendingSource.fileName,
      isSampleData: pendingSource.isSampleData,
    });
    setIsScanning(true);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field !== 'level');
    }
  };

  const filteredEntries = useMemo(() => {
    if (!currentReport) return [];

    const q = searchQuery.trim().toLowerCase();
    const list = currentReport.entries.filter((entry) => {
      if (levelFilter !== 'ALL' && entry.level !== levelFilter) return false;
      if (categoryFilter !== 'ALL') {
        const matchesCat =
          entry.category === categoryFilter || entry.threatTags.includes(categoryFilter);
        if (!matchesCat) return false;
      }
      if (q) {
        const haystack =
          `${entry.timestamp} ${entry.level} ${entry.sourceIp} ${entry.username} ${entry.description} ${entry.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'level') {
        cmp = LEVEL_RANK[a.level] - LEVEL_RANK[b.level];
      } else if (sortField === 'sourceIp') {
        cmp = a.sourceIp.localeCompare(b.sourceIp);
      } else if (sortField === 'category') {
        cmp = a.category.localeCompare(b.category);
      } else {
        cmp = a.timestamp.localeCompare(b.timestamp);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [currentReport, levelFilter, categoryFilter, searchQuery, sortField, sortAsc]);

  const relatedEvents = useMemo(() => {
    if (!currentReport || !selectedEntry) return [];
    return currentReport.entries.filter(
      (e) =>
        e.id !== selectedEntry.id &&
        (e.sourceIp === selectedEntry.sourceIp || e.category === selectedEntry.category)
    );
  }, [currentReport, selectedEntry]);

  const handleViewHistoryRecord = (record: LogHistoryRecord) => {
    if (record.isSampleData) {
      const rebuilt = analyzeParsedLogs(SAMPLE_LOG_ENTRIES, record.fileName, true);
      setCurrentReport({
        ...rebuilt,
        id: record.id,
        analysisDate: record.analysisDate,
      });
      setViewingSummaryOnlyHistory(false);
    } else {
      setCurrentReport({
        ...record,
        entries: [],
      });
      setViewingSummaryOnlyHistory(true);
    }
    setSelectedEntry(null);
    setLevelFilter('ALL');
    setCategoryFilter('ALL');
    setSearchQuery('');
    window.setTimeout(() => {
      dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const getLevelBadgeClass = (level: LogLevel) => {
    if (level === 'CRITICAL') {
      return 'border-red-300 bg-red-50 text-[#EF4444] dark:border-red-500/35 dark:bg-red-500/15 dark:text-red-400';
    }
    if (level === 'ERROR') {
      return 'border-orange-300 bg-orange-50 text-orange-600 dark:border-orange-500/35 dark:bg-orange-500/15 dark:text-orange-400';
    }
    if (level === 'WARNING') {
      return 'border-amber-300 bg-amber-50 text-[#F59E0B] dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300';
    }
    return 'border-emerald-300 bg-emerald-50 text-[#10B981] dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300';
  };

  const getStatusBadgeClass = (status: AnalyzedLogEntry['securityStatus']) => {
    if (status === 'Threat') {
      return 'text-[#EF4444] font-semibold';
    }
    if (status === 'Suspicious') {
      return 'text-orange-600 dark:text-orange-400 font-semibold';
    }
    if (status === 'Warning') {
      return 'text-[#F59E0B] font-medium';
    }
    return 'text-[#10B981] font-medium';
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] pb-20 dark:bg-[#0B1026]">
      {/* Top Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-br from-[#F5F9FF] via-white to-[#EEF0FF] pt-10 pb-14 dark:border-indigo-500/20 dark:from-[#0B1026] dark:via-[#0F1735] dark:to-[#0B1026]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 15%, rgba(99, 91, 255, 0.1), transparent 45%), radial-gradient(circle at 82% 25%, rgba(0, 191, 166, 0.1), transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] transition-colors hover:border-[#635BFF] hover:text-[#635BFF] dark:border-white/10 dark:bg-[#111836] dark:text-slate-300 dark:hover:text-[#A78BFA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to CYBERSHIELD Home</span>
          </button>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#635BFF]/25 bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#635BFF] dark:bg-indigo-500/15 dark:text-[#A78BFA]">
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CYBERSHIELD · SOC Log Analytics & SIEM Demo</span>
              </div>
              <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#172554] dark:text-white">
                Intelligent Log Analyzer
              </h1>
              <p className="mt-3 text-base sm:text-lg text-[#64748B] dark:text-slate-300">
                Analyze system logs, identify suspicious activities, and detect potential security threats.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  uploadSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  window.setTimeout(() => fileInputRef.current?.click(), 250);
                }}
                className="aurora-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload Log File</span>
              </button>

              <button
                type="button"
                onClick={() => handleLoadSampleLogs(true)}
                disabled={isScanning}
                className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Analyze Sample Logs</span>
              </button>
            </div>
          </div>

          {/* 3 Feature Cards */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="aurora-card p-6">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-sm`}
                  >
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
        {/* Upload & Sample Loader Workspace */}
        <section
          ref={uploadSectionRef}
          aria-label="Log File Upload and Sample Data"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                Log Source Input
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
                Upload a local log file (.log, .txt, .csv, .json up to 5 MB) or load our 42-entry security demonstration dataset. All parsing runs locally in your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleLoadSampleLogs(false)}
              disabled={isScanning}
              className="aurora-btn-secondary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold disabled:opacity-60"
            >
              <FileSearch className="h-4 w-4" aria-hidden="true" />
              <span>LOAD SAMPLE LOGS</span>
            </button>
          </div>

          {/* Drag-and-Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`mt-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              isDragging
                ? 'border-[#635BFF] bg-[#EEF0FF] dark:bg-indigo-500/15'
                : 'border-[#E2E8F0] bg-[#F5F9FF] hover:border-[#635BFF]/60 dark:border-white/15 dark:bg-[#0B1026]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".log,.txt,.csv,.json"
              onChange={handleFileInputChange}
              className="hidden"
              aria-label="Upload log file"
            />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#38BDF8] text-white shadow-md">
              <Upload className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-base font-semibold text-[#172554] dark:text-white">
              Drag and drop your log file here
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 text-sm font-semibold text-[#635BFF] underline underline-offset-4 hover:text-[#00BFA6] dark:text-[#A78BFA]"
            >
              or Browse Files
            </button>
            <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
              Supported formats: .log, .txt, .csv, .json · Max size: 5 MB · Browser-local analysis only
            </p>
          </div>

          {/* Validation Error */}
          {uploadError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-[#EF4444] dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Uploaded / Loaded File Info Strip */}
          {pendingSource && (
            <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-emerald-300 bg-emerald-50/75 p-4 sm:grid-cols-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">File name</div>
                <div className="mt-0.5 flex items-center gap-1.5 font-mono-tech text-xs sm:text-sm font-semibold text-[#172554] dark:text-white truncate">
                  <FileCheck2 className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                  <span className="truncate">{pendingSource.fileName}</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">File size</div>
                <div className="mt-0.5 font-mono-tech text-xs sm:text-sm font-semibold text-[#172554] dark:text-white tabular-nums">
                  {pendingSource.fileSize}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">File format</div>
                <div className="mt-0.5 font-mono-tech text-xs sm:text-sm font-semibold text-[#635BFF] dark:text-[#A78BFA]">
                  {pendingSource.fileFormat}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">Upload status</div>
                <div className="mt-0.5 text-xs font-semibold text-[#10B981]">
                  {pendingSource.status}
                </div>
              </div>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
              <Info className="h-4 w-4 shrink-0 text-[#635BFF]" aria-hidden="true" />
              <span>
                Rule engine detects failed logins, 5-minute brute-force bursts, suspicious IPs, privilege escalation, and keyword-matched alerts.
              </span>
            </div>

            <button
              type="button"
              onClick={handleStartAnalysis}
              disabled={isScanning}
              className="aurora-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>ANALYZING LOGS...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>ANALYZE LOGS</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Animated 8-Stage Scanning Process */}
        {isScanning && pendingAnalysisInput && (
          <section aria-live="polite" className="aurora-card p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#635BFF] dark:bg-indigo-500/20 dark:text-[#A78BFA]">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
                    SCANNING IN PROGRESS · {pendingAnalysisInput.fileName}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#172554] dark:text-white">
                    {LOG_SCAN_STAGES[scanStageIndex]}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="text-xs text-[#64748B] dark:text-slate-400">Entries Processed</div>
                  <div className="font-mono-tech text-lg font-bold text-[#172554] dark:text-white tabular-nums">
                    {entriesProcessed} / {pendingAnalysisInput.entries.length}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#64748B] dark:text-slate-400">Completion</div>
                  <div className="font-mono-tech text-2xl font-bold text-[#635BFF] dark:text-[#A78BFA] tabular-nums">
                    {scanProgress}%
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-[#EEF0FF] dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#635BFF] via-[#38BDF8] to-[#00BFA6] transition-all duration-100"
                style={{ width: `${scanProgress}%` }}
              />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {LOG_SCAN_STAGES.map((stage, idx) => {
                const isDone = idx < scanStageIndex || scanProgress === 100;
                const isCurrent = idx === scanStageIndex && scanProgress < 100;
                return (
                  <div
                    key={stage}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                      isDone
                        ? 'border-emerald-300 bg-emerald-50 text-[#10B981] dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-300'
                        : isCurrent
                          ? 'border-[#635BFF] bg-[#EEF0FF] text-[#635BFF] dark:bg-indigo-500/15 dark:text-[#A78BFA]'
                          : 'border-[#E2E8F0] bg-[#F5F9FF] text-[#64748B] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-400'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : isCurrent ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                    ) : (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-current opacity-50" />
                    )}
                    <span className="truncate">
                      {idx + 1}. {stage}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Security Analytics Dashboard OR Detailed Entry Inspection */}
        {currentReport && !isScanning && (
          <div ref={dashboardRef} className="space-y-8">
            {selectedEntry ? (
              <LogEntryDetailView
                entry={selectedEntry}
                relatedEvents={relatedEvents}
                onBack={() => setSelectedEntry(null)}
                onSelectRelated={(rel) => setSelectedEntry(rel)}
              />
            ) : (
              <>
                <div className="aurora-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-bold text-[#635BFF] dark:text-[#A78BFA]">
                        SECURITY ANALYTICS DASHBOARD
                      </span>
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold ${
                          currentReport.overallStatus === 'CRITICAL'
                            ? 'border-red-300 bg-red-50 text-[#EF4444] dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-400'
                            : currentReport.overallStatus === 'ELEVATED'
                              ? 'border-amber-300 bg-amber-50 text-[#F59E0B] dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                              : 'border-emerald-300 bg-emerald-50 text-[#10B981] dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                        }`}
                      >
                        STATUS: {currentReport.overallStatus}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl font-bold text-[#172554] dark:text-white">
                      {currentReport.fileName}
                    </h2>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                      Analyzed {currentReport.analysisDate} ·{' '}
                      {currentReport.isSampleData
                        ? 'Demonstration Sample Dataset'
                        : 'User-Uploaded Local File'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadLogSecurityPdf(currentReport)}
                    className="aurora-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>DOWNLOAD SECURITY REPORT</span>
                  </button>
                </div>

                {/* 6 Stat Cards */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                  {[
                    {
                      label: 'Total Log Entries',
                      value: currentReport.stats.totalEntries,
                      color: 'text-[#172554] dark:text-white',
                    },
                    {
                      label: 'Successful Activities',
                      value: currentReport.stats.successfulActivities,
                      color: 'text-[#10B981]',
                    },
                    {
                      label: 'Warning Events',
                      value: currentReport.stats.warningEvents,
                      color: 'text-[#F59E0B]',
                    },
                    {
                      label: 'Failed Login Attempts',
                      value: currentReport.stats.failedLogins,
                      color: 'text-orange-600 dark:text-orange-400',
                    },
                    {
                      label: 'Critical Events',
                      value: currentReport.stats.criticalEvents,
                      color: 'text-[#EF4444]',
                    },
                    {
                      label: 'Threats Detected',
                      value: currentReport.stats.threatsDetected,
                      color: 'text-[#635BFF] dark:text-[#A78BFA]',
                    },
                  ].map((stat) => (
                    <div key={stat.label} className="aurora-card p-5">
                      <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                        {stat.label}
                      </div>
                      <div
                        className={`mt-2 font-display text-3xl font-bold tabular-nums ${stat.color}`}
                      >
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 Interactive Recharts Visualizations */}
                <LogChartsSection report={currentReport} />

                {/* Log Entries Table */}
                <section className="aurora-card p-6 sm:p-8">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                        Analyzed Log Entries
                      </h3>
                      <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                        Click any row to inspect the complete raw log entry, detection explanation, and related security events.
                      </p>
                    </div>

                    <div className="relative w-full lg:w-80">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search IP, username, description, level..."
                        aria-label="Search analyzed log entries"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] py-2.5 pr-3.5 pl-10 text-sm text-[#172554] placeholder:text-[#64748B] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                      />
                    </div>
                  </div>

                  {viewingSummaryOnlyHistory ? (
                    <div className="mt-6 rounded-xl border border-[#635BFF]/25 bg-[#EEF0FF]/70 p-5 text-sm text-[#172554] dark:bg-indigo-500/10 dark:text-slate-300">
                      <p className="font-semibold text-[#172554] dark:text-white">
                        Historical Summary View (Privacy-Protected Storage)
                      </p>
                      <p className="mt-1">
                        For privacy, CYBERSHIELD does not store raw contents of your uploaded log files in browser localStorage. All computed statistics, charts, threat findings, and recommendations from this scan are shown above and below. Re-upload the log file if you need row-by-row raw entry inspection.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mt-5 flex flex-col gap-3 border-y border-[#E2E8F0] py-4 dark:border-white/10">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400 mr-1">
                            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Level:</span>
                          </span>
                          {(
                            [
                              { id: 'ALL', label: 'All Events' },
                              { id: 'INFO', label: 'INFO' },
                              { id: 'WARNING', label: 'WARNING' },
                              { id: 'ERROR', label: 'ERROR' },
                              { id: 'CRITICAL', label: 'CRITICAL' },
                            ] as const
                          ).map((lvl) => (
                            <button
                              key={lvl.id}
                              type="button"
                              onClick={() => setLevelFilter(lvl.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                levelFilter === lvl.id
                                  ? 'bg-[#635BFF] text-white'
                                  : 'bg-[#F5F9FF] text-[#64748B] hover:text-[#172554] dark:bg-[#0B1026] dark:text-slate-300 dark:hover:text-white'
                              }`}
                            >
                              {lvl.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mr-1">
                            Threat Filter:
                          </span>
                          {(
                            [
                              'ALL',
                              'Failed Login',
                              'Brute Force',
                              'Suspicious IP',
                              'Privilege Escalation',
                              'Malware Alert',
                            ] as const
                          ).map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setCategoryFilter(cat)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                categoryFilter === cat
                                  ? 'bg-[#00BFA6] text-white'
                                  : 'bg-[#F5F9FF] text-[#64748B] hover:text-[#172554] dark:bg-[#0B1026] dark:text-slate-300 dark:hover:text-white'
                              }`}
                            >
                              {cat === 'ALL' ? 'All Categories' : cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] dark:border-white/10 dark:text-slate-400">
                              <th className="py-3 pr-3">
                                <button
                                  type="button"
                                  onClick={() => handleSort('timestamp')}
                                  className="inline-flex items-center gap-1 hover:text-[#635BFF]"
                                >
                                  <span>Timestamp</span>
                                  <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </th>
                              <th className="py-3 px-3">
                                <button
                                  type="button"
                                  onClick={() => handleSort('level')}
                                  className="inline-flex items-center gap-1 hover:text-[#635BFF]"
                                >
                                  <span>Log Level</span>
                                  <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </th>
                              <th className="py-3 px-3">
                                <button
                                  type="button"
                                  onClick={() => handleSort('sourceIp')}
                                  className="inline-flex items-center gap-1 hover:text-[#635BFF]"
                                >
                                  <span>Source IP</span>
                                  <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </th>
                              <th className="py-3 px-3">Username</th>
                              <th className="py-3 px-3">Event Description</th>
                              <th className="py-3 px-3">
                                <button
                                  type="button"
                                  onClick={() => handleSort('category')}
                                  className="inline-flex items-center gap-1 hover:text-[#635BFF]"
                                >
                                  <span>Category</span>
                                  <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </th>
                              <th className="py-3 pl-3 text-right">Security Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0] dark:divide-white/10">
                            {filteredEntries.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={7}
                                  className="py-8 text-center text-sm text-[#64748B] dark:text-slate-400"
                                >
                                  No log entries match your current filter or search query.
                                </td>
                              </tr>
                            ) : (
                              filteredEntries.map((entry) => (
                                <tr
                                  key={entry.id}
                                  onClick={() => setSelectedEntry(entry)}
                                  className="cursor-pointer transition-colors hover:bg-[#F5F9FF] dark:hover:bg-white/[0.04]"
                                >
                                  <td className="py-3 pr-3 font-mono-tech text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap tabular-nums">
                                    {entry.timestamp}
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap">
                                    <span
                                      className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${getLevelBadgeClass(
                                        entry.level
                                      )}`}
                                    >
                                      {entry.level}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 font-mono-tech text-xs font-semibold text-[#635BFF] dark:text-[#38BDF8] whitespace-nowrap">
                                    {entry.sourceIp}
                                  </td>
                                  <td className="py-3 px-3 font-mono-tech text-xs text-[#172554] dark:text-slate-200 whitespace-nowrap">
                                    {entry.username}
                                  </td>
                                  <td className="py-3 px-3 text-xs sm:text-sm text-[#172554] dark:text-white max-w-md">
                                    <div className="line-clamp-2">{entry.description}</div>
                                  </td>
                                  <td className="py-3 px-3 text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                                    {entry.category}
                                  </td>
                                  <td
                                    className={`py-3 pl-3 text-right text-xs whitespace-nowrap ${getStatusBadgeClass(
                                      entry.securityStatus
                                    )}`}
                                  >
                                    {entry.securityStatus}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      <div className="mt-3 text-xs text-[#64748B] dark:text-slate-400">
                        Showing {filteredEntries.length} of {currentReport.entries.length} entries
                      </div>
                    </>
                  )}
                </section>

                {/* Threat Detection Report & Security Recommendations */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <section className="aurora-card lg:col-span-8 p-6 sm:p-8">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-bold text-[#EF4444]">
                          <AlertOctagon className="h-4 w-4" aria-hidden="true" />
                          <span>THREAT DETECTION REPORT</span>
                        </div>
                        <h3 className="mt-1 font-display text-xl font-bold text-[#172554] dark:text-white">
                          Simulated Rule & Heuristic Findings ({currentReport.threats.length})
                        </h3>
                      </div>

                      {currentReport.suspiciousIps.length > 0 && (
                        <div className="text-xs text-[#64748B] dark:text-slate-400">
                          Flagged IPs:{' '}
                          <span className="font-mono-tech font-semibold text-[#635BFF] dark:text-[#38BDF8]">
                            {currentReport.suspiciousIps.join(', ')}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="mt-2 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 py-2.5 text-xs text-[#64748B] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-400">
                      Demonstration Note: Findings below are generated via client-side pattern and keyword heuristics (e.g., 5+ failed logins within 5 minutes, privilege escalation terms, and alert keywords). Treat them as simulated indicators for triage rather than confirmed live intrusions or full EDR binary inspection.
                    </p>

                    {currentReport.threats.length === 0 ? (
                      <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-[#10B981] dark:border-emerald-500/30 dark:bg-emerald-500/10">
                        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>No brute-force bursts, privilege escalation, or malware keyword indicators were triggered in this dataset.</span>
                      </div>
                    ) : (
                      <div className="mt-5 space-y-4">
                        {currentReport.threats.map((threat) => (
                          <div
                            key={threat.id}
                            className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-white/10 dark:bg-[#0B1026]"
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <div className="text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
                                  {threat.category}
                                </div>
                                <h4 className="mt-0.5 font-display text-base font-bold text-[#172554] dark:text-white">
                                  {threat.name}
                                </h4>
                              </div>
                              <span
                                className={`inline-flex shrink-0 items-center gap-1 self-start rounded-lg border px-2.5 py-1 text-xs font-bold ${
                                  threat.severity === 'CRITICAL'
                                    ? 'border-red-300 bg-red-50 text-[#EF4444] dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-400'
                                    : threat.severity === 'HIGH'
                                      ? 'border-orange-300 bg-orange-50 text-orange-600 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-400'
                                      : 'border-amber-300 bg-amber-50 text-[#F59E0B] dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                                }`}
                              >
                                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Severity: {threat.severity}</span>
                              </span>
                            </div>

                            <div className="mt-3 grid grid-cols-1 gap-2 border-y border-[#E2E8F0] py-2.5 text-xs sm:grid-cols-3 dark:border-white/10">
                              <div>
                                <span className="text-[#64748B] dark:text-slate-400">Source IP: </span>
                                <span className="font-mono-tech font-semibold text-[#172554] dark:text-white">
                                  {threat.sourceIp}
                                </span>
                              </div>
                              <div>
                                <span className="text-[#64748B] dark:text-slate-400">Detection Time: </span>
                                <span className="font-mono-tech font-semibold text-[#172554] dark:text-white">
                                  {threat.detectionTime}
                                </span>
                              </div>
                              <div>
                                <span className="text-[#64748B] dark:text-slate-400">Related Events: </span>
                                <span className="font-mono-tech font-semibold text-[#172554] dark:text-white tabular-nums">
                                  {threat.relatedEventCount}
                                </span>
                              </div>
                            </div>

                            <p className="mt-3 text-sm text-[#172554]/90 dark:text-slate-200">
                              <strong className="font-semibold text-[#172554] dark:text-white">
                                Explanation:{' '}
                              </strong>
                              {threat.explanation}
                            </p>
                            <p className="mt-2 text-sm text-[#10B981]">
                              <strong className="font-semibold">Recommended Action: </strong>
                              {threat.recommendation}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="aurora-card lg:col-span-4 p-6 sm:p-8">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#00BFA6]">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>REMEDIATION PLAYBOOK</span>
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#172554] dark:text-white">
                      Security Recommendations
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                      Actionable hardening steps prioritized from the analyzed events.
                    </p>

                    <ul className="mt-5 space-y-3">
                      {currentReport.recommendations.map((rec, idx) => (
                        <li
                          key={rec}
                          className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-3.5 text-sm text-[#172554]/90 dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-200"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EEF0FF] text-xs font-bold text-[#635BFF] dark:bg-indigo-500/20 dark:text-[#A78BFA]">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </>
            )}
          </div>
        )}

        {/* Scan History Section (localStorage) */}
        <section
          aria-label="Log Analysis Scan History"
          className="aurora-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#635BFF] dark:bg-indigo-500/20 dark:text-[#A78BFA]">
                <History className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                  Scan History
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Recent log analysis summaries saved locally in your browser (raw uploaded log payloads are never persisted).
                </p>
              </div>
            </div>

            {history.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#EF4444] transition-colors hover:bg-red-100 dark:border-red-500/35 dark:bg-red-500/10 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All History</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="mt-5 text-sm text-[#64748B] dark:text-slate-400">
              No previous log scans recorded yet. Upload a log file or analyze the sample dataset to populate history.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] dark:border-white/10 dark:text-slate-400">
                    <th className="py-3 pr-3">File Name</th>
                    <th className="py-3 px-3">Scan Date</th>
                    <th className="py-3 px-3">Total Entries</th>
                    <th className="py-3 px-3">Threats Detected</th>
                    <th className="py-3 px-3">Overall Status</th>
                    <th className="py-3 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-white/10">
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-3 font-mono-tech text-xs font-semibold text-[#172554] dark:text-white">
                        {item.fileName}
                      </td>
                      <td className="py-3 px-3 text-xs text-[#64748B] dark:text-slate-400">
                        {item.analysisDate}
                      </td>
                      <td className="py-3 px-3 font-mono-tech text-xs text-[#172554] dark:text-white tabular-nums">
                        {item.stats.totalEntries}
                      </td>
                      <td className="py-3 px-3 font-mono-tech text-xs font-bold text-[#635BFF] dark:text-[#A78BFA] tabular-nums">
                        {item.stats.threatsDetected}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${
                            item.overallStatus === 'CRITICAL'
                              ? 'border-red-300 bg-red-50 text-[#EF4444] dark:border-red-500/35 dark:bg-red-500/15 dark:text-red-400'
                              : item.overallStatus === 'ELEVATED'
                                ? 'border-amber-300 bg-amber-50 text-[#F59E0B] dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300'
                                : 'border-emerald-300 bg-emerald-50 text-[#10B981] dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                          }`}
                        >
                          {item.overallStatus}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewHistoryRecord(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#635BFF]/30 bg-[#EEF0FF] px-2.5 py-1.5 text-xs font-semibold text-[#635BFF] hover:bg-[#635BFF] hover:text-white dark:bg-indigo-500/15 dark:text-[#A78BFA]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Report</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHistory(item.id)}
                            aria-label={`Delete scan history for ${item.fileName}`}
                            className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:border-red-400 hover:text-[#EF4444] dark:border-white/10 dark:text-slate-400 dark:hover:text-red-400"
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
      </div>
    </div>
  );
}
