import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Send, ShieldAlert } from 'lucide-react';
import type { NavSection } from './Navbar';

interface ContactAndFooterProps {
  onNavigateSection: (section: NavSection) => void;
}

export function ContactAndFooter({ onNavigateSection }: ContactAndFooterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [logoFallback, setLogoFallback] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name.trim() || !emailPattern.test(email.trim()) || !message.trim()) {
      setError('Please enter your name, a valid email address, and a short message.');
      return;
    }
    setError('');
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      {/* CONTACT US SECTION */}
      <section
        id="contact"
        className="py-16 sm:py-20 bg-[#EEF0FF]/70 dark:bg-[#0F1735] border-b border-[#E2E8F0] dark:border-indigo-500/20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold tracking-wide text-[#635BFF] dark:text-[#A78BFA]">
                Get in Touch
              </p>
              <h2
                className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172554] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Questions About CYBERSHIELD?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#64748B] dark:text-slate-300">
                Reach out with feedback, academic collaboration inquiries, or suggestions for upcoming security modules.
              </p>

              <div className="mt-8 space-y-4 text-sm text-[#172554] dark:text-slate-300">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#635BFF] shadow-sm dark:bg-[#111836] dark:text-[#A78BFA]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>security@cybershield-platform.org</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#00BFA6] shadow-sm dark:bg-[#111836]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>Cybersecurity Engineering Lab</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="aurora-card p-6 sm:p-8">
                {submitted ? (
                  <div className="py-8 text-center">
                    <CheckCircle2
                      className="mx-auto h-10 w-10 text-[#10B981]"
                      aria-hidden="true"
                    />
                    <h3 className="mt-3 font-display text-xl font-bold text-[#172554] dark:text-white">
                      Message Received
                    </h3>
                    <p className="mt-2 text-sm text-[#64748B] dark:text-slate-300">
                      Thank you for contacting CYBERSHIELD. Your inquiry has been recorded.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="aurora-btn-secondary mt-6 rounded-xl px-5 py-2.5 text-sm font-semibold"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
                        >
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Mercer"
                          className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="alex@example.com"
                          className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] px-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-semibold text-[#172554] dark:text-slate-200"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can our security team help?"
                        className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-3.5 text-sm text-[#172554] focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#0B1026] dark:text-white"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-xs font-medium text-[#EF4444]">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                    >
                      <span>Send Message</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLEAN FOOTER */}
      <footer className="bg-white py-8 dark:bg-[#0B1026]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-[#635BFF] to-[#00BFA6] p-0.5">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[6px] bg-[#172554]">
                {!logoFallback ? (
                  <img
                    src="/assets/aistudio/Neon_CyberShield_Guardian_Logo_a9599780.png"
                    alt="CYBERSHIELD emblem"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFallback(true)}
                    className="h-full w-full object-cover object-[50%_18%] scale-[1.28]"
                  />
                ) : (
                  <ShieldAlert className="h-5 w-5 text-[#38BDF8]" aria-hidden="true" />
                )}
              </div>
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#172554] dark:text-white">
                CYBER
                <span className="bg-gradient-to-r from-[#635BFF] to-[#00BFA6] bg-clip-text text-transparent">
                  SHIELD
                </span>
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Arctic Aurora • Smarter Security
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-[#64748B] dark:text-slate-300">
            <button
              type="button"
              onClick={() => onNavigateSection('home')}
              className="hover:text-[#635BFF] dark:hover:text-white"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('tools')}
              className="hover:text-[#635BFF] dark:hover:text-white"
            >
              Tools
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('about')}
              className="hover:text-[#635BFF] dark:hover:text-white"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('resources')}
              className="hover:text-[#635BFF] dark:hover:text-white"
            >
              Resources
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('contact')}
              className="hover:text-[#635BFF] dark:hover:text-white"
            >
              Contact Us
            </button>
          </div>

          <p className="text-xs text-[#64748B] dark:text-slate-400">
            © {new Date().getFullYear()} CYBERSHIELD. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
