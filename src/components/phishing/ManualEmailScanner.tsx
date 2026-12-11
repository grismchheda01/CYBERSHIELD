import { useState, type FormEvent } from 'react';
import { RotateCcw, SearchCheck } from 'lucide-react';
import {
  analyzeEmailWithRules,
  type EmailAnalysisResult,
} from '../../utils/phishingRules';
import { DetailedEmailReport } from './DetailedEmailReport';

const MANUAL_EXAMPLES = [
  {
    label: 'Phishing Example',
    senderEmail: 'security@summit-bank-verify-secure.com',
    subject: 'URGENT: Your Bank Account Will Be Blocked',
    content:
      'Your bank account will be blocked within 24 hours unless you verify your identity immediately. Click http://summit-bank-verify-secure.com/login-restore and enter your password, PIN, and OTP.',
  },
  {
    label: 'Suspicious Example',
    senderEmail: 'dispatch@fasttrack-alert.info',
    subject: 'Unexpected Delivery Update — Shortened Link',
    content:
      'Your parcel routing was updated. Open https://bit.ly/3xTrackPkg99 to inspect the drop-off instructions.',
  },
  {
    label: 'Safe Example',
    senderEmail: 'e.vance@northbridge.edu',
    subject: 'CS-402 Lab 4 Submission Reminder',
    content:
      'Hello class, please upload your network security lab report to https://portal.northbridge.edu/courses/cs402/lab4 before Friday.',
  },
];

export function ManualEmailScanner() {
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);

  const handleAnalyze = (e: FormEvent) => {
    e.preventDefault();
    if (!senderEmail.trim() || !subject.trim() || !content.trim()) {
      setError('Please enter the sender email address, subject, and email content.');
      return;
    }
    setError('');
    const analysis = analyzeEmailWithRules({
      senderEmail,
      subject,
      content,
    });
    setResult(analysis);
  };

  const handleLoadExample = (example: (typeof MANUAL_EXAMPLES)[number]) => {
    setSenderEmail(example.senderEmail);
    setSubject(example.subject);
    setContent(example.content);
    setError('');
    setResult(null);
  };

  const handleReset = () => {
    setSenderEmail('');
    setSubject('');
    setContent('');
    setError('');
    setResult(null);
  };

  return (
    <div className="space-y-8">
      <div className="aurora-card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
              Manual Email Scanner
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
              Paste any sample sender, subject, and message body to evaluate phishing indicators using rule-based analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {MANUAL_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => handleLoadExample(ex)}
                className="rounded-xl border border-[#E2E8F0] bg-[#EEF0FF]/70 px-3 py-1.5 text-xs font-semibold text-[#635BFF] transition-colors hover:bg-[#635BFF] hover:text-white dark:border-white/15 dark:bg-[#0B1026] dark:text-[#A78BFA]"
              >
                Load {ex.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyze} noValidate className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="manual-sender-email"
                className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
              >
                Sender Email Address
              </label>
              <input
                id="manual-sender-email"
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="e.g., security@bank-verify-alert.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="manual-subject"
                className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
              >
                Email Subject
              </label>
              <input
                id="manual-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Urgent: Verify your account immediately"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="manual-content"
              className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
            >
              Email Content
            </label>
            <textarea
              id="manual-content"
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste the email body including any links, requests for passwords/OTPs, or attachment mentions..."
              className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-3.5 text-sm leading-relaxed text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#EF4444]">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
            >
              <SearchCheck className="h-4 w-4" aria-hidden="true" />
              <span>ANALYZE EMAIL</span>
            </button>

            {(senderEmail || subject || content || result) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#64748B] hover:border-[#635BFF] hover:text-[#635BFF] dark:border-white/15 dark:bg-[#0B1026] dark:text-slate-300"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-display text-lg font-bold text-[#172554] dark:text-white">
            Manual Analysis Result
          </h3>
          <DetailedEmailReport result={result} />
        </div>
      )}
    </div>
  );
}
