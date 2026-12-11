import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Inbox,
  Link2,
  Loader2,
  Mail,
  MailCheck,
  Paperclip,
  Power,
  Radar,
  ScanSearch,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  SAMPLE_INBOX_EMAILS,
  SCANNING_STAGES,
  type SampleEmail,
} from '../../data/phishingSampleData';
import {
  analyzeEmailWithRules,
  type EmailAnalysisResult,
  type ThreatClassification,
} from '../../utils/phishingRules';
import { ConnectGmailModal } from './ConnectGmailModal';
import { DetailedEmailReport } from './DetailedEmailReport';
import { ManualEmailScanner } from './ManualEmailScanner';

interface PhishingDetectionPageProps {
  onBackHome: () => void;
}

type ActiveTab = 'gmail' | 'manual';
type GmailSubView = 'inbox' | 'scanning' | 'dashboard' | 'report';
type FilterOption = 'ALL' | ThreatClassification;

const STORAGE_KEY_EMAIL = 'cybershield_demo_gmail';
const STORAGE_KEY_SCANNED = 'cybershield_demo_scanned';

const FEATURE_CARDS = [
  {
    title: 'Email Threat Detection',
    description:
      'Inspects message tone, urgency cues, password/OTP lures, and suspicious attachment patterns.',
    icon: ShieldAlert,
    gradient: 'from-rose-500 to-pink-500',
  },
  {
    title: 'Malicious URL Detection',
    description:
      'Flags shortened redirects, insecure HTTP endpoints, risky domains, and deceptive login links.',
    icon: Link2,
    gradient: 'from-[#635BFF] to-[#38BDF8]',
  },
  {
    title: 'Sender Verification',
    description:
      'Detects lookalike typosquatted domains, unknown senders, and mismatched brand claims.',
    icon: UserCheck,
    gradient: 'from-[#00BFA6] to-emerald-500',
  },
];

