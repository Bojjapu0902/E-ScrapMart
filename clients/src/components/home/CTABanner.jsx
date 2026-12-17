import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { viewportOnce } from '../../utils/animations';

const TRUST = ['✅ 100% Free Listing', '💰 Paid on Pickup', '🚛 We Come to You', '⚡ Done in 2 Min'];

export default function CTABanner() {
  return (
    <motion.section
      className="relative bg-primary rounded-3xl overflow-hidden"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.55, ease: 'easeOut' }}
    >
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Dot grid */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]">
          <defs>
            <pattern id="cta-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="white"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cta-dots)"/>
        </svg>
        {/* Glow blobs */}
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-accent-yellow/12 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 -left-12 w-56 h-56 bg-accent/10 rounded-full blur-3xl" />
        {/* Right-side decorative circle */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-white/5 translate-x-1/2" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full border border-white/4 translate-x-1/3" />
      </div>

      <div className="relative flex flex-col lg:flex-row items-center gap-8 md:gap-12 px-8 md:px-14 py-12 md:py-16">

        {/* ── Left: copy ── */}
        <motion.div
          className="flex-1 text-center lg:text-left"
          initial={{ opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          {/* Badge */}
          <span className="inline-flex items-center gap-2 bg-accent-yellow/10 border border-accent-yellow/22 text-accent-yellow text-xs font-bold px-4 py-1.5 rounded-full mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-yellow animate-pulse" />
            Free Doorstep Pickup · Cash or UPI
          </span>

          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 leading-tight">
            Ready to sell your<br className="hidden sm:block" /> old appliances?
          </h2>

          <p className="text-white/55 text-base leading-relaxed max-w-md lg:mx-0 mx-auto">
            List it free in under 2 minutes. We pick up from your doorstep anywhere within 40 km and pay you on the spot.
          </p>

          {/* Trust pills */}
          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-6 justify-center lg:justify-start">
            {TRUST.map(item => (
              <span key={item} className="text-white/45 text-sm font-medium">{item}</span>
            ))}
          </div>
        </motion.div>

        {/* ── Right: CTA card ── */}
        <motion.div
          className="flex-shrink-0 w-full sm:w-auto"
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={viewportOnce}
          transition={{ duration: 0.5, delay: 0.28 }}
        >
          <div
            className="bg-accent-yellow rounded-2xl px-8 py-8 flex flex-col items-center gap-5 min-w-[260px]"
            style={{ boxShadow: '0 24px 56px rgba(255,205,30,0.22), 0 0 0 1px rgba(255,205,30,0.3)' }}
          >
            {/* Icon */}
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-4xl select-none">
              💰
            </div>

            <div className="text-center">
              <p className="font-black text-primary text-xl leading-tight">Get the Best Price</p>
              <p className="text-primary/55 text-sm mt-1">for your old appliances</p>
            </div>

            <div className="flex flex-col gap-2.5 w-full">
              <motion.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/post-ad"
                  className="w-full bg-primary text-white font-black px-8 py-3.5 rounded-xl hover:bg-primary-light transition-colors text-sm text-center block"
                >
                  + Sell Now — Free
                </Link>
              </motion.span>
              <motion.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/listings"
                  className="w-full border-2 border-primary/20 text-primary font-bold px-8 py-3 rounded-xl hover:bg-primary/5 transition-colors text-sm text-center block"
                >
                  Browse Listings
                </Link>
              </motion.span>
            </div>
          </div>
        </motion.div>

      </div>
    </motion.section>
  );
}
