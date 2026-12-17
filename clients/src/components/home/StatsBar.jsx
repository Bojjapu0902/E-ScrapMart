import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion, useInView } from 'framer-motion';

/* ── Parse numeric value + suffix from strings like "1,000+", "40 km" ── */
function parseNum(val) {
  return parseInt(val.replace(/[^0-9]/g, ''), 10) || 0;
}
function getSuffix(val) {
  return val.replace(/^[\d,]+/, '').trim();
}

/* ── Animated count-up that fires once when the element enters view ── */
function CountUp({ target, suffix, duration = 1.8 }) {
  const [count, setCount]   = useState(0);
  const ref                 = useRef(null);
  const inView              = useInView(ref, { once: true, margin: '-60px' });

  useEffect(() => {
    if (!inView || target === 0) return;
    let frame;
    const start     = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / (duration * 1000), 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setCount(Math.floor(eased * target));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else setCount(target);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ── Icon accent colors, cycling per stat ── */
const ICON_COLORS = ['#23E5DB', '#FFCD1E', '#FF6B6B', '#A29BFE'];

const fadeUp = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.55, ease: 'easeOut' } },
};
const stagger = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.12 } },
};

export default function StatsBar() {
  const { stats } = useApp();
  if (!stats.length) return null;

  return (
    <section className="relative bg-primary overflow-hidden">

      {/* Ambient glow blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-10 left-1/4  w-64 h-64 rounded-full bg-accent/10  blur-3xl" />
        <div className="absolute -bottom-10 right-1/4 w-64 h-64 rounded-full bg-accent-yellow/8 blur-3xl" />
      </div>

      {/* Top hairline */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

      <div className="relative max-w-6xl mx-auto px-4 py-8 sm:py-10">
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-0"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {stats.map((s, i) => {
            const num    = parseNum(s.value);
            const suffix = getSuffix(s.value);
            const color  = ICON_COLORS[i % ICON_COLORS.length];
            const isLast = i === stats.length - 1;

            return (
              <motion.div
                key={s.label}
                variants={fadeUp}
                className={`relative flex flex-col items-center text-center px-6 py-6
                  ${!isLast ? 'md:border-r md:border-white/10' : ''}
                  ${i % 2 === 0 && i < stats.length - 1 ? 'border-b md:border-b-0 border-white/10' : ''}
                `}
              >
                {/* Icon badge */}
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl mb-3 flex-shrink-0"
                  style={{
                    background: `${color}18`,
                    border:     `1.5px solid ${color}35`,
                    boxShadow:  `0 0 14px 0 ${color}22`,
                  }}
                >
                  {s.icon}
                </div>

                {/* Animated number */}
                <div
                  className="text-3xl sm:text-4xl font-black leading-none tabular-nums mb-1"
                  style={{ color }}
                >
                  <CountUp target={num} suffix={suffix} />
                </div>

                {/* Label */}
                <div className="text-white font-semibold text-sm leading-tight mb-0.5">
                  {s.label}
                </div>

                {/* Description */}
                <div className="text-white/45 text-[11px] leading-snug max-w-[130px]">
                  {s.desc}
                </div>

                {/* Bottom accent line */}
                <div
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full opacity-60"
                  style={{ background: color }}
                />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Bottom hairline */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </section>
  );
}
