import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { motion } from 'framer-motion';
import { fadeUp, staggerContainer, slideRight } from '../../utils/animations';
import categoriesData from '../../data/categories.json';

/* ── Keyframes ───────────────────────────────────────────────── */
const INJECT_CSS = `
  @keyframes hero-card-in {
    from { opacity: 0; transform: translateY(20px) scale(0.96); }
    to   { opacity: 1; transform: translateY(0)    scale(1);    }
  }
  @keyframes hero-float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    40%       { transform: translateY(-10px) rotate(0.6deg); }
    70%       { transform: translateY(-5px) rotate(-0.4deg); }
  }
  @keyframes hero-prog-fill {
    from { width: 0%; }
    to   { width: 100%; }
  }
  @keyframes hero-blob-drift {
    0%, 100% { transform: scale(1)    translate(0,   0  ); }
    33%       { transform: scale(1.08) translate(12px, -8px); }
    66%       { transform: scale(0.96) translate(-6px, 6px ); }
  }
  @keyframes hero-circuit-pulse {
    0%, 100% { opacity: 0.045; }
    50%       { opacity: 0.08; }
  }
  .hero-card-in    { animation: hero-card-in    0.40s cubic-bezier(.22,.68,0,1.1) both; }
  .hero-float      { animation: hero-float      5.5s ease-in-out infinite; }
  .hero-prog       { animation: hero-prog-fill  3s linear both; }
  .hero-blob       { animation: hero-blob-drift 10s ease-in-out infinite; }
  .hero-circuit    { animation: hero-circuit-pulse 4s ease-in-out infinite; }
`;

/* ── Per-category accent colours ─────────────────────────────── */
const CAT_COLORS = {
  'refrigerator':    { light: '#EFF6FF', mid: '#BFDBFE', accent: '#3B82F6', dark: '#1D4ED8' },
  'washing-machine': { light: '#ECFEFF', mid: '#A5F3FC', accent: '#06B6D4', dark: '#0E7490' },
  'air-conditioner': { light: '#F0F9FF', mid: '#BAE6FD', accent: '#0EA5E9', dark: '#0369A1' },
  'microwave':       { light: '#FFF7ED', mid: '#FED7AA', accent: '#F97316', dark: '#C2410C' },
  'dishwasher':      { light: '#F0FDFA', mid: '#99F6E4', accent: '#14B8A6', dark: '#0F766E' },
  'mixer':           { light: '#FEFCE8', mid: '#FEF08A', accent: '#CA8A04', dark: '#A16207' },
  'kettle':          { light: '#FFFBEB', mid: '#FDE68A', accent: '#D97706', dark: '#B45309' },
  'toaster':         { light: '#FEF2F2', mid: '#FECACA', accent: '#EF4444', dark: '#B91C1C' },
  'vacuum-cleaner':  { light: '#FAF5FF', mid: '#E9D5FF', accent: '#A855F7', dark: '#7E22CE' },
  'hair-dryer':      { light: '#FDF2F8', mid: '#FBCFE8', accent: '#EC4899', dark: '#BE185D' },
  'electric-iron':   { light: '#F0FDF4', mid: '#BBF7D0', accent: '#16A34A', dark: '#15803D' },
};

const QUICK_TAGS = ['Refrigerator', 'Washing Machine', 'Air Conditioner', 'Microwave', 'Mixer', 'Electric Iron'];
const INTERVAL_MS = 3000;

