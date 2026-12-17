import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StarRating from './StarRating';
import Badge from './Badge';
import { MapPinIcon, ScaleIcon, StarIcon, CheckIcon, HeartIcon } from './Icons';
import { motion } from 'framer-motion';

export default function ListingCard({ listing, layout = 'grid' }) {
  const { toggleSave, isSaved, categories, isLoggedIn, openLoginModal } = useApp();
  const id     = listing._id || listing.id;
  const saved  = isLoggedIn && isSaved(id);
  const cat    = categories.find(c => c.slug === listing.category);

  const seller = listing.seller || {};

  const postedLabel = listing.postedDate
    ? new Date(listing.postedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : listing.posted || '';

  if (layout === 'list') {
    return (
      <motion.div
        whileHover={{ y: -3, boxShadow: '0 12px 28px rgba(0,0,0,0.10)' }}
        transition={{ duration: 0.22 }}
      >
        <Link
          to={`/listing/${id}`}
          className="flex gap-4 bg-white rounded-2xl border border-gray-100 p-4 group"
        >
          <div className="relative flex-shrink-0">
            <img
              src={listing.images?.[0] || 'https://via.placeholder.com/128x112?text=No+Image'}
              alt={listing.title}
              className="w-24 h-20 sm:w-32 sm:h-28 object-cover rounded-xl"
              loading="lazy"
            />
            {listing.featured && (
              <span className="absolute top-1.5 left-1.5 badge bg-yellow-100 text-yellow-800 text-xs flex items-center gap-1">
                <StarIcon className="w-3 h-3" filled /> Featured
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold text-ink group-hover:text-primary transition line-clamp-1">{listing.title}</h3>
              <div className="flex-shrink-0 text-right">
                <span className="text-lg font-black text-primary">₹{listing.price}</span>
                <span className="text-xs text-ink-muted">/{listing.unit}</span>
              </div>
            </div>
            <p className="text-xs text-ink-muted mt-1 line-clamp-2">{listing.description}</p>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-ink-muted">
              <span className="flex items-center gap-1">
                <MapPinIcon className="w-3 h-3" />
                {listing.area}{listing.area && ', '}{listing.city}
              </span>
              {listing.weight && (
                <span className="flex items-center gap-1">
                  <ScaleIcon className="w-3 h-3" /> {listing.weight}
                </span>
              )}
              {cat && <span className={`badge ${cat.color}`}>{cat.icon} {cat.label}</span>}
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                  {seller.name?.[0] || '?'}
                </div>
                <span className="text-xs text-gray-600">{seller.name}</span>
                {seller.verified && (
                  <span className="w-4 h-4 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                    <CheckIcon className="w-2.5 h-2.5" />
                  </span>
                )}
                {seller.rating > 0 && <StarRating rating={seller.rating} size="xs" />}
              </div>
              <span className="text-xs text-ink-subtle">{postedLabel}</span>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  /* ── Grid layout ── */
  return (
    <motion.div
      className="bg-white rounded-2xl overflow-hidden border border-gray-100 group relative"
      whileHover={{ y: -6, boxShadow: '0 16px 40px rgba(0,0,0,0.13)' }}
      transition={{ duration: 0.25 }}
    >
      <motion.button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isLoggedIn) { openLoginModal(); return; }
          toggleSave(id);
        }}
        className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center shadow transition-colors ${saved ? 'bg-red-500 text-white' : 'bg-white/90 text-ink-subtle hover:text-red-400'}`}
        aria-label={saved ? 'Unsave' : 'Save'}
        whileHover={{ scale: 1.2 }}
        whileTap={{ scale: 0.85 }}
      >
        <HeartIcon className="w-4 h-4" filled={saved} />
      </motion.button>

      <Link to={`/listing/${id}`} className="block">
        <div className="relative overflow-hidden">
          <motion.img
            src={listing.images?.[0] || 'https://via.placeholder.com/400x176?text=No+Image'}
            alt={listing.title}
            className="w-full h-44 object-cover"
            loading="lazy"
            whileHover={{ scale: 1.07 }}
            transition={{ duration: 0.35 }}
          />
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
            {listing.featured && (
              <Badge type="featured">
                <StarIcon className="w-3 h-3" filled /> Featured
              </Badge>
            )}
            {cat && <span className={`badge ${cat.color} text-xs`}>{cat.icon} {cat.label}</span>}
          </div>
        </div>

        <div className="p-3.5">
          <h3 className="font-semibold text-sm line-clamp-2 text-ink mb-1.5 group-hover:text-primary transition">{listing.title}</h3>
          <div className="flex items-baseline gap-1 mb-2">
            <span className="text-xl font-black text-primary">₹{listing.price}</span>
            <span className="text-xs text-ink-muted">/{listing.unit}</span>
            {listing.weight && listing.weight !== 'N/A' && (
              <span className="text-xs text-ink-subtle ml-auto">Qty: {listing.weight}</span>
            )}
          </div>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span className="flex items-center gap-1">
              <MapPinIcon className="w-3 h-3" />
              <span className="line-clamp-1">{listing.area}{listing.area && ', '}{listing.city}</span>
            </span>
            <span>{postedLabel}</span>
          </div>

          <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-gray-50">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                {seller.name?.[0] || '?'}
              </div>
              <span className="text-xs text-gray-600 line-clamp-1">{seller.name}</span>
              {seller.verified && (
                <span className="w-4 h-4 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                  <CheckIcon className="w-2.5 h-2.5" />
                </span>
              )}
            </div>
            <span className="text-xs text-ink-subtle flex items-center gap-0.5">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {listing.views}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
