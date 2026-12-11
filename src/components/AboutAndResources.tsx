import { Eye, Layers, Lock } from 'lucide-react';
import { RESOURCE_TABS, type ResourceTabId } from '../data/cybershieldData';

interface AboutAndResourcesProps {
  activeResourceTab: ResourceTabId;
  onChangeResourceTab: (tabId: ResourceTabId) => void;
}

const PILLARS = [
  {
    number: '01.',
    title: 'Detect Threats Early',
    description:
      'Spot phishing attempts, suspicious IP relays, and exposed network ports before attackers gain a foothold.',
    icon: Eye,
    gradient: 'from-[#635BFF] to-[#38BDF8]',
  },
  {
    number: '02.',
    title: 'Analyze With Clarity',
    description:
      'Turn verbose system logs and configuration checks into clear, prioritized findings you can act on immediately.',
    icon: Layers,
    gradient: 'from-[#A78BFA] to-[#635BFF]',
  },
  {
    number: '03.',
    title: 'Protect Every Layer',
    description:
      'Strengthen credentials, verify file integrity hashes, and rehearse firewall policies in a unified workspace.',
    icon: Lock,
    gradient: 'from-[#00BFA6] to-[#38BDF8]',
  },
];

export function AboutAndResources({
  activeResourceTab,
  onChangeResourceTab,
}: AboutAndResourcesProps) {
  const currentTab =
    RESOURCE_TABS.find((t) => t.id === activeResourceTab) ?? RESOURCE_TABS[0];

  return (
    <>
      {/* ABOUT US SECTION */}
      <section
        id="about"
        className="py-16 sm:py-20 bg-[#EEF0FF]/70 dark:bg-[#0F1735] border-b border-[#E2E8F0] dark:border-indigo-500/20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold tracking-wide text-[#00BFA6]">
                About CYBERSHIELD
              </p>
              <h2
                className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172554] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Built to Make Cybersecurity Practical, Clear, and Accessible
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#64748B] dark:text-slate-300">
                Modern security shouldn’t require jumping between fragmented utilities. CYBERSHIELD brings detection, analysis, and defensive learning together under a fresh, inviting Arctic Aurora interface designed for students, developers, and security teams.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.number}
                    className="aurora-card p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-xs font-semibold text-[#64748B] dark:text-slate-400">
                        {pillar.number}
                      </span>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${pillar.gradient} text-white shadow-sm`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-[#172554] dark:text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* RESOURCES SECTION */}
      <section
        id="resources"
        className="py-16 sm:py-20 bg-[#F5F9FF] dark:bg-[#0B1026] border-b border-[#E2E8F0] dark:border-indigo-500/20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-wide text-[#635BFF] dark:text-[#A78BFA]">
              Knowledge & Awareness Hub
            </p>
            <h2
              className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172554] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Cybersecurity Resources & Learning Guides
            </h2>
            <p className="mt-3 text-base text-[#64748B] dark:text-slate-300">
              {currentTab.description}
            </p>
          </div>

          {/* Resource Tabs matching Header Dropdown */}
          <div
            role="tablist"
            aria-label="Cybersecurity resource categories"
            className="mt-8 flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-4 dark:border-white/10"
          >
            {RESOURCE_TABS.map((tab) => {
              const isSelected = tab.id === currentTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onChangeResourceTab(tab.id)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#635BFF] text-white shadow-[0_8px_20px_-6px_rgba(99,91,255,0.45)]'
                      : 'border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#635BFF]/40 hover:text-[#172554] dark:border-white/10 dark:bg-[#111836] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Resource Cards */}
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {currentTab.items.map((item) => (
              <article
                key={item.title}
                className="aurora-card flex flex-col justify-between p-6"
              >
                <div>
                  <p className="text-xs font-semibold text-[#00BFA6]">
                    {item.meta}
                  </p>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-[#172554] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {item.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