/* ── Component ───────────────────────────────────────────────── */
export default function HeroSection() {
  const { dispatch, cities: citiesData } = useApp();
  const cityList  = citiesData?.cities || [];
  const navigate  = useNavigate();
  const cats      = categoriesData;

  const [query,   setQuery]   = useState('');
  const [city,    setCity]    = useState('');
  const [catIdx,  setCatIdx]  = useState(0);
  const [progKey, setProgKey] = useState(0);

  const timerRef    = useRef(null);
  const cssInjected = useRef(false);

  /* Inject keyframes once */
  useEffect(() => {
    if (cssInjected.current) return;
    const tag = document.createElement('style');
    tag.textContent = INJECT_CSS;
    document.head.appendChild(tag);
    cssInjected.current = true;
  }, []);

  /* Auto-advance timer — restartable */
  const startTimer = useCallback(() => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCatIdx(i  => (i + 1) % cats.length);
      setProgKey(k => k + 1);
    }, INTERVAL_MS);
  }, [cats.length]);

  useEffect(() => {
    startTimer();
    return () => clearInterval(timerRef.current);
  }, [startTimer]);

  /* Manual dot navigation */
  const goTo = (i) => {
    setCatIdx(i);
    setProgKey(k => k + 1);
    startTimer();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch({ type: 'SET_SEARCH', payload: query });
    if (city) dispatch({ type: 'SET_CITY', payload: city });
    navigate('/listings');
  };

  const handleTag = (tag) => {
    dispatch({ type: 'SET_SEARCH', payload: tag });
    navigate('/listings');
  };

  const cat    = cats[catIdx];
  const colors = CAT_COLORS[cat.id] || { light: '#F8FAFC', mid: '#E2E8F0', accent: '#64748B', dark: '#475569' };

  return (
    <section className="relative hero-gradient overflow-hidden py-14 md:py-20 px-4">

      {/* ════════════════════════════════════════
          BACKGROUND PATTERN
      ════════════════════════════════════════ */}
      <div className="absolute inset-0 pointer-events-none">

        {/* Fine dot grid */}
        <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.055 }}>
          <defs>
            <pattern id="hdots" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1.5" fill="white"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hdots)"/>
        </svg>

        {/* Circuit-board trace lines */}
        <svg
          className="absolute inset-0 w-full h-full hero-circuit"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Horizontal traces */}
          <line x1="0"   y1="22%" x2="38%" y2="22%" stroke="white" strokeWidth="1" strokeDasharray="50,18"/>
          <line x1="62%" y1="22%" x2="100%" y2="22%" stroke="white" strokeWidth="1" strokeDasharray="50,18"/>
          <line x1="0"   y1="78%" x2="42%" y2="78%" stroke="white" strokeWidth="1" strokeDasharray="44,22"/>
          <line x1="58%" y1="78%" x2="100%" y2="78%" stroke="white" strokeWidth="1" strokeDasharray="44,22"/>
          {/* Vertical traces */}
          <line x1="18%" y1="0"   x2="18%" y2="35%" stroke="white" strokeWidth="1" strokeDasharray="30,15"/>
          <line x1="18%" y1="65%" x2="18%" y2="100%" stroke="white" strokeWidth="1" strokeDasharray="30,15"/>
          <line x1="82%" y1="0"   x2="82%" y2="30%" stroke="white" strokeWidth="1" strokeDasharray="25,20"/>
          <line x1="82%" y1="70%" x2="82%" y2="100%" stroke="white" strokeWidth="1" strokeDasharray="25,20"/>
          {/* Corner L-joints */}
          <line x1="18%" y1="22%" x2="18%" y2="35%" stroke="white" strokeWidth="1"/>
          <line x1="82%" y1="22%" x2="82%" y2="30%" stroke="white" strokeWidth="1"/>
          <line x1="18%" y1="65%" x2="18%" y2="78%" stroke="white" strokeWidth="1"/>
          <line x1="82%" y1="70%" x2="82%" y2="78%" stroke="white" strokeWidth="1"/>
          {/* Junction nodes */}
          <circle cx="18%" cy="22%" r="4.5" fill="white" opacity="0.9"/>
          <circle cx="82%" cy="22%" r="4.5" fill="white" opacity="0.9"/>
          <circle cx="18%" cy="78%" r="4.5" fill="white" opacity="0.9"/>
          <circle cx="82%" cy="78%" r="4.5" fill="white" opacity="0.9"/>
          {/* Accent node dots */}
          <circle cx="50%" cy="10%" r="3" fill="#23E5DB" opacity="0.9"/>
          <circle cx="10%" cy="50%" r="3" fill="#23E5DB" opacity="0.7"/>
          <circle cx="90%" cy="50%" r="3" fill="#FFCD1E" opacity="0.8"/>
          <circle cx="50%" cy="90%" r="3" fill="#FFCD1E" opacity="0.7"/>
          {/* Small mini-pads (PCB style) */}
          <rect x="calc(18% - 5px)" y="calc(22% - 5px)" width="10" height="10" rx="2" fill="none" stroke="white" strokeWidth="1" opacity="0.5"/>
          <rect x="calc(82% - 5px)" y="calc(78% - 5px)" width="10" height="10" rx="2" fill="none" stroke="white" strokeWidth="1" opacity="0.5"/>
        </svg>

        {/* Glow blobs */}
        <div
          className="hero-blob absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl"
          style={{ background: 'rgba(35,229,219,0.13)' }}
        />
        <div
          className="hero-blob absolute -bottom-24 right-0 w-80 h-80 rounded-full blur-3xl"
          style={{ background: 'rgba(255,205,30,0.11)', animationDelay: '4s' }}
        />
        <div
          className="hero-blob absolute top-1/3 right-1/3 w-64 h-64 rounded-full blur-3xl"
          style={{ background: 'rgba(35,229,219,0.05)', animationDelay: '2s' }}
        />
      </div>

      {/* ════════════════════════════════════════
          CONTENT GRID
      ════════════════════════════════════════ */}
      <div className="relative max-w-6xl mx-auto grid md:grid-cols-12 gap-10 md:gap-14 items-center">

        {/* ── LEFT: hero copy + search ── */}
        <motion.div
          className="md:col-span-7 text-white text-center md:text-left"
          variants={staggerContainer(0.12, 0.05)}
          initial="hidden"
          animate="visible"
        >
          {/* Live badge */}
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-5 backdrop-blur-sm"
          >
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"/>
            <span>Serving Kakinada &amp; 40 km radius — Free Doorstep Pickup</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 variants={fadeUp} className="text-3xl sm:text-5xl font-black leading-tight mb-3">
            Sell Your Old Appliances<br/>
            <span className="text-accent-yellow">Get Paid Instantly</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p variants={fadeUp} className="text-white/70 text-base sm:text-lg mb-8 max-w-lg md:mx-0 mx-auto">
            Kakinada's trusted platform — we pick up from your doorstep and pay on the spot
          </motion.p>

          {/* Search form */}
          <motion.form
            variants={fadeUp}
            onSubmit={handleSearch}
            className="bg-white rounded-2xl p-2 shadow-2xl max-w-xl md:mx-0 mx-auto"
            whileHover={{ boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex items-center gap-2 px-3 sm:border-r border-line min-w-fit">
                <svg className="w-4 h-4 text-ink-subtle flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                <select
                  className="text-gray-600 text-sm border-0 p-0 bg-transparent outline-none"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                >
                  <option value="">All India</option>
                  {cityList.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <input
                type="text"
                placeholder="Search — refrigerator, washing machine, AC..."
                className="flex-1 px-4 py-2.5 text-sm text-gray-700 outline-none"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="bg-primary text-white font-bold px-8 py-2.5 rounded-xl hover:bg-primary-light transition sm:rounded-l-none"
              >
                Search
              </motion.button>
            </div>
          </motion.form>

          {/* Quick tags */}
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap gap-2 justify-center md:justify-start mt-5"
          >
            <span className="text-white/50 text-sm self-center">Popular:</span>
            {QUICK_TAGS.map((tag, i) => (
              <motion.button
                key={tag}
                onClick={() => handleTag(tag)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.55 + i * 0.07, duration: 0.3 }}
                whileHover={{ scale: 1.08, backgroundColor: 'rgba(255,255,255,0.25)' }}
                whileTap={{ scale: 0.94 }}
                className="bg-white/15 hover:bg-white/25 text-white text-xs px-3 py-1.5 rounded-full border border-white/20 transition"
              >
                {tag}
              </motion.button>
            ))}
          </motion.div>
        </motion.div>

        {/* ── RIGHT: category carousel ── */}
        <motion.div
          className="md:col-span-5 flex justify-center"
          variants={slideRight}
          initial="hidden"
          animate="visible"
        >
          <div
            className="hero-float w-full max-w-[300px] sm:max-w-[320px] rounded-3xl overflow-hidden"
            style={{ boxShadow: '0 28px 64px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.08)' }}
          >

            {/* ── Card header — accent-tinted ── */}
            <div
              className="relative px-5 pt-5 pb-6 flex flex-col items-center text-center"
              style={{
                background: `linear-gradient(150deg, ${colors.light} 0%, ${colors.mid} 100%)`,
                transition: 'background 0.5s ease',
              }}
            >
              {/* "What we accept" label */}
              <div className="w-full flex items-center justify-between mb-1">
                <span
                  className="text-[10px] font-black tracking-widest uppercase"
                  style={{ color: colors.accent }}
                >
                  What We Accept
                </span>
                {/* Counter badge */}
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: colors.accent + '1a',
                    color: colors.dark,
                    border: `1px solid ${colors.accent}33`,
                  }}
                >
                  {catIdx + 1} / {cats.length}
                </span>
              </div>

              {/* Large emoji — key forces remount → CSS animation reruns */}
              <div
                key={`em-${catIdx}`}
                className="hero-card-in text-[72px] leading-none my-4 select-none"
                style={{ filter: `drop-shadow(0 6px 16px ${colors.accent}55)` }}
              >
                {cat.icon}
              </div>

              {/* Category name */}
              <h3
                key={`nm-${catIdx}`}
                className="hero-card-in font-black text-xl leading-tight"
                style={{ color: colors.dark, animationDelay: '0.05s' }}
              >
                {cat.label}
              </h3>
            </div>

            {/* ── Card body — white ── */}
            <div className="bg-white px-5 pt-4 pb-5">

              {/* Description */}
              <p
                key={`ds-${catIdx}`}
                className="hero-card-in text-[12px] text-ink-muted text-center leading-relaxed mb-4"
                style={{ animationDelay: '0.07s' }}
              >
                {cat.description}
              </p>

              {/* Price + count */}
              <div
                key={`mt-${catIdx}`}
                className="hero-card-in flex items-center justify-between mb-4 px-1"
                style={{ animationDelay: '0.10s' }}
              >
                <div>
                  <p className="text-[10px] text-ink-subtle font-medium mb-0.5">Est. price range</p>
                  <p className="font-black text-sm" style={{ color: colors.accent }}>
                    {cat.priceRange}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-ink-subtle font-medium mb-0.5">Listed nearby</p>
                  <p className="font-black text-sm text-ink">{cat.count}+ items</p>
                </div>
              </div>

              {/* Subcategory chips (first 3) */}
              <div
                key={`sc-${catIdx}`}
                className="hero-card-in flex flex-wrap gap-1 justify-center mb-4"
                style={{ animationDelay: '0.12s' }}
              >
                {cat.subcategories.slice(0, 3).map(sub => (
                  <span
                    key={sub}
                    className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                    style={{
                      background: colors.accent + '14',
                      color: colors.dark,
                      border: `1px solid ${colors.accent}22`,
                    }}
                  >
                    {sub}
                  </span>
                ))}
              </div>

              {/* CTA */}
              <button
                onClick={() => { dispatch({ type: 'SET_SEARCH', payload: cat.label }); navigate('/listings'); }}
                className="w-full font-bold py-2.5 rounded-xl text-sm transition-all hover:brightness-90 active:scale-95 mb-4"
                style={{ background: colors.accent, color: 'white' }}
              >
                Sell Yours →
              </button>

              {/* Progress bar */}
              <div className="h-1 bg-gray-100 rounded-full overflow-hidden mb-3">
                <div
                  key={`pb-${progKey}`}
                  className="hero-prog h-full rounded-full"
                  style={{
                    background: colors.accent,
                    animationDuration: `${INTERVAL_MS}ms`,
                  }}
                />
              </div>

              {/* Dot navigation */}
              <div className="flex items-center justify-center gap-1">
                {cats.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    aria-label={cats[i].label}
                    className="rounded-full transition-all duration-300 focus:outline-none"
                    style={{
                      width:  catIdx === i ? 18 : 6,
                      height: 6,
                      background: catIdx === i ? colors.accent : '#E2E8F0',
                    }}
                  />
                ))}
              </div>
            </div>

          </div>
        </motion.div>

      </div>
    </section>
  );
}
