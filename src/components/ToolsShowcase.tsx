import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import {
  CYBER_TOOLS,
  type CyberTool,
  type ToolCategory,
} from '../data/cybershieldData';
import { ToolIcon } from './ToolIcon';

interface ToolsShowcaseProps {
  selectedTool: CyberTool | null;
  onSelectTool: (tool: CyberTool | null) => void;
  onLaunchPhishingDetection?: () => void;
  onLaunchPortScanner?: () => void;
  onLaunchPasswordChecker?: () => void;
  onLaunchLogAnalyzer?: () => void;
  onLaunchFileIntegrityMonitor?: () => void;
  onLaunchFirewallLab?: () => void;
  onLaunchVulnerabilityAssessment?: () => void;
  onLaunchIpReputationChecker?: () => void;
}

const CATEGORIES: ('All' | ToolCategory)[] = ['All', 'Detect', 'Analyze', 'Protect'];

const TOOL_STYLE_MAP: Record<
  string,
  {
    gradient: string;
    softTint: string;
    ringHover: string;
    accentText: string;
  }
> = {
  'phishing-detection': {
    gradient: 'from-rose-500 to-pink-500',
    softTint: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    ringHover: 'hover:border-rose-300',
    accentText: 'text-rose-600 dark:text-rose-400',
  },
  'port-scanner': {
    gradient: 'from-[#38BDF8] to-[#635BFF]',
    softTint: 'bg-sky-50 text-[#635BFF] dark:bg-indigo-500/15 dark:text-[#38BDF8]',
    ringHover: 'hover:border-[#38BDF8]',
    accentText: 'text-[#635BFF] dark:text-[#38BDF8]',
  },
  'password-checker': {
    gradient: 'from-[#00BFA6] to-emerald-500',
    softTint: 'bg-teal-50 text-[#00BFA6] dark:bg-teal-500/15 dark:text-teal-300',
    ringHover: 'hover:border-[#00BFA6]',
    accentText: 'text-[#00BFA6] dark:text-teal-300',
  },
  'log-analyzer': {
    gradient: 'from-[#A78BFA] to-[#635BFF]',
    softTint: 'bg-[#EEF0FF] text-[#635BFF] dark:bg-purple-500/15 dark:text-[#A78BFA]',
    ringHover: 'hover:border-[#A78BFA]',
    accentText: 'text-[#635BFF] dark:text-[#A78BFA]',
  },
  'file-integrity-monitor': {
    gradient: 'from-blue-500 to-[#38BDF8]',
    softTint: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-sky-300',
    ringHover: 'hover:border-blue-300',
    accentText: 'text-blue-600 dark:text-sky-300',
  },
  'firewall-lab': {
    gradient: 'from-orange-500 to-rose-500',
    softTint: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300',
    ringHover: 'hover:border-orange-300',
    accentText: 'text-orange-600 dark:text-orange-300',
  },
  'vulnerability-assessment': {
    gradient: 'from-purple-500 to-pink-500',
    softTint: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-300',
    ringHover: 'hover:border-purple-300',
    accentText: 'text-purple-600 dark:text-purple-300',
  },
  'ip-reputation-checker': {
    gradient: 'from-[#00BFA6] to-[#38BDF8]',
    softTint: 'bg-cyan-50 text-[#0EA5E9] dark:bg-cyan-500/15 dark:text-cyan-300',
    ringHover: 'hover:border-[#00BFA6]',
    accentText: 'text-[#0EA5E9] dark:text-cyan-300',
  },
};

