import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HERO_SLIDES, type CyberTool } from '../data/cybershieldData';
import { HeroShieldVisual } from './HeroShieldVisual';

interface HeroSectionProps {
  onGetStarted: () => void;
  onExploreTools: () => void;
  onSelectTool: (tool: CyberTool) => void;
  activeToolId?: string | null;
}

export function HeroSection({
  onGetStarted,
  onExploreTools,
  onSelectTool,
  activeToolId,
}: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentSlide = HERO_SLIDES[activeSlide];

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      id="home"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-br from-[#F5F9FF] via-white to-[#EEF0FF] dark:border-indigo-500/20 dark:from-[#0B1026] dark:via-[#0F1735] dark:to-[#0B1026]"
    >
      {/* Subtle Arctic Aurora Grid & Soft Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.4] dark:opacity-[0.12]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(99, 91, 255, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 191, 166, 0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-[#635BFF]/12 blur-[120px] dark:bg-[#635BFF]/22"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 h-[420px] w-[420px] rounded-full bg-[#00BFA6]/14 blur-[120px] dark:bg-[#00BFA6]/16"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full bg-[#38BDF8]/12 blur-[110px]"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10 lg:px-8 lg:pt-16 lg:pb-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6 xl:gap-10">
          {/* LEFT SIDE CONTENT */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
              >
                <h1
                  className="font-display font-bold tracking-tight text-[#172554] dark:text-white leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.25rem, 3.8vw, 3.55rem)',
                    textWrap: 'balance',
                  }}
                >
                  <span className="block">{currentSlide.headingLine1}</span>
                  <span className="block mt-1">
                    {currentSlide.headingLine2Prefix && (
                      <span>{currentSlide.headingLine2Prefix}</span>
                    )}
                    <span className="bg-gradient-to-r from-[#635BFF] via-[#4F46E5] to-[#00BFA6] bg-clip-text text-transparent">
                      {currentSlide.headingHighlight}
                    </span>
                  </span>
                </h1>

                <p className="mt-5 font-display text-lg sm:text-xl font-semibold text-[#172554]/90 dark:text-slate-100">
                  {currentSlide.subheading}
                </p>

                <p className="mt-3 max-w-xl text-base leading-relaxed text-[#64748B] dark:text-slate-300">
                  {currentSlide.description}
                </p>

                {/* Three Keywords: Detect • Analyze • Protect */}
                <div className="mt-5 flex flex-wrap items-center gap-3 text-sm sm:text-base font-semibold tracking-wide text-[#172554] dark:text-slate-200">
                  <span>{currentSlide.keywords[0]}</span>
                  <span className="text-[#635BFF]" aria-hidden="true">
                    •
                  </span>
                  <span>{currentSlide.keywords[1]}</span>
                  <span className="text-[#00BFA6]" aria-hidden="true">
                    •
                  </span>
                  <span>{currentSlide.keywords[2]}</span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Primary & Secondary CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreTools}
                className="aurora-btn-primary group inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm sm:text-base font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
              >
                <span>Explore Security Tools</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onGetStarted}
                className="aurora-btn-secondary inline-flex items-center justify-center rounded-xl px-6 py-3.5 text-sm sm:text-base font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
              >
                Learn More
              </button>
            </div>
          </div>

          {/* RIGHT SIDE HERO VISUAL */}
          <div className="lg:col-span-7">
            <HeroShieldVisual
              onSelectTool={onSelectTool}
              activeToolId={activeToolId}
            />
          </div>
        </div>

        {/* BOTTOM HERO CAROUSEL INDICATORS */}
        <div className="mt-8 lg:mt-10 flex items-center justify-center">
          <div
            role="region"
            aria-label="Hero message carousel"
            className="inline-flex items-center gap-3 rounded-full border border-[#E2E8F0] bg-white/90 px-3.5 py-1.5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#111836]/85"
          >
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label="Previous hero slide"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#EEF0FF] hover:text-[#635BFF] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
              {HERO_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Show hero slide ${idx + 1}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${
                      isSelected
                        ? 'w-7 bg-gradient-to-r from-[#635BFF] to-[#00BFA6]'
                        : 'w-2.5 bg-slate-300 hover:bg-[#A78BFA] dark:bg-white/25 dark:hover:bg-white/45'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNextSlide}
              aria-label="Next hero slide"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#EEF0FF] hover:text-[#635BFF] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
