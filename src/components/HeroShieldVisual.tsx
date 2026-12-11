import { useState } from 'react';
import { Shield } from 'lucide-react';
import { CYBER_TOOLS, type CyberTool } from '../data/cybershieldData';
import { ToolIcon } from './ToolIcon';

interface HeroShieldVisualProps {
  onSelectTool: (tool: CyberTool) => void;
  activeToolId?: string | null;
}

const LEFT_TOOLS = CYBER_TOOLS.filter((t) => t.side === 'left');
const RIGHT_TOOLS = CYBER_TOOLS.filter((t) => t.side === 'right');

const TOOL_GRADIENTS: Record<string, string> = {
  'phishing-detection': 'from-rose-500 to-pink-500',
  'port-scanner': 'from-[#38BDF8] to-[#635BFF]',
  'password-checker': 'from-[#00BFA6] to-emerald-500',
  'log-analyzer': 'from-[#A78BFA] to-[#635BFF]',
  'file-integrity-monitor': 'from-blue-500 to-[#38BDF8]',
  'firewall-lab': 'from-orange-500 to-rose-500',
  'vulnerability-assessment': 'from-purple-500 to-pink-500',
  'ip-reputation-checker': 'from-[#00BFA6] to-[#38BDF8]',
};

// Coordinates align with the 4 vertical slots on left & right of the 760x420 visual stage
const LEFT_CIRCUITS = [
  { id: 'phishing-detection', d: 'M 268 136 L 236 136 L 210 64 L 180 64', nx: 222, ny: 96 },
  { id: 'port-scanner', d: 'M 256 178 L 222 178 L 204 156 L 176 156', nx: 215, ny: 169 },
  { id: 'password-checker', d: 'M 256 238 L 222 238 L 204 260 L 176 260', nx: 215, ny: 247 },
  { id: 'log-analyzer', d: 'M 272 282 L 236 282 L 210 356 L 180 356', nx: 224, ny: 320 },
];

const RIGHT_CIRCUITS = [
  { id: 'file-integrity-monitor', d: 'M 492 136 L 524 136 L 550 64 L 580 64', nx: 538, ny: 96 },
  { id: 'firewall-lab', d: 'M 504 178 L 538 178 L 556 156 L 584 156', nx: 545, ny: 169 },
  { id: 'vulnerability-assessment', d: 'M 504 238 L 538 238 L 556 260 L 584 260', nx: 545, ny: 247 },
  { id: 'ip-reputation-checker', d: 'M 488 282 L 524 282 L 550 356 L 580 356', nx: 536, ny: 320 },
];

