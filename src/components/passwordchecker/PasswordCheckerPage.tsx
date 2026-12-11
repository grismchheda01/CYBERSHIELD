import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  analyzePassword,
  generateSecurePassword,
  type PasswordAnalysis,
  type StrengthLevel,
} from '../../utils/passwordSecurity';

interface PasswordCheckerPageProps {
  onBackHome: () => void;
}

const FEATURE_CARDS = [
  {
    title: 'Password Strength Analysis',
    description:
      'Evaluates length, character diversity, repetitions, sequences, and common dictionary patterns in real time.',
    icon: ShieldCheck,
    gradient: 'from-[#00BFA6] to-emerald-500',
  },
  {
    title: 'Password Generator',
    description:
      'Creates strong, unpredictable passwords locally using the browser’s Web Crypto API (crypto.getRandomValues).',
    icon: KeyRound,
    gradient: 'from-[#635BFF] to-[#38BDF8]',
  },
  {
    title: 'Security Recommendations',
    description:
      'Provides actionable guidance tailored to detected weaknesses alongside practical account hygiene habits.',
    icon: Sliders,
    gradient: 'from-[#A78BFA] to-[#635BFF]',
  },
];

const GENERAL_SECURITY_TIPS = [
  'Use at least 12–16 characters whenever a website allows long passwords or passphrases.',
  'Avoid using your name, student ID, phone number, or birthday in any password.',
  'Do not reuse passwords across websites—one site breach should never compromise another account.',
  'Avoid common dictionary words, repeated digits, and predictable keyboard walks like qwerty.',
  'Use a reputable password manager so every account can have a unique random password.',
  'Enable two-factor authentication (2FA) or passkeys for critical email, banking, and campus accounts.',
];

const EDUCATION_TOPICS = [
  {
    number: '01.',
    title: 'Password Length Matters Most',
    text: 'Every extra character multiplies the number of combinations an attacker must guess. A 14-character random password is exponentially harder to crack than an 8-character one.',
  },
  {
    number: '02.',
    title: 'Character Diversity',
    text: 'Mixing uppercase letters, lowercase letters, numbers, and symbols expands the character pool per position, raising brute-force cost.',
  },
  {
    number: '03.',
    title: 'Avoid Predictable Patterns',
    text: 'Automated cracking tools test common substitutions like P@ssw0rd123, keyboard rows, and year suffixes first. Randomness beats predictable tricks.',
  },
  {
    number: '04.',
    title: 'Password Reuse Risks',
    text: 'Attackers take leaked email/password pairs from one breached site and test them everywhere else (credential stuffing). Unique passwords stop breaches from spreading.',
  },
  {
    number: '05.',
    title: 'Multi-Factor Authentication (MFA)',
    text: 'Even a strong password can be phished or leaked. Adding an authenticator app or hardware key gives your account a second independent layer of defense.',
  },
];

function getStrengthStyles(level: StrengthLevel) {
  switch (level) {
    case 'VERY WEAK':
      return {
        text: 'text-[#EF4444]',
        bar: 'bg-[#EF4444]',
        border: 'border-red-300 dark:border-red-500/40',
        bg: 'bg-red-50/85 dark:bg-red-500/10',
      };
    case 'WEAK':
      return {
        text: 'text-orange-600 dark:text-orange-400',
        bar: 'bg-orange-500',
        border: 'border-orange-300 dark:border-orange-500/40',
        bg: 'bg-orange-50/85 dark:bg-orange-500/10',
      };
    case 'MODERATE':
      return {
        text: 'text-[#F59E0B]',
        bar: 'bg-[#F59E0B]',
        border: 'border-amber-300 dark:border-amber-500/40',
        bg: 'bg-amber-50/85 dark:bg-amber-500/10',
      };
    case 'STRONG':
      return {
        text: 'text-[#635BFF] dark:text-[#A78BFA]',
        bar: 'bg-[#635BFF]',
        border: 'border-[#635BFF]/35',
        bg: 'bg-[#EEF0FF] dark:bg-indigo-500/10',
      };
    case 'VERY STRONG':
      return {
        text: 'text-[#10B981]',
        bar: 'bg-[#10B981]',
        border: 'border-emerald-300 dark:border-emerald-500/45',
        bg: 'bg-emerald-50/85 dark:bg-emerald-500/10',
      };
  }
}