export function PhishingDetectionPage({
  onBackHome,
}: PhishingDetectionPageProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('gmail');
  const [connectModalOpen, setConnectModalOpen] = useState(false);

  const [connectedEmail, setConnectedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_EMAIL);
    } catch {
      return null;
    }
  });

  const [hasScanned, setHasScanned] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_SCANNED) === 'true';
    } catch {
      return false;
    }
  });

  const [gmailView, setGmailView] = useState<GmailSubView>(() =>
    hasScanned && connectedEmail ? 'dashboard' : 'inbox'
  );

  const [selectedInboxEmail, setSelectedInboxEmail] = useState<SampleEmail>(
    SAMPLE_INBOX_EMAILS[0]
  );

  // Scanning animation state
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStageIndex, setScanStageIndex] = useState(0);

  // Dashboard filters & report selection
  const [filterStatus, setFilterStatus] = useState<FilterOption>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReport, setActiveReport] = useState<EmailAnalysisResult | null>(
    null
  );

  // Compute deterministic rule-based scan results for all 15 sample emails
  const scanResults = useMemo<EmailAnalysisResult[]>(() => {
    if (!connectedEmail || !hasScanned) return [];
    return SAMPLE_INBOX_EMAILS.map((email) => analyzeEmailWithRules(email));
  }, [connectedEmail, hasScanned]);

  const stats = useMemo(() => {
    const total = scanResults.length;
    const safe = scanResults.filter((r) => r.classification === 'SAFE').length;
    const suspicious = scanResults.filter(
      (r) => r.classification === 'SUSPICIOUS'
    ).length;
    const phishing = scanResults.filter(
      (r) => r.classification === 'PHISHING'
    ).length;
    return { total, safe, suspicious, phishing };
  }, [scanResults]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scanResults.filter((item) => {
      const matchesFilter =
        filterStatus === 'ALL' || item.classification === filterStatus;
      const matchesSearch =
        !q ||
        item.email.subject.toLowerCase().includes(q) ||
        item.email.senderName.toLowerCase().includes(q) ||
        item.email.senderEmail.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [scanResults, filterStatus, searchQuery]);

  // Run animated 7-stage scan timer when gmailView === 'scanning'
  useEffect(() => {
    if (gmailView !== 'scanning') return;

    setScanProgress(4);
    setScanStageIndex(0);

    const totalDuration = 3100;
    const stepMs = 50;
    let elapsed = 0;

    const interval = window.setInterval(() => {
      elapsed += stepMs;
      const pct = Math.min(100, Math.round((elapsed / totalDuration) * 100));
      setScanProgress(pct);

      const stageIdx = Math.min(
        SCANNING_STAGES.length - 1,
        Math.floor((pct / 100) * SCANNING_STAGES.length)
      );
      setScanStageIndex(stageIdx);

      if (elapsed >= totalDuration) {
        window.clearInterval(interval);
        setHasScanned(true);
        try {
          localStorage.setItem(STORAGE_KEY_SCANNED, 'true');
        } catch {
          // ignore storage unavailability
        }
        setGmailView('dashboard');
      }
    }, stepMs);

    return () => window.clearInterval(interval);
  }, [gmailView]);

  const handleConnectSuccess = (email: string) => {
    setConnectedEmail(email);
    setHasScanned(false);
    setActiveReport(null);
    setGmailView('inbox');
    setActiveTab('gmail');
    setConnectModalOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY_EMAIL, email);
      localStorage.removeItem(STORAGE_KEY_SCANNED);
    } catch {
      // ignore storage unavailability
    }
  };

  const handleDisconnect = () => {
    setConnectedEmail(null);
    setHasScanned(false);
    setActiveReport(null);
    setGmailView('inbox');
    setFilterStatus('ALL');
    setSearchQuery('');
    try {
      localStorage.removeItem(STORAGE_KEY_EMAIL);
      localStorage.removeItem(STORAGE_KEY_SCANNED);
    } catch {
      // ignore storage unavailability
    }
  };

  const handleStartScan = () => {
    setActiveTab('gmail');
    setActiveReport(null);
    setGmailView('scanning');
  };

  const handleOpenReport = (result: EmailAnalysisResult) => {
    setActiveReport(result);
    setGmailView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="min-h-[calc(100vh-76px)] bg-gradient-to-b from-[#F5F9FF] via-white to-[#EEF0FF]/60 py-10 sm:py-14 dark:from-[#0B1026] dark:via-[#0F1735] dark:to-[#0B1026]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb + Academic Demo Notice */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] transition-colors hover:text-[#635BFF] dark:text-slate-300 dark:hover:text-[#A78BFA]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to CYBERSHIELD Home</span>
          </button>

          <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
            Academic Project Demo · Sample Inbox & Rule-Based Detection Engine
          </span>
        </div>

        {/* Dedicated Page Hero Header */}
        <div className="aurora-card mt-6 p-6 sm:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold tracking-wide text-[#635BFF] dark:text-[#A78BFA]">
                CYBERSHIELD Security Service · Module 01
              </p>
              <h1
                className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172554] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                AI-Powered Phishing Detection
              </h1>
              <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#64748B] dark:text-slate-300">
                Protect your inbox from phishing attacks, fraudulent emails, and malicious links.
              </p>

              {/* Two Required Primary Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    if (connectedEmail) {
                      setActiveTab('gmail');
                    } else {
                      setConnectModalOpen(true);
                    }
                  }}
                  className="aurora-btn-primary inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold"
                >
                  <MailCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{connectedEmail ? 'Gmail Demo Connected' : 'Connect Gmail'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('manual')}
                  className={`inline-flex items-center gap-2 rounded-xl border px-6 py-3.5 text-sm font-semibold transition-all ${
                    activeTab === 'manual'
                      ? 'border-[#00BFA6] bg-teal-50 text-[#00BFA6] dark:bg-teal-500/15 dark:text-teal-300'
                      : 'aurora-btn-secondary'
                  }`}
                >
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                  <span>Scan Email Manually</span>
                </button>
              </div>
            </div>

            {/* Mode Switcher Summary on Right */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-white/10 dark:bg-[#0B1026] lg:w-80">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Active Inspection Workspace
              </div>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#EEF0FF] p-1 dark:bg-[#111836]">
                <button
                  type="button"
                  onClick={() => setActiveTab('gmail')}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'gmail'
                      ? 'bg-[#635BFF] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  Sample Inbox
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('manual')}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'manual'
                      ? 'bg-[#635BFF] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  Manual Scanner
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-300">
                {activeTab === 'gmail'
                  ? connectedEmail
                    ? `Demo inbox active for ${connectedEmail} (15 sample emails).`
                    : 'Connect a sample Gmail address to load the 15-email demonstration inbox.'
                  : 'Test any custom sender, subject, and body against 8 phishing rules.'}
              </p>
            </div>
          </div>

          {/* Three Feature Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 border-t border-[#E2E8F0] pt-8 dark:border-white/10">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF]/80 p-5 dark:border-white/10 dark:bg-[#0B1026]/80"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-sm`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h2 className="font-display text-base font-bold text-[#172554] dark:text-white">
                      {card.title}
                    </h2>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* MAIN WORKSPACE CONTENT */}
        <div className="mt-8">
          {activeTab === 'manual' ? (
            <ManualEmailScanner />
          ) : !connectedEmail ? (
            /* Not Yet Connected Prompt */
            <div className="rounded-[18px] border border-dashed border-[#635BFF]/35 bg-white p-10 text-center shadow-sm dark:bg-[#111836]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-md">
                <Inbox className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-[#172554] dark:text-white">
                Connect Your Demo Gmail Inbox
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base text-[#64748B] dark:text-slate-300">
                Click <strong className="text-[#172554] dark:text-white">Connect Gmail</strong> to load 15 realistic sample emails (safe, suspicious, and phishing) and run the automated security scanner.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setConnectModalOpen(true)}
                  className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Connect Gmail</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('manual')}
                  className="aurora-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  <span>Or Scan Email Manually</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* DEMO CONNECTION STATUS BAR */}
              <div className="flex flex-col gap-4 rounded-[18px] border border-[#00BFA6]/35 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:bg-[#111836]">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full bg-[#10B981]"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-bold tracking-wider uppercase text-[#10B981]">
                      DEMO CONNECTION
                    </span>
                  </div>

                  <div className="h-4 w-px bg-[#E2E8F0] dark:bg-white/15 hidden sm:block" />

                  <div className="text-sm text-[#172554] dark:text-slate-200">
                    <span className="text-[#64748B] dark:text-slate-400">
                      Connected Account:{' '}
                    </span>
                    <strong className="font-mono-tech text-[#172554] dark:text-white">
                      {connectedEmail}
                    </strong>
                  </div>

                  <div className="h-4 w-px bg-[#E2E8F0] dark:bg-white/15 hidden md:block" />

                  <div className="text-sm text-[#172554] dark:text-slate-200">
                    <span className="text-[#64748B] dark:text-slate-400">
                      Status:{' '}
                    </span>
                    <strong className="text-[#10B981]">
                      Connected (Demo Mode)
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {hasScanned && gmailView !== 'scanning' && (
                    <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#EEF0FF] p-1 dark:border-white/10 dark:bg-[#0B1026]">
                      <button
                        type="button"
                        onClick={() => setGmailView('inbox')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          gmailView === 'inbox'
                            ? 'bg-[#635BFF] text-white shadow-sm'
                            : 'text-[#64748B] dark:text-slate-300'
                        }`}
                      >
                        Sample Inbox
                      </button>
                      <button
                        type="button"
                        onClick={() => setGmailView('dashboard')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          gmailView === 'dashboard' || gmailView === 'report'
                            ? 'bg-[#635BFF] text-white shadow-sm'
                            : 'text-[#64748B] dark:text-slate-300'
                        }`}
                      >
                        Security Dashboard
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-[#EF4444] transition-colors hover:bg-red-100 dark:border-red-500/35 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20"
                  >
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Disconnect</span>
                  </button>
                </div>
              </div>

              {/* VIEW 1: SAMPLE GMAIL INBOX */}
              {gmailView === 'inbox' && (
                <div className="aurora-card overflow-hidden">
                  {/* Inbox Toolbar */}
                  <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                        Sample Gmail Inbox ({SAMPLE_INBOX_EMAILS.length} Messages)
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                        Simulated inbox messages for academic phishing detection demonstration. Click any message to preview or run a full security scan.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleStartScan}
                      className="aurora-btn-primary inline-flex items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-bold whitespace-nowrap"
                    >
                      <Radar className="h-4 w-4" aria-hidden="true" />
                      <span>SCAN ALL EMAILS</span>
                    </button>
                  </div>

                  {/* Two-Pane Gmail-Style Layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Email List */}
                    <div className="lg:col-span-5 max-h-[560px] overflow-y-auto divide-y divide-[#E2E8F0] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] dark:divide-white/10 dark:border-white/10">
                      {SAMPLE_INBOX_EMAILS.map((email) => {
                        const isSelected = selectedInboxEmail.id === email.id;
                        return (
                          <button
                            key={email.id}
                            type="button"
                            onClick={() => setSelectedInboxEmail(email)}
                            className={`w-full p-4 text-left transition-colors ${
                              isSelected
                                ? 'bg-[#EEF0FF] dark:bg-indigo-500/15'
                                : 'hover:bg-[#F5F9FF] dark:hover:bg-white/[0.03]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#172554] dark:text-white truncate">
                                {email.senderName}
                              </span>
                              <span className="shrink-0 text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                                {email.date.split('·')[0].trim()}
                              </span>
                            </div>
                            <div className="mt-1 text-xs font-semibold text-[#172554]/85 dark:text-slate-200 truncate">
                              {email.subject}
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2">
                              <span className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                                {email.preview}
                              </span>
                              {email.attachment && (
                                <Paperclip
                                  className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]"
                                  aria-label="Has attachment"
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Email Reader Pane */}
                    <div className="lg:col-span-7 p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4 dark:border-white/10">
                        <div>
                          <h3 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                            {selectedInboxEmail.subject}
                          </h3>
                          <div className="mt-2 text-sm text-[#172554] dark:text-slate-200">
                            <span className="font-semibold">
                              {selectedInboxEmail.senderName}
                            </span>{' '}
                            <span className="font-mono-tech text-xs text-[#64748B] dark:text-slate-400">
                              &lt;{selectedInboxEmail.senderEmail}&gt;
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                          {selectedInboxEmail.date}
                        </span>
                      </div>

                      {selectedInboxEmail.attachment && (
                        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-300">
                          <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Attachment: {selectedInboxEmail.attachment}</span>
                        </div>
                      )}

                      <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#172554]/90 dark:text-slate-200">
                        {selectedInboxEmail.content}
                      </div>

                      {selectedInboxEmail.urls.length > 0 && (
                        <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-white/10 dark:bg-[#0B1026]">
                          <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                            Links Present in Sample Email (Unverified Preview)
                          </div>
                          <ul className="mt-2 space-y-1.5">
                            {selectedInboxEmail.urls.map((url) => (
                              <li
                                key={url}
                                className="font-mono-tech text-xs text-[#635BFF] dark:text-[#38BDF8] break-all"
                              >
                                {url}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW 2: ANIMATED 7-STAGE SCANNING PROGRESS */}
              {gmailView === 'scanning' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="aurora-card p-6 sm:p-10"
                >
                  <div className="mx-auto max-w-2xl">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#635BFF] dark:bg-indigo-500/20 dark:text-[#A78BFA]">
                          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                        </span>
                        <div>
                          <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                            Scanning Sample Inbox...
                          </h2>
                          <p className="text-xs text-[#64748B] dark:text-slate-400">
                            Evaluating {SAMPLE_INBOX_EMAILS.length} messages across 8 rule-based phishing heuristics
                          </p>
                        </div>
                      </div>
                      <span className="font-display text-2xl font-bold text-[#635BFF] dark:text-[#A78BFA] tabular-nums">
                        {scanProgress}%
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-6 h-3 w-full overflow-hidden rounded-full bg-[#EEF0FF] dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#635BFF] via-[#38BDF8] to-[#00BFA6] transition-all duration-75"
                        style={{ width: `${scanProgress}%` }}
                      />
                    </div>

                    {/* 7 Scanning Stages */}
                    <ol className="mt-7 space-y-2.5">
                      {SCANNING_STAGES.map((stage, index) => {
                        const isDone = index < scanStageIndex || scanProgress === 100;
                        const isCurrent = index === scanStageIndex && scanProgress < 100;

                        return (
                          <li
                            key={stage}
                            className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm transition-colors ${
                              isCurrent
                                ? 'border-[#635BFF]/50 bg-[#EEF0FF] text-[#172554] dark:bg-indigo-500/15 dark:text-white'
                                : isDone
                                  ? 'border-emerald-300 bg-emerald-50/70 text-[#10B981] dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300'
                                  : 'border-[#E2E8F0] bg-[#F5F9FF] text-[#64748B] dark:border-white/5 dark:bg-[#0B1026] dark:text-slate-500'
                            }`}
                          >
                            <span className="flex items-center gap-3 font-medium">
                              <span className="font-mono-tech text-xs tabular-nums">
                                0{index + 1}.
                              </span>
                              <span>{stage}</span>
                            </span>
                            <span className="text-xs font-semibold">
                              {isDone ? (
                                <CheckCircle2
                                  className="h-4 w-4 text-[#10B981]"
                                  aria-label="Completed"
                                />
                              ) : isCurrent ? (
                                <Loader2
                                  className="h-4 w-4 animate-spin text-[#635BFF]"
                                  aria-label="Running"
                                />
                              ) : (
                                'Pending'
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              )}

              {/* VIEW 3: SECURITY DASHBOARD */}
              {gmailView === 'dashboard' && (
                <div className="space-y-6">
                  {/* Four Statistic Cards */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="aurora-card p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                          Total Emails Scanned
                        </span>
                        <Mail className="h-5 w-5 text-[#635BFF]" aria-hidden="true" />
                      </div>
                      <div className="mt-3 font-display text-3xl font-bold text-[#172554] dark:text-white tabular-nums">
                        {stats.total}
                      </div>
                      <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                        Sample inbox dataset analyzed
                      </p>
                    </div>

                    <div className="aurora-card p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                          Safe Emails
                        </span>
                        <ShieldCheck className="h-5 w-5 text-[#10B981]" aria-hidden="true" />
                      </div>
                      <div className="mt-3 font-display text-3xl font-bold text-[#10B981] tabular-nums">
                        {stats.safe}
                      </div>
                      <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                        Low risk · Trusted patterns
                      </p>
                    </div>

                    <div className="aurora-card p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                          Suspicious Emails
                        </span>
                        <AlertTriangle className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
                      </div>
                      <div className="mt-3 font-display text-3xl font-bold text-[#F59E0B] tabular-nums">
                        {stats.suspicious}
                      </div>
                      <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                        Medium risk · Review carefully
                      </p>
                    </div>

                    <div className="aurora-card p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                          Phishing Emails
                        </span>
                        <AlertOctagon className="h-5 w-5 text-[#EF4444]" aria-hidden="true" />
                      </div>
                      <div className="mt-3 font-display text-3xl font-bold text-[#EF4444] tabular-nums">
                        {stats.phishing}
                      </div>
                      <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                        High risk · Critical threats
                      </p>
                    </div>
                  </div>

                  {/* Results Table Container */}
                  <div className="aurora-card overflow-hidden">
                    <div className="flex flex-col gap-4 border-b border-[#E2E8F0] p-5 lg:flex-row lg:items-center lg:justify-between dark:border-white/10">
                      <div className="flex flex-wrap items-center gap-2">
                        {(
                          [
                            { id: 'ALL', label: `All Emails (${stats.total})` },
                            { id: 'SAFE', label: `Safe (${stats.safe})` },
                            { id: 'SUSPICIOUS', label: `Suspicious (${stats.suspicious})` },
                            { id: 'PHISHING', label: `Phishing (${stats.phishing})` },
                          ] as const
                        ).map((tab) => {
                          const isSelected = filterStatus === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setFilterStatus(tab.id)}
                              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                                isSelected
                                  ? 'bg-[#635BFF] text-white shadow-sm'
                                  : 'border border-[#E2E8F0] bg-[#F5F9FF] text-[#64748B] hover:border-[#635BFF] hover:text-[#172554] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-300 dark:hover:text-white'
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="relative flex-1 sm:w-64 sm:flex-initial">
                          <Search
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search subject or sender..."
                            aria-label="Search scanned emails by subject or sender"
                            className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] pl-9 pr-3 text-sm text-[#172554] placeholder:text-[#64748B] focus:border-[#635BFF] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleStartScan}
                          className="aurora-btn-secondary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold whitespace-nowrap"
                        >
                          <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Re-Scan</span>
                        </button>
                      </div>
                    </div>

                    {/* Email Results Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E2E8F0] bg-[#F5F9FF] text-xs font-semibold text-[#64748B] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-400">
                            <th className="py-3.5 px-5">Email Subject</th>
                            <th className="py-3.5 px-4">Sender</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Date</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Risk Score</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                            <th className="py-3.5 px-5 text-right whitespace-nowrap">
                              View Report
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] text-sm dark:divide-white/10">
                          {filteredResults.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-10 px-5 text-center text-sm text-[#64748B] dark:text-slate-400"
                              >
                                No scanned emails match your current filter or search query.
                              </td>
                            </tr>
                          ) : (
                            filteredResults.map((res) => {
                              const statusColor =
                                res.classification === 'PHISHING'
                                  ? 'text-[#EF4444]'
                                  : res.classification === 'SUSPICIOUS'
                                    ? 'text-[#F59E0B]'
                                    : 'text-[#10B981]';

                              const barColor =
                                res.classification === 'PHISHING'
                                  ? 'bg-[#EF4444]'
                                  : res.classification === 'SUSPICIOUS'
                                    ? 'bg-[#F59E0B]'
                                    : 'bg-[#10B981]';

                              const StatusBadgeIcon =
                                res.classification === 'PHISHING'
                                  ? AlertOctagon
                                  : res.classification === 'SUSPICIOUS'
                                    ? AlertTriangle
                                    : ShieldCheck;

                              return (
                                <tr
                                  key={res.email.id}
                                  className="transition-colors hover:bg-[#F5F9FF] dark:hover:bg-white/[0.03]"
                                >
                                  <td className="py-3.5 px-5 font-semibold text-[#172554] dark:text-white max-w-[300px]">
                                    <div className="truncate">{res.email.subject}</div>
                                  </td>
                                  <td className="py-3.5 px-4 max-w-[230px]">
                                    <div className="text-[#172554] dark:text-slate-200 font-medium truncate">
                                      {res.email.senderName}
                                    </div>
                                    <div className="font-mono-tech text-xs text-[#64748B] dark:text-slate-400 truncate">
                                      {res.email.senderEmail}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap tabular-nums">
                                    {res.email.date.split('·')[0].trim()}
                                  </td>
                                  <td className="py-3.5 px-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2.5">
                                      <div className="h-2 w-16 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                        <div
                                          className={`h-full rounded-full ${barColor}`}
                                          style={{ width: `${res.riskScore}%` }}
                                        />
                                      </div>
                                      <span
                                        className={`font-mono-tech text-xs font-bold tabular-nums ${statusColor}`}
                                      >
                                        {res.riskScore}/100
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 whitespace-nowrap">
                                    <span
                                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${statusColor}`}
                                    >
                                      <StatusBadgeIcon className="h-4 w-4" aria-hidden="true" />
                                      <span>{res.classification}</span>
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => handleOpenReport(res)}
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] transition-colors hover:border-[#635BFF] hover:text-[#635BFF] dark:border-white/15 dark:bg-[#0B1026] dark:text-white dark:hover:border-[#A78BFA]"
                                    >
                                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>View Report</span>
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW 4: DETAILED EMAIL REPORT */}
              {gmailView === 'report' && activeReport && (
                <DetailedEmailReport
                  result={activeReport}
                  onBack={() => setGmailView('dashboard')}
                  backLabel="Back to Dashboard"
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Connect Gmail Demo Modal */}
      <ConnectGmailModal
        isOpen={connectModalOpen}
        onClose={() => setConnectModalOpen(false)}
        onConnect={handleConnectSuccess}
        initialEmail={connectedEmail ?? 'student@gmail.com'}
      />
    </section>
  );
}
