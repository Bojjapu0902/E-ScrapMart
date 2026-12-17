import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { listingsApi } from '../services/api';
import ImageGallery    from '../components/detail/ImageGallery';
import SellerCard      from '../components/detail/SellerCard';
import ChatBox         from '../components/detail/ChatBox';
import SafetyTips      from '../components/detail/SafetyTips';
import RelatedListings from '../components/detail/RelatedListings';
import Badge           from '../components/common/Badge';
import { ChevronRight, StarIcon, CheckIcon } from '../components/common/Icons';
import LoadingSpinner  from '../components/common/LoadingSpinner';
import { motion } from 'framer-motion';
import { fadeUp, slideRight, staggerContainer, viewportOnce } from '../utils/animations';

export default function ItemDetailPage() {
  const { id }                = useParams();
  const { toggleSave, isSaved, addRecentlyViewed, categories, isLoggedIn, openLoginModal } = useApp();
  const navigate              = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied,  setCopied]  = useState(false);

  useEffect(() => {
    setLoading(true);
    listingsApi.getOne(id)
      .then(res => {
        setListing(res.listing);
        addRecentlyViewed(res.listing._id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id]); // eslint-disable-line

  const saved = listing ? isSaved(listing._id) : false;
  const cat   = listing ? categories.find(c => c.slug === listing.category) : null;

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) return <LoadingSpinner message="Loading listing..." />;

  if (!listing) {
    return (
      <div className="page-container text-center py-20">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-xl font-bold text-gray-700 mb-2">Listing Not Found</h2>
        <p className="text-ink-muted mb-5">This ad may have been removed or expired.</p>
        <button onClick={() => navigate('/listings')} className="btn-primary mx-auto">Browse Listings</button>
      </div>
    );
  }

  const postedLabel = listing.postedDate
    ? new Date(listing.postedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-ink-muted mb-5 flex-wrap">
        <Link to="/"         className="hover:text-primary">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/listings" className="hover:text-primary">Listings</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {cat && <Link to={`/listings?category=${cat.slug}`} className="hover:text-primary">{cat.label}</Link>}
        {cat && <ChevronRight className="w-3.5 h-3.5" />}
        <span className="text-ink line-clamp-1 max-w-xs">{listing.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Left column ── */}
        <div className="lg:col-span-2 space-y-5">
          <ImageGallery images={listing.images} title={listing.title} />

          {/* Listing info card */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {listing.featured && <Badge type="featured"><StarIcon className="w-3.5 h-3.5" filled /> Featured</Badge>}
                  {listing.verified && <Badge type="verified"><CheckIcon className="w-3.5 h-3.5" /> Verified</Badge>}
                  {cat && <span className={`badge ${cat.color}`}>{cat.icon} {cat.label}</span>}
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900">{listing.title}</h1>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-ink-muted">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {listing.area}{listing.area && ', '}{listing.city}
                  </span>
                  <span>📅 {postedLabel}</span>
                  <span>👁 {listing.views} views</span>
                  <span>🔖 {listing.savedCount} saved</span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-3xl font-black text-primary">₹{listing.price}</div>
                <div className="text-sm text-ink-muted">per {listing.unit}</div>
              </div>
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {[
                { label: 'Available', value: listing.weight    },
                { label: 'Min Order', value: listing.minOrder  },
                { label: 'Condition', value: listing.condition },
                { label: 'Pickup',    value: listing.pickup || 'Discuss' },
              ].map(s => (
                <div key={s.label} className="bg-surface-page rounded-2xl p-3 text-center">
                  <div className="text-xs text-ink-subtle mb-0.5">{s.label}</div>
                  <div className="font-semibold text-sm text-ink">{s.value || '—'}</div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="border-t border-gray-100 pt-5">
              <h3 className="font-semibold text-ink mb-2">Description</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{listing.description}</p>
            </div>

            {/* Tags */}
            {listing.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-gray-100">
                {listing.tags.map(t => (
                  <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">#{t}</span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-3 mt-5 pt-5 border-t border-gray-100">
              <button
                onClick={() => { if (!isLoggedIn) { openLoginModal(); return; } toggleSave(listing._id); }}
                className={`flex items-center gap-1.5 text-sm font-medium transition px-3 py-2 rounded-xl ${saved ? 'bg-red-50 text-red-500 border border-red-200' : 'text-ink-muted hover:text-red-400 hover:bg-red-50 border border-line'}`}
              >
                <svg className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {saved ? 'Saved' : 'Save'}
              </button>
              <button onClick={copyLink} className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary border border-line hover:border-primary px-3 py-2 rounded-xl transition font-medium">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                {copied ? 'Copied!' : 'Share'}
              </button>
            </div>
          </div>

          <ChatBox listing={listing} />
        </div>

        {/* ── Right column ── */}
        <div className="space-y-4">
          <SellerCard seller={listing.seller} />
          <SafetyTips />
        </div>
      </div>

      <RelatedListings currentId={listing._id} category={listing.category} />
    </motion.div>
  );
}
