import React from 'react';
import { motion } from 'framer-motion';
import { viewportOnce } from '../../utils/animations';

const FEATURES = [
  {
    icon: '🚪',
    title: 'Free Doorstep Pickup',
    desc: 'No need to transport heavy appliances. Our team comes directly to your home at a time that suits you.',
    color: '#3B82F6',
    bg: '#EFF6FF',
  },
  {
    icon: '💵',
    title: 'Instant Cash Payment',
    desc: 'Get paid on the spot when our team collects — cash or UPI. No waiting, no follow-ups.',
    color: '#F59E0B',
    bg: '#FFFBEB',
  },
  {
    icon: '📍',
    title: 'Local Pickup Team',
    desc: 'We operate within 10–40 km of our service location. Local team means fast response and same or next-day pickup.',
    color: '#10B981',
    bg: '#F0FDF4',
  },
  {
    icon: '⚖️',
    title: 'Fair Market Pricing',
    desc: 'Transparent, competitive prices based on brand, age, and condition — no lowballing, ever.',
    color: '#8B5CF6',
    bg: '#F5F3FF',
  },
  {
    icon: '⚡',
    title: 'List in 2 Minutes',
    desc: 'Take a photo, choose the appliance type, and submit. Simple form, no paperwork, no haggling.',
    color: '#F97316',
    bg: '#FFF7ED',
  },
  {
    icon: '♻️',
    title: 'Responsible Recycling',
    desc: 'All collected appliances are responsibly refurbished or recycled — keeping e-waste out of landfills.',
    color: '#14B8A6',
    bg: '#F0FDFA',
  },
];

const cardV = {
  hidden:  { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.48, ease: 'easeOut' } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } };

export default function WhyChooseUs() {
  return (
    <section className="relative">

      {/* Section header */}
      <div className="text-center mb-12">
        <motion.span
          className="inline-flex items-center gap-2 bg-primary/5 border border-primary/12 text-primary text-xs font-bold px-4 py-1.5 rounded-full mb-4"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.4 }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          Why - ScrapConnect
        </motion.span>

        <motion.h2
          className="text-3xl md:text-4xl font-black text-gray-900 mb-3 leading-tight"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          Why Choose Us?
        </motion.h2>

        <motion.p
          className="text-gray-500 text-base max-w-sm mx-auto"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.4, delay: 0.14 }}
        >
          The easiest way to sell old appliances in our service locations
        </motion.p>
      </div>

      {/* Feature cards */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        {FEATURES.map(({ icon, title, desc, color, bg }) => (
          <motion.div
            key={title}
            variants={cardV}
            className="group relative bg-white rounded-2xl border border-gray-100 p-6 overflow-hidden cursor-default"
            whileHover={{
              y: -5,
              borderColor: 'transparent',
              boxShadow: `0 20px 44px -8px ${color}22, 0 0 0 1.5px ${color}28`,
            }}
            transition={{ duration: 0.22 }}
          >
            {/* Top accent bar — visible on hover */}
            <div
              className="absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
              style={{ background: `linear-gradient(90deg, ${color}, ${color}70)` }}
            />

            {/* Icon badge */}
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-5 transition-transform duration-300 group-hover:scale-110 origin-left"
              style={{ background: bg, border: `1.5px solid ${color}20` }}
            >
              {icon}
            </div>

            {/* Title */}
            <h3
              className="font-bold text-gray-900 text-[15px] mb-2 leading-snug transition-colors duration-200"
              style={{ '--hover-color': color }}
            >
              {title}
            </h3>

            {/* Description */}
            <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>

            {/* Bottom corner glow dot */}
            <div
              className="absolute bottom-4 right-4 w-2 h-2 rounded-full opacity-0 group-hover:opacity-50 transition-all duration-300"
              style={{ background: color, boxShadow: `0 0 8px ${color}` }}
            />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
