import React, { useState, useEffect, useRef } from 'react';

/* ── Custom keyframes ────────────────────────────────────────── */
const INJECT_CSS = `
  @keyframes hiw-tip-in {
    from { opacity: 0; transform: translateX(-50%) translateY(10px) scale(0.94); }
    to   { opacity: 1; transform: translateX(-50%) translateY(0)    scale(1);    }
  }
  @keyframes hiw-step-up {
    from { opacity: 0; transform: translateY(28px); }
    to   { opacity: 1; transform: translateY(0);    }
  }
  @keyframes hiw-icon-pulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(255,205,30,0);    }
    50%      { box-shadow: 0 0 0 10px rgba(255,205,30,0.14); }
  }
  @keyframes hiw-line-draw {
    from { width: 0;    }
    to   { width: 100%; }
  }
  .hiw-tip-in   { animation: hiw-tip-in   0.24s cubic-bezier(.22,.68,0,1.15) forwards; }
  .hiw-step-up  { animation: hiw-step-up  0.50s cubic-bezier(.22,.68,0,1.2)  both; }
  .hiw-line-in  { animation: hiw-line-draw 0.45s ease forwards; }
`;

/* ── Step icons (clean, 28 × 28) ─────────────────────────────── */
const IconCamera = () => (
  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
  </svg>
);
const IconClipboard = () => (
  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
  </svg>
);
const IconTruck = () => (
  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M8 17H5a2 2 0 01-2-2V7a2 2 0 012-2h9l4 4v6a2 2 0 01-2 2h-1M8 17a2 2 0 100 4 2 2 0 000-4zm9 0a2 2 0 100 4 2 2 0 000-4z"/>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14 5v4h5"/>
  </svg>
);
const IconRupee = () => (
  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M9 8h6M9 12h6m-6 0l4 6M9 8a3 3 0 100 4"/>
  </svg>
);

/* ── Step data ────────────────────────────────────────────────── */
const STEPS = [
  {
    Icon: IconCamera,
    tag: 'Step 01',
    label: 'List',
    title: 'List Your Appliance',
    desc: 'Snap a few photos, choose your appliance type, and submit — completely free. Done in under 2 minutes, no paperwork.',
    detail: '📸 Free · Takes 2 minutes',
    accent: '#23E5DB',
  },
  {
    Icon: IconClipboard,
    tag: 'Step 02',
    label: 'Review',
    title: 'Admin Reviews',
    desc: 'Our team reviews your listing and confirms eligibility based on appliance type and your location within the 40 km Kakinada service zone.',
    detail: '✅ Within 24 hours',
    accent: '#23E5DB',
  },
  {
    Icon: IconTruck,
    tag: 'Step 03',
    label: 'Pickup',
    title: 'Schedule Pickup',
    desc: 'Once approved, we call to fix a time. Our team drives directly to your doorstep — you stay home, we do the heavy lifting.',
    detail: '🚛 Doorstep · Your schedule',
    accent: '#FFCD1E',
  },
  {
    Icon: IconRupee,
    tag: 'Step 04',
    label: 'Get Paid',
    title: 'Get Paid on the Spot',
    desc: 'Our team arrives, inspects the appliance, and pays you instantly — cash or UPI. No delays, no hidden deductions, ever.',
    detail: '💰 Cash or UPI · Instant',
    accent: '#FFCD1E',
  },
];