export function PasswordCheckerPage({ onBackHome }: PasswordCheckerPageProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<PasswordAnalysis | null>(
    null
  );
  const [inputError, setInputError] = useState('');

  const inputRef = useRef<HTMLInputElement | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  // Generator state (never persisted anywhere)
  const [lengthPreset, setLengthPreset] = useState<8 | 12 | 16 | 20 | 'custom'>(16);
  const [customLength, setCustomLength] = useState(14);
  const [includeUpper, setIncludeUpper] = useState(true);
  const [includeLower, setIncludeLower] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSpecial, setIncludeSpecial] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [showGenerated, setShowGenerated] = useState(true);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [generatorError, setGeneratorError] = useState('');

  // Real-time analysis as user types
  const liveAnalysis = useMemo(() => analyzePassword(password), [password]);
  const liveStyles = getStrengthStyles(liveAnalysis.level);

  const effectiveGenLength =
    lengthPreset === 'custom' ? customLength : lengthPreset;

  const handleAnalyzeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password.length === 0) {
      setInputError('Please enter a password to analyze its strength.');
      return;
    }
    setInputError('');
    setSubmittedReport(analyzePassword(password));
    window.requestAnimationFrame(() => {
      reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleClearInput = () => {
    setPassword('');
    setSubmittedReport(null);
    setInputError('');
    inputRef.current?.focus();
  };

  const handleGenerate = () => {
    if (!includeUpper && !includeLower && !includeNumbers && !includeSpecial) {
      setGeneratorError('Select at least one character type to generate a password.');
      return;
    }
    setGeneratorError('');
    setCopiedNotice(false);
    const pwd = generateSecurePassword({
      length: effectiveGenLength,
      uppercase: includeUpper,
      lowercase: includeLower,
      numbers: includeNumbers,
      special: includeSpecial,
    });
    setGeneratedPassword(pwd);
  };

  const handleCopyGenerated = async () => {
    if (!generatedPassword) return;
    try {
      await navigator.clipboard.writeText(generatedPassword);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 3000);
    } catch {
      setGeneratorError('Clipboard permission unavailable in this browser context.');
    }
  };

  const handleToggleCharset = (
    setter: React.Dispatch<React.SetStateAction<boolean>>,
    currentValue: boolean
  ) => {
    const enabledCount = [
      includeUpper,
      includeLower,
      includeNumbers,
      includeSpecial,
    ].filter(Boolean).length;

    if (currentValue && enabledCount === 1) {
      setGeneratorError('At least one character option must remain selected.');
      return;
    }
    setGeneratorError('');
    setter(!currentValue);
  };

  return (
    <section className="min-h-[calc(100vh-76px)] bg-gradient-to-b from-[#F5F9FF] via-white to-[#EEF0FF]/60 py-10 sm:py-14 dark:from-[#0B1026] dark:via-[#0F1735] dark:to-[#0B1026]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Breadcrumb + Privacy Notice */}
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
            100% Client-Side Analysis · Zero Storage or Transmission
          </span>
        </div>

        {/* 1. PASSWORD CHECKER LANDING HEADER */}
        <div className="aurora-card p-6 sm:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold tracking-wide text-[#00BFA6]">
              CYBERSHIELD Security Service · Credential Resilience
            </p>
            <h1
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172554] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Password Security Checker
            </h1>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#64748B] dark:text-slate-300">
              Check your password strength and improve your digital security.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
              Strong, unique passwords are your primary defense against brute-force guessing, dictionary attacks, and credential stuffing across breached websites.
            </p>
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

        {/* 2, 3, 4. PASSWORD INPUT, REAL-TIME STRENGTH METER & LIVE CHECKLIST */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Input + Strength Meter */}
          <div className="lg:col-span-7 space-y-6">
            <div className="aurora-card p-6 sm:p-8">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                Test Password Strength
              </h2>

              <form onSubmit={handleAnalyzeSubmit} noValidate className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="password-checker-input"
                    className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
                  >
                    Password Input
                  </label>
                  <div className="relative mt-1.5 flex items-center">
                    <Lock
                      className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64748B]"
                      aria-hidden="true"
                    />
                    <input
                      ref={inputRef}
                      id="password-checker-input"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      autoComplete="off"
                      spellCheck={false}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (inputError) setInputError('');
                      }}
                      placeholder="Enter your password to check its strength..."
                      className="font-mono-tech h-12 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] pl-10 pr-24 text-sm text-[#172554] placeholder:font-sans placeholder:text-[#64748B] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                    />

                    <div className="absolute right-2 flex items-center gap-1">
                      {password.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearInput}
                          aria-label="Clear password"
                          title="Clear password"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#172554] dark:hover:bg-white/10 dark:hover:text-white"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        title={showPassword ? 'Hide password' : 'Show password'}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#172554] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {inputError && (
                  <p role="alert" className="text-xs font-medium text-[#EF4444]">
                    {inputError}
                  </p>
                )}

                {/* Privacy Message */}
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50/75 p-3.5 text-xs leading-relaxed text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                    aria-hidden="true"
                  />
                  <span>
                    Your password is analyzed locally in your browser. CYBERSHIELD does not store or transmit your password.
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                  >
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    <span>Analyze Password</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleClearInput}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#64748B] hover:border-[#635BFF] hover:text-[#635BFF] dark:border-white/15 dark:bg-[#0B1026] dark:text-slate-300"
                  >
                    <span>Clear</span>
                  </button>
                </div>
              </form>

              {/* Dynamic 5-Level Password Strength Meter */}
              <div className="mt-7 border-t border-[#E2E8F0] pt-6 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      Real-Time Strength Rating
                    </div>
                    <div className={`mt-1 font-display text-xl font-bold ${liveStyles.text}`}>
                      {password.length === 0 ? 'Awaiting Input' : liveAnalysis.level}
                    </div>
                  </div>

                  <div className="flex items-center gap-5 text-right">
                    <div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400">Length</div>
                      <div className="font-mono-tech text-base font-bold text-[#172554] dark:text-white tabular-nums">
                        {liveAnalysis.length} chars
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400">Score</div>
                      <div className={`font-mono-tech text-xl font-bold tabular-nums ${liveStyles.text}`}>
                        {liveAnalysis.score}/100
                      </div>
                    </div>
                  </div>
                </div>

                {/* Animated Progress Bar */}
                <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#EEF0FF] dark:bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${liveStyles.bar}`}
                    style={{ width: `${liveAnalysis.score}%` }}
                  />
                </div>

                {/* Five-level scale legend */}
                <div className="mt-2.5 grid grid-cols-5 gap-1.5 text-center text-[10px] font-semibold">
                  <span className="text-[#EF4444]">Very Weak</span>
                  <span className="text-orange-500">Weak</span>
                  <span className="text-[#F59E0B]">Moderate</span>
                  <span className="text-[#635BFF] dark:text-[#A78BFA]">Strong</span>
                  <span className="text-[#10B981]">Very Strong</span>
                </div>

                {/* Live Personalized Recommendations */}
                <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-white/10 dark:bg-[#0B1026]">
                  <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Live Recommendations
                  </div>
                  <ul className="mt-2.5 space-y-1.5">
                    {liveAnalysis.recommendations.map((rec) => (
                      <li
                        key={rec}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#172554]/85 dark:text-slate-300"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#635BFF]"
                          aria-hidden="true"
                        />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live 8-Point Checklist */}
          <div className="lg:col-span-5">
            <div className="aurora-card p-6 sm:p-8 h-full">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
                  Real-Time Security Checklist
                </h2>
                <span className="font-mono-tech text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA] tabular-nums">
                  {liveAnalysis.checklist.filter((c) => c.passed).length} /{' '}
                  {liveAnalysis.checklist.length} Passed
                </span>
              </div>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                Updates automatically as you type.
              </p>

              <ul className="mt-5 space-y-2.5">
                {liveAnalysis.checklist.map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                      password.length === 0
                        ? 'border-[#E2E8F0] bg-[#F5F9FF] dark:border-white/10 dark:bg-[#0B1026]'
                        : item.passed
                          ? 'border-emerald-300 bg-emerald-50/75 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                          : 'border-red-300 bg-red-50/75 dark:border-red-500/25 dark:bg-red-500/10'
                    }`}
                  >
                    {password.length === 0 ? (
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] text-xs text-[#64748B] dark:border-white/20">
                        •
                      </span>
                    ) : item.passed ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#172554] dark:text-white">
                        {item.label}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-300">
                        {item.detail}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 7. DETAILED PASSWORD ANALYSIS REPORT */}
        {submittedReport && (
          <div
            ref={reportRef}
            role="region"
            aria-label="Detailed password analysis report"
            className={`rounded-[18px] border p-6 sm:p-8 shadow-sm ${getStrengthStyles(submittedReport.level).border} ${getStrengthStyles(submittedReport.level).bg}`}
          >
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                  DETAILED PASSWORD ANALYSIS REPORT
                </div>
                <h2
                  className={`mt-1 font-display text-2xl sm:text-3xl font-bold ${getStrengthStyles(submittedReport.level).text}`}
                >
                  PASSWORD STRENGTH: {submittedReport.level}
                </h2>
                <p className="mt-1 font-mono-tech text-base font-bold text-[#172554] dark:text-white tabular-nums">
                  SCORE: {submittedReport.score}/100 · Length: {submittedReport.length} characters
                </p>
              </div>

              <button
                type="button"
                onClick={handleClearInput}
                className="aurora-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold whitespace-nowrap"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>CHECK ANOTHER PASSWORD</span>
              </button>
            </div>

            <div className="mt-5 h-3.5 w-full overflow-hidden rounded-full bg-white/80 dark:bg-[#0B1026]/70">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getStrengthStyles(submittedReport.level).bar}`}
                style={{ width: `${submittedReport.score}%` }}
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-white/10 dark:bg-[#111836]">
                <div className="text-xs text-[#64748B] dark:text-slate-400">Length Score</div>
                <div className="mt-1 font-mono-tech text-lg font-bold text-[#172554] dark:text-white tabular-nums">
                  +{submittedReport.scoreBreakdown.lengthPoints} / 40
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-white/10 dark:bg-[#111836]">
                <div className="text-xs text-[#64748B] dark:text-slate-400">Character Variety</div>
                <div className="mt-1 font-mono-tech text-lg font-bold text-[#172554] dark:text-white tabular-nums">
                  +{submittedReport.scoreBreakdown.varietyPoints} / 40
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-white/10 dark:bg-[#111836]">
                <div className="text-xs text-[#64748B] dark:text-slate-400">Entropy Bonus</div>
                <div className="mt-1 font-mono-tech text-lg font-bold text-[#635BFF] dark:text-[#A78BFA] tabular-nums">
                  +{submittedReport.scoreBreakdown.diversityBonus} / 20
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-white/10 dark:bg-[#111836]">
                <div className="text-xs text-[#64748B] dark:text-slate-400">Pattern Penalties</div>
                <div className="mt-1 font-mono-tech text-lg font-bold text-[#EF4444] tabular-nums">
                  -{submittedReport.scoreBreakdown.penaltyPoints}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-white/10 dark:bg-[#111836]">
                <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                  Detected Issues
                </h3>
                {submittedReport.detectedIssues.length === 0 ? (
                  <p className="mt-3 flex items-center gap-2 text-sm text-[#10B981]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>No major structural weaknesses were detected by local rules.</span>
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {submittedReport.detectedIssues.map((issue) => (
                      <li
                        key={issue}
                        className="flex items-start gap-2.5 text-sm text-[#172554]/85 dark:text-slate-200"
                      >
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
                          aria-hidden="true"
                        />
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-white/10 dark:bg-[#111836]">
                <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
                  Recommendations
                </h3>
                <ul className="mt-3 space-y-2">
                  {submittedReport.recommendations.map((rec) => (
                    <li
                      key={rec}
                      className="flex items-start gap-2.5 text-sm text-[#64748B] dark:text-slate-300"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#00BFA6]"
                        aria-hidden="true"
                      />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-4 text-xs text-[#64748B] dark:text-slate-400">
              Note: Scoring reflects heuristic strength against common cracking techniques. No password alone makes an account immune to phishing, malware, or reuse breaches—pair strong unique passwords with MFA.
            </p>
          </div>
        )}

        {/* 5. PASSWORD GENERATOR SECTION */}
        <div className="aurora-card p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#635BFF] dark:text-[#A78BFA]">
                Web Crypto API (crypto.getRandomValues)
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                Secure Password Generator
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
                Generate high-entropy random passwords locally in your browser. Generated passwords are never stored.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <span className="block text-sm font-semibold text-[#172554] dark:text-slate-200">
                  Password Length
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {([8, 12, 16, 20] as const).map((len) => {
                    const isSelected = lengthPreset === len;
                    return (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setLengthPreset(len)}
                        className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#635BFF] text-white shadow-sm'
                            : 'border border-[#E2E8F0] bg-[#F5F9FF] text-[#64748B] hover:border-[#635BFF] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-300'
                        }`}
                      >
                        {len} Characters
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setLengthPreset('custom')}
                    className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      lengthPreset === 'custom'
                        ? 'bg-[#635BFF] text-white shadow-sm'
                        : 'border border-[#E2E8F0] bg-[#F5F9FF] text-[#64748B] hover:border-[#635BFF] dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-300'
                    }`}
                  >
                    Custom Length
                  </button>
                </div>

                {lengthPreset === 'custom' && (
                  <div className="mt-3 flex items-center gap-4 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-3.5 dark:border-white/10 dark:bg-[#0B1026]">
                    <input
                      type="range"
                      min={6}
                      max={40}
                      value={customLength}
                      onChange={(e) => setCustomLength(Number(e.target.value))}
                      aria-label="Custom password length"
                      className="flex-1 accent-[#635BFF]"
                    />
                    <span className="font-mono-tech text-sm font-bold text-[#635BFF] dark:text-[#A78BFA] tabular-nums w-20 text-right">
                      {customLength} chars
                    </span>
                  </div>
                )}
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#172554] dark:text-slate-200">
                  Character Options
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    {
                      label: 'Include Uppercase Letters',
                      checked: includeUpper,
                      onChange: () => handleToggleCharset(setIncludeUpper, includeUpper),
                    },
                    {
                      label: 'Include Lowercase Letters',
                      checked: includeLower,
                      onChange: () => handleToggleCharset(setIncludeLower, includeLower),
                    },
                    {
                      label: 'Include Numbers',
                      checked: includeNumbers,
                      onChange: () => handleToggleCharset(setIncludeNumbers, includeNumbers),
                    },
                    {
                      label: 'Include Special Characters',
                      checked: includeSpecial,
                      onChange: () => handleToggleCharset(setIncludeSpecial, includeSpecial),
                    },
                  ].map((opt) => (
                    <label
                      key={opt.label}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 py-2.5 text-sm text-[#172554] transition-colors hover:border-[#635BFF]/60 dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-200"
                    >
                      <input
                        type="checkbox"
                        checked={opt.checked}
                        onChange={opt.onChange}
                        className="h-4 w-4 rounded accent-[#635BFF]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {generatorError && (
                <p role="alert" className="text-xs font-medium text-[#EF4444]">
                  {generatorError}
                </p>
              )}

              <button
                type="button"
                onClick={handleGenerate}
                className="aurora-btn-primary inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-bold"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>GENERATE PASSWORD</span>
              </button>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F5F9FF] p-6 dark:border-white/10 dark:bg-[#0B1026]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    Generated Password ({effectiveGenLength} Characters)
                  </span>
                  {generatedPassword && (
                    <button
                      type="button"
                      onClick={() => setShowGenerated((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#635BFF] hover:underline dark:text-[#A78BFA]"
                    >
                      {showGenerated ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Show</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="mt-3 flex min-h-[72px] items-center rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 dark:border-indigo-500/25 dark:bg-[#111836]">
                  {generatedPassword ? (
                    <span className="font-mono-tech text-base sm:text-lg font-semibold tracking-wider text-[#635BFF] dark:text-[#00BFA6] break-all">
                      {showGenerated
                        ? generatedPassword
                        : '•'.repeat(generatedPassword.length)}
                    </span>
                  ) : (
                    <span className="text-sm text-[#64748B] dark:text-slate-400">
                      Click &quot;GENERATE PASSWORD&quot; to create a random password locally.
                    </span>
                  )}
                </div>

                {copiedNotice && (
                  <p
                    role="status"
                    className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#10B981]"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Password copied successfully!</span>
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!generatedPassword}
                  onClick={handleCopyGenerated}
                  className="aurora-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-45"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Password</span>
                </button>

                <button
                  type="button"
                  onClick={handleGenerate}
                  className="aurora-btn-secondary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Regenerate</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 6 & 8. SECURITY TIPS + EDUCATION SECTION */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="aurora-card lg:col-span-5 p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#172554] dark:text-white">
              Password Security Tips
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
              Essential everyday practices for protecting personal and academic accounts.
            </p>
            <ol className="mt-5 space-y-3">
              {GENERAL_SECURITY_TIPS.map((tip, idx) => (
                <li
                  key={tip}
                  className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-3.5 text-sm text-[#172554]/85 dark:border-white/10 dark:bg-[#0B1026] dark:text-slate-300"
                >
                  <span className="font-mono-tech text-xs font-bold text-[#635BFF] dark:text-[#A78BFA] mt-0.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="aurora-card lg:col-span-7 p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#00BFA6]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Security Education</span>
            </div>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
              How to Create a Strong Password
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
              Simple principles anyone can apply to keep digital accounts resilient.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {EDUCATION_TOPICS.map((topic) => (
                <div
                  key={topic.number}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-4 dark:border-white/10 dark:bg-[#0B1026]"
                >
                  <span className="font-mono-tech text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
                    {topic.number}
                  </span>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#172554] dark:text-white">
                    {topic.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {topic.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
