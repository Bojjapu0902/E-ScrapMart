import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sellRequestsApi } from '../../services/api';
import { viewportOnce, staggerContainer, fadeUp } from '../../utils/animations';

const CAT_COLORS = {
  metal:    { bg: '#F3F4F6', text: '#374151' },
  plastic:  { bg: '#EFF6FF', text: '#1D4ED8' },
  paper:    { bg: '#FEFCE8', text: '#A16207' },
  ewaste:   { bg: '#F5F3FF', text: '#6D28D9' },
  glass:    { bg: '#ECFEFF', text: '#0E7490' },
  wood:     { bg: '#FFFBEB', text: '#B45309' },
  rubber:   { bg: '#FEF2F2', text: '#B91C1C' },
  textiles: { bg: '#FDF2F8', text: '#9D174D' },
};

const cardVariant = {
  hidden:  { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

function ProjectCard({ item }) {
  const images   = (item.images || []).filter(Boolean);
  const catCfg   = CAT_COLORS[item.category] || { bg: '#F3F4F6', text: '#374151' };
  const catLabel = item.category === 'ewaste'
    ? 'E-Waste'
    : (item.category?.charAt(0).toUpperCase() + item.category?.slice(1)) || '—';
  const date     = new Date(item.updatedAt || item.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short',
  });
  const location = [item.area, item.city].filter(Boolean).join(', ') || '—';
  const seller   = item.name || item.seller?.name || '—';
  const qty      = item.weight || item.minOrder
    ? `${item.weight || item.minOrder} ${item.unit || 'unit'}`
    : `1 ${item.unit || 'unit'}`;

  return (
    <motion.div
      className="bg-white rounded-2xl overflow-hidden border border-gray-100 group relative flex flex-col"
      whileHover={{ y: -6, boxShadow: '0 16px 40px rgba(0,0,0,0.13)' }}
      transition={{ duration: 0.25 }}
    >
      {/* Image */}
      <div className="relative overflow-hidden flex-shrink-0">
        {images[0] ? (
          <motion.img
            src={images[0]}
            alt={item.title}
            className="w-full h-44 object-cover"
            loading="lazy"
            whileHover={{ scale: 1.07 }}
            transition={{ duration: 0.35 }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-44 bg-gray-50 flex items-center justify-center">
            <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Category badge */}
        <div
          className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-bold"
          style={{ background: catCfg.bg, color: catCfg.text }}
        >
          {catLabel}
        </div>

        {/* Picked-up badge */}
        <div className="absolute top-2.5 right-2.5 bg-emerald-500 text-white text-[9px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
          <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Picked up
        </div>
      </div>

      {/* Body */}
      <div className="p-3.5 flex flex-col flex-1">
        <h3 className="font-semibold text-sm line-clamp-2 text-gray-900 mb-1.5 group-hover:text-primary transition">
          {item.title}
        </h3>

        <div className="flex items-baseline gap-1 mb-2">
          <span className="text-xl font-black text-primary">
            ₹{item.price?.toLocaleString('en-IN')}
          </span>
          <span className="text-xs text-gray-400">/{item.unit}</span>
          <span className="text-xs text-gray-400 ml-auto">{qty}</span>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            <span className="line-clamp-1">{location}</span>
          </span>
          <span className="flex-shrink-0">{date}</span>
        </div>

        <div className="flex items-center gap-1.5 mt-auto pt-2.5 border-t border-gray-50">
          <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {seller[0]?.toUpperCase() || '?'}
          </div>
          <span className="text-xs text-gray-600 line-clamp-1 flex-1">{seller}</span>
        </div>
      </div>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="w-full h-44 bg-gray-100" />
      <div className="p-3.5 space-y-2.5">
        <div className="h-3.5 bg-gray-100 rounded w-4/5" />
        <div className="h-3.5 bg-gray-100 rounded w-2/5" />
        <div className="h-3 bg-gray-100 rounded w-3/5" />
        <div className="h-3 bg-gray-100 rounded w-1/2 mt-3" />
      </div>
    </div>
  );
}

export default function RecentProjects() {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sellRequestsApi.getRecent()
      .then(d => setItems(d.requests || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (!loading && items.length === 0) return null;

  return (
    <section>
      {/* Header — matches FeaturedListings style */}
      <motion.div
        className="flex items-end justify-between mb-5"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        <div>
          <h2 className="section-title flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Completed
            </span>
            Recently Added Projects
          </h2>
          <p className="section-subtitle">Successful pickups from our service area</p>
        </div>
      </motion.div>

      {/* Grid — identical breakpoints to FeaturedListings */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          variants={staggerContainer(0.07, 0.15)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          {items.map(item => (
            <motion.div key={item._id} variants={cardVariant}>
              <ProjectCard item={item} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