/* ── Tooltip card ────────────────────────────────────────────── */
function Tooltip({ step }) {
  return (
    <div
      className="hiw-tip-in absolute z-30 pointer-events-none"
      style={{
        bottom: 'calc(100% + 18px)',
        left: '50%',
        width: 252,
      }}
    >
      {/* Card */}
      <div
        className="rounded-2xl p-4 text-left shadow-2xl"
        style={{
          background: 'linear-gradient(145deg, #001A1E 0%, #002830 100%)',
          border: `1.5px solid ${step.accent}44`,
          boxShadow: `0 12px 40px rgba(0,0,0,0.55), 0 0 0 1px ${step.accent}18`,
        }}
      >
        {/* Tag */}
        <span
          className="inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full mb-3 tracking-wide"
          style={{
            background: `${step.accent}18`,
            color: step.accent,
            border: `1px solid ${step.accent}33`,
          }}
        >
          {step.tag}
        </span>

        {/* Title */}
        <h4 className="font-bold text-white text-sm leading-snug mb-2">
          {step.title}
        </h4>

        {/* Divider */}
        <div className="h-px mb-3" style={{ background: `${step.accent}20` }} />

        {/* Description */}
        <p className="text-white/55 text-xs leading-relaxed mb-3">
          {step.desc}
        </p>

        {/* Detail pill */}
        <div
          className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full"
          style={{
            background: `${step.accent}14`,
            color: step.accent,
            border: `1px solid ${step.accent}2a`,
          }}
        >
          {step.detail}
        </div>
      </div>

      {/* Arrow caret */}
      <div className="absolute left-1/2 -translate-x-1/2 -bottom-[7px] w-3.5 h-3.5 rotate-45 rounded-sm"
        style={{
          background: '#002830',
          border: `1.5px solid ${step.accent}44`,
          borderTop: 'none',
          borderLeft: 'none',
        }}
      />
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────── */
export default function HowItWorks() {
  const [hovered,  setHovered]  = useState(null);
  const [entered,  setEntered]  = useState(false);
  const [stepsIn,  setStepsIn]  = useState([false, false, false, false]);
  const sectionRef  = useRef(null);
  const cssInjected = useRef(false);

  /* Inject keyframes once */
  useEffect(() => {
    if (cssInjected.current) return;
    const tag = document.createElement('style');
    tag.textContent = INJECT_CSS;
    document.head.appendChild(tag);
    cssInjected.current = true;
  }, []);

  /* Scroll trigger */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setEntered(true); obs.disconnect(); } },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* Stagger steps in */
  useEffect(() => {
    if (!entered) return;
    [0, 140, 280, 420].forEach((delay, i) =>
      setTimeout(() =>
        setStepsIn(prev => { const n = [...prev]; n[i] = true; return n; }), delay)
    );
  }, [entered]);

  return (
    <section
      ref={sectionRef}
      className="relative rounded-3xl overflow-visible"
      style={{ background: 'linear-gradient(145deg, #001E22 0%, #002F34 50%, #003840 100%)' }}
    >
      {/* Dot grid bg */}
      <div className="absolute inset-0 pointer-events-none rounded-3xl overflow-hidden">
        <svg className="absolute inset-0 w-full h-full opacity-[0.045]">
          <defs>
            <pattern id="hiw-grid" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="white"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hiw-grid)"/>
        </svg>
        <div className="absolute -top-20 -left-20 w-56 h-56 rounded-full bg-accent/8 blur-3xl"/>
        <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-accent-yellow/7 blur-3xl"/>
      </div>

      <div className="relative px-6 md:px-14 py-10 md:py-14">

        {/* ── Header ── */}
        <div
          className="text-center mb-12 transition-all duration-700"
          style={{ opacity: entered ? 1 : 0, transform: entered ? 'none' : 'translateY(20px)' }}
        >
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 text-accent text-xs font-bold px-4 py-1.5 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"/>
            Simple 4-Step Process
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">
            How It Works
          </h2>
          <p className="text-white/45 text-sm">
            Hover each step to learn what happens — from listing to cash in hand
          </p>
        </div>

        {/* ── Steps row ── */}
        <div className="grid grid-cols-2 sm:flex sm:items-start sm:justify-between relative gap-y-8 sm:gap-y-0">

          {STEPS.map((step, i) => {
            const isHovered = hovered === i;
            const showLine  = i < 3; // connector after each except last

            return (
              <React.Fragment key={i}>

                {/* ── Step node ── */}
                <div
                  className={`relative flex flex-col items-center sm:flex-1 ${stepsIn[i] ? 'hiw-step-up' : 'opacity-0'}`}
                  style={{ animationDelay: `${i * 140}ms` }}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  /* Mobile tap support */
                  onClick={() => setHovered(hovered === i ? null : i)}
                >
                  {/* Tooltip — desktop only (avoids viewport overflow in mobile grid) */}
                  {isHovered && (
                    <div className="hidden sm:block">
                      <Tooltip step={step} />
                    </div>
                  )}

                  {/* Icon circle */}
                  <div
                    className="relative w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center cursor-pointer select-none"
                    style={{
                      background: isHovered
                        ? `linear-gradient(135deg, ${step.accent}22, ${step.accent}0a)`
                        : 'rgba(255,255,255,0.05)',
                      border: `2px solid ${isHovered ? step.accent : 'rgba(255,255,255,0.12)'}`,
                      color: isHovered ? step.accent : 'rgba(255,255,255,0.55)',
                      transform: isHovered ? 'translateY(-6px) scale(1.08)' : 'none',
                      boxShadow: isHovered
                        ? `0 12px 32px rgba(0,0,0,0.4), 0 0 0 6px ${step.accent}14`
                        : '0 4px 16px rgba(0,0,0,0.25)',
                      transition: 'all 0.25s cubic-bezier(.22,.68,0,1.2)',
                    }}
                  >
                    <step.Icon />

                    {/* Step number badge */}
                    <span
                      className="absolute -top-2 -right-2 text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center"
                      style={{
                        background: isHovered ? step.accent : 'rgba(255,255,255,0.12)',
                        color: isHovered ? '#002F34' : 'rgba(255,255,255,0.6)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {i + 1}
                    </span>
                  </div>

                  {/* Label below icon */}
                  <span
                    className="mt-3 text-xs font-bold tracking-wide transition-colors duration-200"
                    style={{ color: isHovered ? step.accent : 'rgba(255,255,255,0.35)' }}
                  >
                    {step.label}
                  </span>
                </div>

                {/* ── Connector line (hidden on mobile 2-col grid) ── */}
                {showLine && (
                  <div className="hidden sm:flex flex-1 items-center pt-7 md:pt-8 px-1 md:px-2">
                    <div
                      className="relative w-full h-px"
                      style={{ background: 'rgba(255,255,255,0.08)' }}
                    >
                      {/* Arrow chevron in centre */}
                      <svg
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3"
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                        style={{ color: (hovered !== null && hovered > i) ? STEPS[i].accent : 'rgba(255,255,255,0.18)' }}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7"/>
                      </svg>
                      {/* Fill segment when step to the left is hovered or passed */}
                      {hovered !== null && hovered > i && (
                        <div
                          className="absolute inset-y-0 left-0 hiw-line-in"
                          style={{ background: STEPS[i].accent, borderRadius: 2 }}
                        />
                      )}
                    </div>
                  </div>
                )}

              </React.Fragment>
            );
          })}
        </div>

        {/* ── Mobile active-step detail card ── */}
        {hovered !== null && (
          <div
            className="sm:hidden mt-6 rounded-2xl p-4"
            style={{
              background: 'rgba(0,40,48,0.85)',
              border: `1.5px solid ${STEPS[hovered].accent}33`,
            }}
          >
            <span
              className="inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full mb-2 tracking-wide"
              style={{
                background: `${STEPS[hovered].accent}18`,
                color: STEPS[hovered].accent,
                border: `1px solid ${STEPS[hovered].accent}33`,
              }}
            >
              {STEPS[hovered].tag}
            </span>
            <h4 className="font-bold text-white text-sm leading-snug mb-2">
              {STEPS[hovered].title}
            </h4>
            <p className="text-white/55 text-xs leading-relaxed mb-3">
              {STEPS[hovered].desc}
            </p>
            <span
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full"
              style={{
                background: `${STEPS[hovered].accent}14`,
                color: STEPS[hovered].accent,
                border: `1px solid ${STEPS[hovered].accent}2a`,
              }}
            >
              {STEPS[hovered].detail}
            </span>
          </div>
        )}

        {/* ── "Hover/Tap a step" hint ── */}
        <div
          className="flex items-center justify-center gap-2 mt-8 transition-all duration-700 delay-500"
          style={{ opacity: entered ? 1 : 0 }}
        >
          <svg className="w-3.5 h-3.5 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"/>
          </svg>
          <span className="text-white/20 text-[11px] font-medium tracking-wide">
            <span className="hidden sm:inline">Hover</span><span className="sm:hidden">Tap</span> each step for details
          </span>
        </div>

        {/* ── CTA ── */}
        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 transition-all duration-700 delay-700"
          style={{ opacity: entered ? 1 : 0, transform: entered ? 'none' : 'translateY(12px)' }}
        >
          <a
            href="/post-ad"
            className="inline-flex items-center gap-2 font-black px-6 py-3 rounded-xl text-sm transition-all hover:brightness-95 active:scale-95"
            style={{
              background: '#FFCD1E',
              color: '#002F34',
              boxShadow: '0 4px 20px rgba(255,205,30,0.28)',
            }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/>
            </svg>
            List Your Appliance — Free
          </a>
          <p className="text-white/30 text-xs text-center">
            Kakinada &amp; 40 km surrounds &nbsp;·&nbsp; Cash or UPI on pickup day
          </p>
        </div>

      </div>
    </section>
  );
}