export function ToolsShowcase({
  selectedTool,
  onSelectTool,
  onLaunchPhishingDetection,
  onLaunchPortScanner,
  onLaunchPasswordChecker,
  onLaunchLogAnalyzer,
  onLaunchFileIntegrityMonitor,
  onLaunchFirewallLab,
  onLaunchVulnerabilityAssessment,
  onLaunchIpReputationChecker,
}: ToolsShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | ToolCategory>('All');

  const filteredTools =
    activeCategory === 'All'
      ? CYBER_TOOLS
      : CYBER_TOOLS.filter((tool) => tool.category === activeCategory);

  return (
    <section
      id="tools"
      className="relative py-16 sm:py-20 bg-[#F5F9FF] dark:bg-[#0B1026] border-b border-[#E2E8F0] dark:border-indigo-500/20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Section Header + Category Filter Controls */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-wide text-[#635BFF] dark:text-[#A78BFA]">
              Integrated Defense Suite
            </p>
            <h2
              className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172554] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Eight Core Cybersecurity Tools in One Platform
            </h2>
            <p className="mt-3 text-base text-[#64748B] dark:text-slate-300">
              Select any module below to inspect its workflow, key capabilities, and launch its interactive security workspace.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter tools by phase"
            className="inline-flex self-start rounded-xl border border-[#E2E8F0] bg-[#EEF0FF] p-1 dark:border-white/10 dark:bg-[#111836]"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#635BFF] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8 Tools Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredTools.map((tool) => {
            const isSelected = selectedTool?.id === tool.id;
            const style = TOOL_STYLE_MAP[tool.id] ?? {
              gradient: 'from-[#635BFF] to-[#00BFA6]',
              softTint: 'bg-[#EEF0FF] text-[#635BFF]',
              ringHover: 'hover:border-[#635BFF]',
              accentText: 'text-[#635BFF]',
            };

            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(isSelected ? null : tool)}
                className={`aurora-card group flex flex-col justify-between p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${
                  isSelected
                    ? '!border-[#635BFF] ring-2 ring-[#635BFF]/20'
                    : style.ringHover
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${style.gradient} text-white shadow-[0_8px_18px_-6px_rgba(23,37,84,0.28)]`}
                    >
                      <ToolIcon name={tool.iconName} className="h-5 w-5" />
                    </span>
                    <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${style.softTint}`}>
                      {tool.category}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-[#172554] dark:text-white">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {tool.shortDesc}
                  </p>
                </div>

                <div
                  className={`mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-3.5 text-xs font-semibold dark:border-white/10 ${style.accentText}`}
                >
                  <span>{isSelected ? 'Close Overview' : 'Learn More'}</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Tool Preview Panel */}
        {selectedTool && (
          <div
            role="region"
            aria-label={`${selectedTool.name} module overview`}
            className="mt-8 rounded-[18px] border border-[#635BFF]/30 bg-white p-6 sm:p-8 shadow-[0_18px_40px_-14px_rgba(99,91,255,0.16)] dark:border-indigo-400/30 dark:bg-[#111836]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${
                    TOOL_STYLE_MAP[selectedTool.id]?.gradient ?? 'from-[#635BFF] to-[#00BFA6]'
                  } text-white shadow-md`}
                >
                  <ToolIcon name={selectedTool.iconName} className="h-6 w-6" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-[#635BFF] dark:text-[#A78BFA]">
                    {selectedTool.category} Module · Architecture Preview
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#172554] dark:text-white">
                    {selectedTool.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectTool(null)}
                aria-label="Close module overview"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#172554] dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-base leading-relaxed text-[#172554]/90 dark:text-slate-200">
                  {selectedTool.overview}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {selectedTool.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-[#64748B] dark:text-slate-300"
                    >
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#00BFA6]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 rounded-[14px] border border-[#E2E8F0] bg-[#F5F9FF] p-5 dark:border-white/10 dark:bg-[#0B1026]">
                <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                  Sample Input Specification
                </div>
                <label className="mt-3 block text-sm font-semibold text-[#172554] dark:text-slate-200">
                  {selectedTool.sampleInputLabel}
                </label>
                <input
                  type="text"
                  readOnly
                  value={selectedTool.sampleInputPlaceholder}
                  aria-label={selectedTool.sampleInputLabel}
                  className="font-mono-tech mt-2 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#635BFF] dark:border-white/15 dark:bg-[#111836] dark:text-[#38BDF8]"
                />
                {selectedTool.id === 'phishing-detection' && onLaunchPhishingDetection ? (
                  <button
                    type="button"
                    onClick={onLaunchPhishingDetection}
                    className="aurora-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Open Phishing Detection Demo</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : selectedTool.id === 'port-scanner' && onLaunchPortScanner ? (
                  <button
                    type="button"
                    onClick={onLaunchPortScanner}
                    className="aurora-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Open Port Scanner Simulator</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : selectedTool.id === 'password-checker' && onLaunchPasswordChecker ? (
                  <button
                    type="button"
                    onClick={onLaunchPasswordChecker}
                    className="aurora-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Open Password Security Checker</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : selectedTool.id === 'log-analyzer' && onLaunchLogAnalyzer ? (
                  <button
                    type="button"
                    onClick={onLaunchLogAnalyzer}
                    className="aurora-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Open Intelligent Log Analyzer</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : selectedTool.id === 'file-integrity-monitor' &&
                  onLaunchFileIntegrityMonitor ? (
                  <button
                    type="button"
                    onClick={onLaunchFileIntegrityMonitor}
                    className="aurora-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Open File Integrity Monitor</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : selectedTool.id === 'firewall-lab' &&
                  onLaunchFirewallLab ? (
                  <button
                    type="button"
                    onClick={onLaunchFirewallLab}
                    className="aurora-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Open Interactive Firewall Lab</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : selectedTool.id === 'vulnerability-assessment' &&
                  onLaunchVulnerabilityAssessment ? (
                  <button
                    type="button"
                    onClick={onLaunchVulnerabilityAssessment}
                    className="aurora-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Open Vulnerability Assessment</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : selectedTool.id === 'ip-reputation-checker' &&
                  onLaunchIpReputationChecker ? (
                  <button
                    type="button"
                    onClick={onLaunchIpReputationChecker}
                    className="aurora-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Open IP Reputation Checker</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                    Select a module above to launch its interactive simulation workspace.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
