import { useEffect, useState, type FormEvent } from 'react';
import { Info, Mail, ShieldCheck, X } from 'lucide-react';

interface ConnectGmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (email: string) => void;
  initialEmail?: string;
}

export function ConnectGmailModal({
  isOpen,
  onClose,
  onConnect,
  initialEmail = 'student@gmail.com',
}: ConnectGmailModalProps) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setEmail(initialEmail || 'student@gmail.com');
      setError('');
    }
  }, [isOpen, initialEmail]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setError('Please enter a valid sample email address (e.g., student@gmail.com).');
      return;
    }
    setError('');
    onConnect(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-gmail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#EEF0FF]/80 backdrop-blur-md dark:bg-[#0B1026]/80"
      />

      <div className="relative z-10 w-full max-w-md rounded-[22px] border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_28px_60px_-16px_rgba(99,91,255,0.28)] dark:border-indigo-500/30 dark:bg-[#111836]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Gmail demo modal"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#172554] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Gmail Icon + Demo Label */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-500/25 dark:bg-rose-500/10">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6">
              <path
                fill="#EA4335"
                d="M20 18h-2V9.25L12 13 6 9.25V18H4V6h1.2l6.8 4.25L18.8 6H20v12Z"
              />
              <path fill="#4285F4" d="M4 6h2v12H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" />
              <path fill="#34A853" d="M18 6h2a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-2V6Z" />
              <path fill="#FBBC05" d="m18 9.25-6 3.75V9.8L18.8 6H20v3.25h-2Z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#635BFF] dark:text-[#A78BFA]">
              DEMO CONNECTION · ACADEMIC SIMULATION
            </p>
            <h2
              id="connect-gmail-title"
              className="font-display text-xl font-bold text-[#172554] dark:text-white"
            >
              Connect Your Gmail
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
          Connect your inbox to demonstrate email phishing detection.
        </p>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#635BFF]/20 bg-[#EEF0FF]/70 p-3.5 text-xs leading-relaxed text-[#172554] dark:bg-indigo-500/10 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#635BFF] dark:text-[#A78BFA]" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-[#172554] dark:text-white">
              Demo Mode Only:
            </strong>{' '}
            No Google OAuth, passwords, or real Gmail access are used. Enter any sample email address to load the 15-email sample inbox.
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="demo-gmail-input"
              className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
            >
              Sample Gmail Address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="demo-gmail-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@gmail.com"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] pl-10 pr-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#EF4444]">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-11 flex-1 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#64748B] hover:bg-[#F5F9FF] hover:text-[#172554] dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="aurora-btn-primary inline-flex h-11 flex-[1.5] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Connect Account</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
