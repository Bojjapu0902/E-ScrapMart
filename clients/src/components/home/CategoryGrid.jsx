import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ChevronRight } from '../common/Icons';
import { motion } from 'framer-motion';
import { fadeUp, staggerContainer, viewportOnce } from '../../utils/animations';

const cardVariant = {
  hidden:  { opacity: 0, y: 24, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.38, ease: 'easeOut' } },
};

export default function CategoryGrid() {
  const { dispatch, categories } = useApp();
  const navigate = useNavigate();

  const handleClick = (slug) => {
    dispatch({ type: 'SET_CATEGORY', payload: slug });
    navigate('/listings');
  };

  if (!categories.length) return null;

  return (
    <section>
      <motion.div
        className="flex items-end justify-between mb-6"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        <div>
          <h2 className="section-title">We Accept These Appliances</h2>
          <p className="section-subtitle">
            Select your appliance type to see current listings &amp; estimated prices
          </p>
        </div>
        <motion.button
          onClick={() => { dispatch({ type: 'SET_CATEGORY', payload: 'all' }); navigate('/listings'); }}
          className="text-primary font-semibold text-sm hover:underline flex items-center gap-1 flex-shrink-0"
          whileHover={{ x: 3 }}
          whileTap={{ scale: 0.95 }}
        >
          View all <ChevronRight className="w-4 h-4" />
        </motion.button>
      </motion.div>

      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
        variants={staggerContainer(0.07, 0.15)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        {categories.map(cat => (
          <motion.button
            key={cat.slug}
            variants={cardVariant}
            whileHover={{ y: -5, boxShadow: '0 10px 28px rgba(0,0,0,0.12)' }}
            whileTap={{ scale: 0.96 }}
            onClick={() => handleClick(cat.slug)}
            className={`${cat.color} group rounded-2xl p-4 text-left flex items-center gap-3 border-2 border-transparent hover:border-primary/20 cursor-pointer`}
          >
            <motion.span
              className="text-3xl flex-shrink-0"
              whileHover={{ rotate: [0, -10, 10, 0], transition: { duration: 0.4 } }}
            >
              {cat.icon}
            </motion.span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-tight truncate">{cat.label}</p>
              <p className="text-xs opacity-60 mt-0.5 font-semibold">{cat.priceRange}</p>
              <p className="text-[10px] opacity-40 mt-0.5">{cat.count} listed</p>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-30 group-hover:opacity-70 flex-shrink-0 transition-opacity" />
          </motion.button>
        ))}
      </motion.div>

      <motion.div
        className="mt-4 flex items-center gap-2 text-xs text-ink-subtle bg-amber-50 border border-amber-100 rounded-xl px-4 py-3"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={viewportOnce}
        transition={{ delay: 0.4 }}
      >
        <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        Pickups are currently available only in <strong className="mx-1 text-amber-700">Kakinada and surrounding areas within 40 km</strong>. Prices shown are estimates and may vary by brand, age, and condition.
      </motion.div>
    </section>
  );
}
