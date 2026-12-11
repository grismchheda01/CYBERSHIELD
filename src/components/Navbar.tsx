import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  HelpCircle,
  Lightbulb,
  LogOut,
  Menu,
  Moon,
  Newspaper,
  Search,
  ShieldAlert,
  Sun,
  User,
  X,
} from 'lucide-react';
import {
  CYBER_TOOLS,
  RESOURCE_TABS,
  type CyberTool,
  type ResourceTabId,
} from '../data/cybershieldData';
import { ToolIcon } from './ToolIcon';

export type NavSection = 'home' | 'tools' | 'about' | 'resources' | 'contact';

interface NavbarProps {
  activeSection: NavSection;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigateSection: (section: NavSection) => void;
  onSelectTool: (tool: CyberTool) => void;
  onSelectResource: (tabId: ResourceTabId) => void;
  onOpenLogin: () => void;
  loggedInUser: string | null;
  onLogout: () => void;
}

const RESOURCE_ICONS: Record<ResourceTabId, typeof Newspaper> = {
  articles: Newspaper,
  tips: Lightbulb,
  learning: BookOpen,
  awareness: ShieldAlert,
  faqs: HelpCircle,
};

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

export function Navbar({
  activeSection,
  isDark,
  onToggleTheme,
  onNavigateSection,
  onSelectTool,
  onSelectResource,
  onOpenLogin,
  loggedInUser,
  onLogout,
}: NavbarProps) {
  const [openDropdown, setOpenDropdown] = useState<'tools' | 'resources' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<'tools' | 'resources' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [logoFallback, setLogoFallback] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
        setSearchFocused(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setSearchFocused(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { tools: [], resources: [] };

    const tools = CYBER_TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );

    const resources = RESOURCE_TABS.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.items.some(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.summary.toLowerCase().includes(q)
        )
    );

    return { tools, resources };
  }, [searchQuery]);

  const showSearchDropdown = searchFocused && searchQuery.trim().length > 0;

  const handleToolClick = (tool: CyberTool) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setSearchFocused(false);
    setSearchQuery('');
    onSelectTool(tool);
  };

  const handleResourceClick = (tabId: ResourceTabId) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setSearchFocused(false);
    setSearchQuery('');
    onSelectResource(tabId);
  };

  const handleNavClick = (section: NavSection) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    onNavigateSection(section);
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full border-b border-[#E2E8F0] bg-white/92 shadow-[0_6px_24px_-12px_rgba(23,37,84,0.08)] backdrop-blur-xl transition-colors duration-200 dark:border-indigo-500/20 dark:bg-[#0B1026]/92"
    >
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* LEFT SIDE: Official Logo + Brand Name + Tagline */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="group flex shrink-0 items-center gap-3 rounded-xl pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
        >
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#635BFF]/25 bg-gradient-to-br from-[#635BFF] via-[#4F46E5] to-[#00BFA6] p-0.5 shadow-[0_8px_18px_-6px_rgba(99,91,255,0.45)] transition-transform duration-200 group-hover:scale-[1.03]">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[10px] bg-[#172554]">
              {!logoFallback ? (
                <img
                  src="/assets/aistudio/Neon_CyberShield_Guardian_Logo_a9599780.png"
                  alt="CYBERSHIELD Official Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFallback(true)}
                  className="h-full w-full object-cover object-[50%_18%] scale-[1.28]"
                />
              ) : (
                <ShieldAlert className="h-6 w-6 text-[#38BDF8]" aria-hidden="true" />
              )}
            </div>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap">
              <span className="text-[#172554] dark:text-white">CYBER</span>
              <span className="bg-gradient-to-r from-[#635BFF] to-[#00BFA6] bg-clip-text text-transparent">
                SHIELD
              </span>
            </span>
            <span className="mt-1 text-[11px] font-medium tracking-wide text-[#64748B] dark:text-slate-400 whitespace-nowrap">
              Arctic Aurora <span className="text-[#00BFA6]">•</span> Smarter Security
            </span>
          </div>
        </a>

        {/* CENTER NAVIGATION (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded ${
              activeSection === 'home'
                ? 'text-[#635BFF] dark:text-[#A78BFA]'
                : 'text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Home
            <span
              className={`absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#635BFF] to-[#00BFA6] transition-opacity duration-200 ${
                activeSection === 'home' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </a>

          {/* Tools Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('tools')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'tools' ? null : prev))}
          >
            <button
              type="button"
              aria-expanded={openDropdown === 'tools'}
              aria-haspopup="true"
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'tools' ? null : 'tools'))
              }
              className={`relative flex items-center gap-1 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded ${
                activeSection === 'tools' || openDropdown === 'tools'
                  ? 'text-[#635BFF] dark:text-[#A78BFA]'
                  : 'text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span>Tools</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  openDropdown === 'tools' ? 'rotate-180 text-[#635BFF]' : ''
                }`}
                aria-hidden="true"
              />
              <span
                className={`absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#635BFF] to-[#00BFA6] transition-opacity duration-200 ${
                  activeSection === 'tools' ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>

            {openDropdown === 'tools' && (
              <div className="absolute left-1/2 top-full pt-2 -translate-x-1/2 w-[560px] z-50">
                <div className="rounded-[18px] border border-[#E2E8F0] bg-white p-3.5 shadow-[0_24px_48px_-16px_rgba(23,37,84,0.16)] dark:border-indigo-500/25 dark:bg-[#111836]">
                  <div className="mb-2.5 flex items-center justify-between px-2.5 pt-1">
                    <span className="text-xs font-semibold tracking-wide text-[#64748B] dark:text-slate-400">
                      Security Tool Suite (8 Modules)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleNavClick('tools')}
                      className="text-xs font-semibold text-[#635BFF] hover:text-[#00BFA6] transition-colors dark:text-[#A78BFA]"
                    >
                      View all tools →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CYBER_TOOLS.map((tool) => {
                      const gradient = TOOL_GRADIENTS[tool.id] ?? 'from-[#635BFF] to-[#00BFA6]';
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => handleToolClick(tool)}
                          className="group flex items-start gap-3 rounded-xl p-2.5 text-left transition-colors duration-150 hover:bg-[#EEF0FF]/70 dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
                        >
                          <span
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-sm`}
                          >
                            <ToolIcon name={tool.iconName} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[#172554] dark:text-white truncate group-hover:text-[#635BFF] dark:group-hover:text-[#A78BFA]">
                              {tool.name}
                            </span>
                            <span className="block text-xs text-[#64748B] dark:text-slate-400 line-clamp-1">
                              {tool.category} · {tool.shortDesc}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('about');
            }}
            className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded ${
              activeSection === 'about'
                ? 'text-[#635BFF] dark:text-[#A78BFA]'
                : 'text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            About Us
            <span
              className={`absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#635BFF] to-[#00BFA6] transition-opacity duration-200 ${
                activeSection === 'about' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </a>

          {/* Resources Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('resources')}
            onMouseLeave={() =>
              setOpenDropdown((prev) => (prev === 'resources' ? null : prev))
            }
          >
            <button
              type="button"
              aria-expanded={openDropdown === 'resources'}
              aria-haspopup="true"
              onClick={() =>
                setOpenDropdown((prev) =>
                  prev === 'resources' ? null : 'resources'
                )
              }
              className={`relative flex items-center gap-1 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded ${
                activeSection === 'resources' || openDropdown === 'resources'
                  ? 'text-[#635BFF] dark:text-[#A78BFA]'
                  : 'text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span>Resources</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  openDropdown === 'resources' ? 'rotate-180 text-[#635BFF]' : ''
                }`}
                aria-hidden="true"
              />
              <span
                className={`absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#635BFF] to-[#00BFA6] transition-opacity duration-200 ${
                  activeSection === 'resources' ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>

            {openDropdown === 'resources' && (
              <div className="absolute left-1/2 top-full pt-2 -translate-x-1/2 w-[310px] z-50">
                <div className="rounded-[18px] border border-[#E2E8F0] bg-white p-2 shadow-[0_24px_48px_-16px_rgba(23,37,84,0.16)] dark:border-indigo-500/25 dark:bg-[#111836]">
                  {RESOURCE_TABS.map((tab) => {
                    const Icon = RESOURCE_ICONS[tab.id];
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleResourceClick(tab.id)}
                        className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 hover:bg-[#EEF0FF]/70 dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF0FF] text-[#635BFF] group-hover:bg-[#635BFF] group-hover:text-white transition-colors dark:bg-indigo-500/20 dark:text-[#A78BFA]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-semibold text-[#172554] dark:text-white">
                          {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contact');
            }}
            className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded ${
              activeSection === 'contact'
                ? 'text-[#635BFF] dark:text-[#A78BFA]'
                : 'text-[#64748B] hover:text-[#172554] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Contact Us
            <span
              className={`absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#635BFF] to-[#00BFA6] transition-opacity duration-200 ${
                activeSection === 'contact' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </a>
        </nav>

        {/* RIGHT SIDE: Search Bar + Theme Toggle + Login Button */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Desktop Search Bar */}
          <div ref={searchRef} className="relative hidden md:block">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64748B] dark:text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools, guides..."
                aria-label="Search tools and cybersecurity tips"
                className="h-10 w-44 xl:w-56 rounded-full border border-[#E2E8F0] bg-[#F5F9FF] pl-9 pr-8 text-sm text-[#172554] placeholder:text-[#64748B] transition-all duration-200 focus:w-64 focus:border-[#635BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 dark:border-white/15 dark:bg-[#111836] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#635BFF]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 rounded-full p-0.5 text-[#64748B] hover:text-[#172554] dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {showSearchDropdown && (
              <div className="absolute right-0 top-full mt-2 w-80 rounded-[18px] border border-[#E2E8F0] bg-white p-2 shadow-[0_24px_48px_-16px_rgba(23,37,84,0.18)] dark:border-indigo-500/25 dark:bg-[#111836] z-50">
                {searchResults.tools.length === 0 &&
                searchResults.resources.length === 0 ? (
                  <p className="px-3 py-4 text-center text-xs text-[#64748B] dark:text-slate-400">
                    No matching tools or resources for "{searchQuery}".
                  </p>
                ) : (
                  <div className="max-h-72 overflow-y-auto space-y-1">
                    {searchResults.tools.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => handleToolClick(tool)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#EEF0FF]/70 dark:hover:bg-white/[0.06]"
                      >
                        <ToolIcon
                          name={tool.iconName}
                          className="h-4 w-4 shrink-0 text-[#635BFF] dark:text-[#A78BFA]"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#172554] dark:text-white truncate">
                            {tool.name}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                            Tool · {tool.category}
                          </div>
                        </div>
                      </button>
                    ))}
                    {searchResults.resources.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => handleResourceClick(res.id)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#EEF0FF]/70 dark:hover:bg-white/[0.06]"
                      >
                        <BookOpen
                          className="h-4 w-4 shrink-0 text-[#00BFA6]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#172554] dark:text-white truncate">
                            {res.label}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                            Resource Guide
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F5F9FF] px-2 text-[#64748B] transition-colors duration-200 hover:border-[#635BFF]/50 dark:border-white/15 dark:bg-[#111836] dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                !isDark
                  ? 'bg-[#635BFF] text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                isDark
                  ? 'bg-[#635BFF] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          {/* Login / Account Button */}
          {loggedInUser ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="flex h-10 items-center gap-2 rounded-xl border border-[#635BFF]/25 bg-[#EEF0FF] px-3 text-sm font-semibold text-[#172554] dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-white whitespace-nowrap">
                <User className="h-4 w-4 text-[#635BFF] dark:text-[#A78BFA]" aria-hidden="true" />
                <span className="max-w-[100px] truncate">{loggedInUser}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#EF4444] hover:text-[#EF4444] dark:border-white/15 dark:bg-[#111836] dark:text-slate-300 transition-colors"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="aurora-btn-primary hidden sm:inline-flex h-10 items-center gap-2 rounded-xl px-4.5 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Login</span>
            </button>
          )}

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#172554] lg:hidden dark:border-white/15 dark:bg-[#111836] dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 lg:hidden dark:border-indigo-500/20 dark:bg-[#0B1026]">
          <div className="relative mb-4">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools, guides..."
              aria-label="Search tools and cybersecurity tips"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] pl-10 pr-4 text-sm text-[#172554] placeholder:text-[#64748B] focus:border-[#635BFF] focus:outline-none dark:border-white/15 dark:bg-[#111836] dark:text-white"
            />
            {searchQuery.trim().length > 0 && (
              <div className="mt-2 rounded-xl border border-[#E2E8F0] bg-[#F5F9FF] p-2 dark:border-white/10 dark:bg-[#111836]">
                {searchResults.tools.length === 0 &&
                searchResults.resources.length === 0 ? (
                  <p className="p-2 text-xs text-[#64748B] dark:text-slate-400">
                    No matches found.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {searchResults.tools.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => handleToolClick(tool)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[#172554] hover:bg-[#EEF0FF] dark:text-white dark:hover:bg-white/10"
                      >
                        <ToolIcon name={tool.iconName} className="h-4 w-4 text-[#635BFF]" />
                        <span>{tool.name}</span>
                      </button>
                    ))}
                    {searchResults.resources.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => handleResourceClick(res.id)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[#172554] hover:bg-[#EEF0FF] dark:text-white dark:hover:bg-white/10"
                      >
                        <BookOpen className="h-4 w-4 text-[#00BFA6]" />
                        <span>{res.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-base font-semibold text-[#172554] hover:bg-[#EEF0FF] dark:text-white dark:hover:bg-white/5"
            >
              Home
            </button>

            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileExpanded((prev) => (prev === 'tools' ? null : 'tools'))
                }
                className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-base font-semibold text-[#172554] hover:bg-[#EEF0FF] dark:text-white dark:hover:bg-white/5"
              >
                <span>Tools</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileExpanded === 'tools' ? 'rotate-180 text-[#635BFF]' : ''
                  }`}
                />
              </button>
              {mobileExpanded === 'tools' && (
                <div className="ml-3 mt-1 grid grid-cols-1 gap-1 border-l border-[#E2E8F0] pl-3 dark:border-white/10">
                  {CYBER_TOOLS.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => handleToolClick(tool)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#172554] dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                    >
                      <ToolIcon name={tool.iconName} className="h-4 w-4 text-[#635BFF]" />
                      <span>{tool.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('about')}
              className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-base font-semibold text-[#172554] hover:bg-[#EEF0FF] dark:text-white dark:hover:bg-white/5"
            >
              About Us
            </button>

            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileExpanded((prev) =>
                    prev === 'resources' ? null : 'resources'
                  )
                }
                className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-base font-semibold text-[#172554] hover:bg-[#EEF0FF] dark:text-white dark:hover:bg-white/5"
              >
                <span>Resources</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileExpanded === 'resources' ? 'rotate-180 text-[#635BFF]' : ''
                  }`}
                />
              </button>
              {mobileExpanded === 'resources' && (
                <div className="ml-3 mt-1 grid grid-cols-1 gap-1 border-l border-[#E2E8F0] pl-3 dark:border-white/10">
                  {RESOURCE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleResourceClick(tab.id)}
                      className="rounded-lg px-2.5 py-2 text-left text-sm text-[#64748B] hover:bg-[#EEF0FF] hover:text-[#172554] dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-base font-semibold text-[#172554] hover:bg-[#EEF0FF] dark:text-white dark:hover:bg-white/5"
            >
              Contact Us
            </button>
          </div>

          <div className="mt-4 border-t border-[#E2E8F0] pt-4 dark:border-white/10">
            {loggedInUser ? (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-[#172554] dark:text-white">
                  <User className="h-4 w-4 text-[#635BFF]" />
                  {loggedInUser}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#64748B] dark:border-white/15 dark:text-slate-300"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="aurora-btn-primary flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold"
              >
                <User className="h-4 w-4" />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
