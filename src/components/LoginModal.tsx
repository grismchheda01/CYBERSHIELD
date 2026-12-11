import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, X } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (displayName: string) => void;
}

export function LoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
}: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [logoFallback, setLogoFallback] = useState(false);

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
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const namePart = email.trim().split('@')[0];
    const formattedName =
      namePart.charAt(0).toUpperCase() + namePart.slice(1);
    setError('');
    setEmail('');
    setPassword('');
    onLoginSuccess(formattedName);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Soft Lavender Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#EEF0FF]/80 backdrop-blur-md dark:bg-[#0B1026]/80"
      />

      {/* Clean White Modal Card */}
      <div className="relative z-10 w-full max-w-md rounded-[22px] border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_28px_60px_-16px_rgba(99,91,255,0.28)] dark:border-indigo-500/30 dark:bg-[#111836]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#172554] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Shield Logo + Welcome Heading */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#635BFF] via-[#4F46E5] to-[#00BFA6] p-0.5 shadow-[0_12px_24px_-8px_rgba(99,91,255,0.45)]">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#172554]">
              {!logoFallback ? (
                <img
                  src="/assets/aistudio/Neon_CyberShield_Guardian_Logo_a9599780.png"
                  alt="CYBERSHIELD Shield Emblem"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFallback(true)}
                  className="h-full w-full object-cover object-[50%_18%] scale-[1.28]"
                />
              ) : (
                <ShieldCheck className="h-8 w-8 text-[#38BDF8]" aria-hidden="true" />
              )}
            </div>
          </div>

          <h2
            id="login-modal-title"
            className="mt-4 font-display text-2xl font-bold text-[#172554] dark:text-white"
          >
            Welcome to CYBERSHIELD
          </h2>
          <p className="mt-1 text-sm font-semibold text-[#635BFF] dark:text-[#A78BFA]">
            Your security journey starts here.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#64748B] dark:text-slate-300 max-w-sm">
            Sign in to explore intelligent cybersecurity tools and protect your digital world.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
            >
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@cybershield.org"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] pl-10 pr-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter at least 6 characters"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] pl-10 pr-10 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172554] dark:hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#EF4444]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="aurora-btn-primary h-11 w-full rounded-xl text-sm font-semibold"
          >
            Sign In to CYBERSHIELD
          </button>
        </form>
      </div>
    </div>
  );
}
