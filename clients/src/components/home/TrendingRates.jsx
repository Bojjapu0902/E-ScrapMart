import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const RATES = [
  { name: 'Refrigerator',    emoji: '🧊', from: 1500, to: 5000, color: '#3B82F6' },
  { name: 'Washing Machine', emoji: '🫧', from: 800,  to: 3000, color: '#06B6D4' },
  { name: 'Air Conditioner', emoji: '❄️', from: 2000, to: 8000, color: '#0EA5E9' },
  { name: 'Microwave Oven',  emoji: '📦', from: 300,  to: 1200, color: '#F97316' },
  { name: 'Mixer / Grinder', emoji: '🥤', from: 200,  to: 800,  color: '#EAB308' },
  { name: 'Vacuum Cleaner',  emoji: '💨', from: 400,  to: 2000, color: '#8B5CF6' },
  { name: 'Electric Iron',   emoji: '👔', from: 100,  to: 350,  color: '#10B981' },
  { name: 'Hair Dryer',      emoji: '💇', from: 100,  to: 500,  color: '#EC4899' },
];

const cardV = {
  hidden:  { opacity: 0, scale: 0.88 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.38, ease: 'easeOut' } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

export default function TrendingRates() {
  const navigate = useNavigate();

  return (
    <section className="relative bg-gradient-to-br from-[#001a1f] via-primary to-[#003840] rounded-3xl overflow-hidden">

      {/* Dot grid */}
      <div className="absolute inset-0 pointer-events-none">
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]">
          <defs>
            <pattern id="tr-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="white"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#tr-dots)"/>
        </svg>
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-accent/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-56 h-56 bg-accent-yellow/6 rounded-full blur-3xl" />
      </div>

      <div className="relative px-6 md:px-10 py-10 md:py-12">

        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 text-accent text-xs font-bold px-3.5 py-1.5 rounded-full mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              Live Pickup Prices
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
              Estimated Pickup Prices
            </h2>
            <p className="text-white/45 text-sm mt-1">
              What we pay for your appliances — updated regularly
            </p>
          </div>
          <button
            onClick={() => navigate('/listings')}
            className="flex items-center gap-1.5 text-sm text-accent font-semibold hover:text-white transition-colors"
          >
            View all listings
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Rate cards */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {RATES.map(({ name, emoji, from, to, color }) => (
            <motion.button
              key={name}
              variants={cardV}
              onClick={() => navigate('/listings')}
              className="group relative rounded-2xl p-4 flex flex-col items-center gap-2 text-center overflow-hidden border border-white/8 transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.04)' }}
              whileHover={{
                y: -5,
                backgroundColor: `${color}12`,
                borderColor: `${color}45`,
                boxShadow: `0 16px 36px rgba(0,0,0,0.35), 0 0 0 1px ${color}30, 0 0 20px ${color}14`,
              }}
            >
              {/* Emoji */}
              <span className="text-4xl leading-none transition-transform duration-300 group-hover:scale-110 select-none">
                {emoji}
              </span>

              {/* Name */}
              <span className="text-white/70 text-xs font-semibold leading-snug line-clamp-2 w-full">
                {name}
              </span>

              {/* Price divider */}
              <div className="mt-auto pt-2.5 border-t border-white/8 w-full text-center">
                <span className="text-[13px] font-black tabular-nums" style={{ color }}>
                  ₹{from.toLocaleString()}
                </span>
                <span className="text-white/25 text-xs font-medium mx-0.5">–</span>
                <span className="text-[13px] font-black tabular-nums" style={{ color }}>
                  ₹{to.toLocaleString()}
                </span>
              </div>

              {/* Glow dot bottom-right */}
              <div
                className="absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full opacity-0 group-hover:opacity-70 transition-opacity duration-300"
                style={{ background: color, boxShadow: `0 0 6px ${color}` }}
              />
            </motion.button>
          ))}
        </motion.div>

        {/* Disclaimer */}
        <p className="text-white/22 text-[11px] text-center mt-5 leading-relaxed">
          * Prices are indicative — final amount depends on brand, age, and condition of the appliance
        </p>
      </div>
    </section>
  );
}