export function HeroShieldVisual({
  onSelectTool,
  activeToolId,
}: HeroShieldVisualProps) {
  const [hoveredToolId, setHoveredToolId] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const highlightedId = hoveredToolId ?? activeToolId;

  return (
    <div className="relative w-full select-none">
      {/* DESKTOP / LARGE TABLET INTERACTIVE CIRCUIT STAGE (lg+) */}
      <div className="relative hidden lg:flex items-center justify-between min-h-[420px] xl:min-h-[450px] w-full">
        {/* Background SVG Aurora Network Lines */}
        <svg
          viewBox="0 0 760 420"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="leftAuroraGrad" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#635BFF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="rightAuroraGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00BFA6" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.4" />
            </linearGradient>
            <filter id="auroraSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Auxiliary fine network nodes */}
          <path
            d="M 278 156 L 245 156 L 233 142"
            fill="none"
            stroke="#635BFF"
            strokeOpacity="0.35"
            strokeWidth="1.25"
          />
          <circle cx="231" cy="140" r="3" fill="#EEF0FF" stroke="#635BFF" strokeOpacity="0.7" strokeWidth="1.4" />

          <path
            d="M 276 260 L 246 260 L 234 274"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.45"
            strokeWidth="1.25"
          />
          <circle cx="232" cy="276" r="3" fill="#38BDF8" fillOpacity="0.65" />

          <path
            d="M 482 156 L 515 156 L 527 142"
            fill="none"
            stroke="#00BFA6"
            strokeOpacity="0.45"
            strokeWidth="1.25"
          />
          <circle cx="529" cy="140" r="3" fill="#EEF0FF" stroke="#00BFA6" strokeOpacity="0.75" strokeWidth="1.4" />

          <path
            d="M 484 260 L 514 260 L 526 274"
            fill="none"
            stroke="#A78BFA"
            strokeOpacity="0.45"
            strokeWidth="1.25"
          />
          <circle cx="528" cy="276" r="3" fill="#A78BFA" fillOpacity="0.7" />

          {/* Main Left Aurora Branches (Electric Indigo -> Sky Blue) */}
          {LEFT_CIRCUITS.map((c) => {
            const isActive = highlightedId === c.id;
            return (
              <g key={c.id}>
                <path
                  d={c.d}
                  fill="none"
                  stroke={isActive ? '#635BFF' : 'url(#leftAuroraGrad)'}
                  strokeWidth={isActive ? 2.5 : 1.65}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={isActive ? 'url(#auroraSoftGlow)' : undefined}
                  className="transition-all duration-200"
                />
                {isActive && (
                  <path
                    d={c.d}
                    fill="none"
                    stroke="#38BDF8"
                    strokeOpacity="0.85"
                    strokeWidth="1.5"
                    className="animate-circuit-dash"
                  />
                )}
                <circle
                  cx={c.nx}
                  cy={c.ny}
                  r={isActive ? 4.5 : 3.2}
                  className="fill-white stroke-[#635BFF] dark:fill-[#111836]"
                  strokeWidth="1.8"
                />
              </g>
            );
          })}

          {/* Main Right Aurora Branches (Fresh Teal -> Soft Purple) */}
          {RIGHT_CIRCUITS.map((c) => {
            const isActive = highlightedId === c.id;
            return (
              <g key={c.id}>
                <path
                  d={c.d}
                  fill="none"
                  stroke={isActive ? '#00BFA6' : 'url(#rightAuroraGrad)'}
                  strokeWidth={isActive ? 2.5 : 1.65}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={isActive ? 'url(#auroraSoftGlow)' : undefined}
                  className="transition-all duration-200"
                />
                {isActive && (
                  <path
                    d={c.d}
                    fill="none"
                    stroke="#A78BFA"
                    strokeOpacity="0.85"
                    strokeWidth="1.5"
                    className="animate-circuit-dash"
                  />
                )}
                <circle
                  cx={c.nx}
                  cy={c.ny}
                  r={isActive ? 4.5 : 3.2}
                  className="fill-white stroke-[#00BFA6] dark:fill-[#111836]"
                  strokeWidth="1.8"
                />
              </g>
            );
          })}
        </svg>

        {/* LEFT 4 FLOATING TOOL NODES */}
        <div className="relative z-10 flex flex-col justify-between gap-7 py-5 w-[196px] xl:w-[222px]">
          {LEFT_TOOLS.map((tool, index) => {
            const isActive = highlightedId === tool.id;
            const gradient = TOOL_GRADIENTS[tool.id] ?? 'from-[#635BFF] to-[#38BDF8]';
            const horizontalOffset =
              index === 0 || index === 3 ? 'translate-x-2' : 'translate-x-0';

            return (
              <button
                key={tool.id}
                type="button"
                onMouseEnter={() => setHoveredToolId(tool.id)}
                onMouseLeave={() => setHoveredToolId(null)}
                onFocus={() => setHoveredToolId(tool.id)}
                onBlur={() => setHoveredToolId(null)}
                onClick={() => onSelectTool(tool)}
                className={`group flex items-center gap-2.5 rounded-[14px] border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${horizontalOffset} ${
                  isActive
                    ? 'border-[#635BFF] bg-white shadow-[0_14px_30px_-10px_rgba(99,91,255,0.34)] dark:bg-[#151E42] -translate-y-0.5'
                    : 'border-[#E2E8F0] bg-white/95 shadow-[0_8px_20px_-10px_rgba(23,37,84,0.12)] hover:border-[#635BFF]/60 hover:-translate-y-0.5 dark:border-indigo-400/20 dark:bg-[#111836]/95'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white shadow-sm`}
                >
                  <ToolIcon name={tool.iconName} className="h-4 w-4" />
                </span>
                <span className="text-xs xl:text-[13px] font-semibold text-[#172554] dark:text-white whitespace-nowrap truncate">
                  {tool.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* CENTER AURORA SHIELD VISUAL */}
        <div className="relative z-10 flex items-center justify-center px-2">
          <div
            aria-hidden="true"
            className="animate-shield-pulse pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle_at_35%_45%,rgba(99,91,255,0.28),transparent_58%),radial-gradient(circle_at_68%_55%,rgba(0,191,166,0.24),transparent_58%)] blur-xl"
          />

          <div className="animate-cyber-float relative flex h-[246px] w-[206px] xl:h-[292px] xl:w-[244px] items-center justify-center">
            {/* Soft Aurora Shield Frame */}
            <div
              className="relative h-full w-full overflow-hidden shadow-[0_24px_48px_-14px_rgba(99,91,255,0.36)]"
              style={{
                clipPath:
                  'polygon(50% 2%, 95% 17%, 92% 58%, 50% 98%, 8% 58%, 5% 17%)',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#EEF0FF] via-[#E0F2FE] to-[#CCFBF1] dark:from-[#172554] dark:via-[#1E1B4B] dark:to-[#0F172A]" />
              {!imgError ? (
                <img
                  src="/assets/aistudio/Neon_CyberShield_Guardian_Logo_a9599780.png"
                  alt="CYBERSHIELD Security Guardian Shield"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="relative z-10 h-full w-full object-cover object-[50%_17%] scale-[1.58] translate-y-[4%] mix-blend-normal"
                />
              ) : (
                <div className="relative z-10 flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#635BFF] to-[#00BFA6] text-white">
                  <Shield className="h-20 w-20" />
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#635BFF]/20 via-transparent to-[#38BDF8]/15" />
            </div>

            {/* Outer Vector Shield Rim (Indigo -> Sky Blue -> Fresh Teal) */}
            <svg
              viewBox="0 0 200 240"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="auroraShieldRim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#635BFF" />
                  <stop offset="50%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#00BFA6" />
                </linearGradient>
              </defs>
              <path
                d="M 100 5 L 190 41 L 184 139 L 100 235 L 16 139 L 10 41 Z"
                fill="none"
                stroke="url(#auroraShieldRim)"
                strokeWidth="3"
                strokeOpacity="0.9"
              />
            </svg>
          </div>
        </div>

        {/* RIGHT 4 FLOATING TOOL NODES */}
        <div className="relative z-10 flex flex-col justify-between gap-7 py-5 w-[204px] xl:w-[232px]">
          {RIGHT_TOOLS.map((tool, index) => {
            const isActive = highlightedId === tool.id;
            const gradient = TOOL_GRADIENTS[tool.id] ?? 'from-[#00BFA6] to-[#38BDF8]';
            const horizontalOffset =
              index === 0 || index === 3 ? '-translate-x-2' : 'translate-x-0';

            return (
              <button
                key={tool.id}
                type="button"
                onMouseEnter={() => setHoveredToolId(tool.id)}
                onMouseLeave={() => setHoveredToolId(null)}
                onFocus={() => setHoveredToolId(tool.id)}
                onBlur={() => setHoveredToolId(null)}
                onClick={() => onSelectTool(tool)}
                className={`group flex items-center gap-2.5 rounded-[14px] border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA6] ${horizontalOffset} ${
                  isActive
                    ? 'border-[#00BFA6] bg-white shadow-[0_14px_30px_-10px_rgba(0,191,166,0.34)] dark:bg-[#151E42] -translate-y-0.5'
                    : 'border-[#E2E8F0] bg-white/95 shadow-[0_8px_20px_-10px_rgba(23,37,84,0.12)] hover:border-[#00BFA6]/70 hover:-translate-y-0.5 dark:border-teal-400/20 dark:bg-[#111836]/95'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white shadow-sm`}
                >
                  <ToolIcon name={tool.iconName} className="h-4 w-4" />
                </span>
                <span className="text-xs xl:text-[13px] font-semibold text-[#172554] dark:text-white whitespace-nowrap truncate">
                  {tool.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TABLET & MOBILE RESPONSIVE SHIELD + 8 TOOL NODES (< lg) */}
      <div className="flex flex-col items-center gap-6 lg:hidden">
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="animate-shield-pulse pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_35%_50%,rgba(99,91,255,0.26),transparent_58%),radial-gradient(circle_at_65%_50%,rgba(0,191,166,0.22),transparent_58%)] blur-xl"
          />
          <div
            className="relative h-[220px] w-[184px] overflow-hidden shadow-[0_20px_40px_-12px_rgba(99,91,255,0.32)]"
            style={{
              clipPath:
                'polygon(50% 2%, 95% 17%, 92% 58%, 50% 98%, 8% 58%, 5% 17%)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#EEF0FF] to-[#CCFBF1] dark:from-[#172554] dark:to-[#0F172A]" />
            {!imgError ? (
              <img
                src="/assets/aistudio/Neon_CyberShield_Guardian_Logo_a9599780.png"
                alt="CYBERSHIELD Security Guardian Shield"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="relative z-10 h-full w-full object-cover object-[50%_17%] scale-[1.58] translate-y-[4%]"
              />
            ) : (
              <div className="relative z-10 flex h-full w-full items-center justify-center bg-gradient-to-br from-[#635BFF] to-[#00BFA6] text-white">
                <Shield className="h-16 w-16" />
              </div>
            )}
          </div>
        </div>

        <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CYBER_TOOLS.map((tool) => {
            const gradient = TOOL_GRADIENTS[tool.id] ?? 'from-[#635BFF] to-[#00BFA6]';
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool)}
                className="flex items-center gap-3 rounded-[14px] border border-[#E2E8F0] bg-white px-3.5 py-3 text-left shadow-sm transition-all duration-200 hover:border-[#635BFF]/60 dark:border-indigo-400/20 dark:bg-[#111836]"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white`}
                >
                  <ToolIcon name={tool.iconName} className="h-4 w-4" />
                </span>
                <span className="text-sm font-semibold text-[#172554] dark:text-white truncate">
                  {tool.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
