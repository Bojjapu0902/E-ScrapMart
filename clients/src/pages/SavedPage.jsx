import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { listingsApi } from '../services/api';
import ListingCard    from '../components/common/ListingCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { BookmarkIcon, ChevronRight, HeartIcon } from '../components/common/Icons';

export default function SavedPage() {
  const { savedListings, isLoggedIn, openLoginModal } = useApp();
  const [listings, setListings] = useState([]);
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    if (!savedListings.length) { setListings([]); return; }
    setLoading(true);
    Promise.allSettled(savedListings.map(id => listingsApi.getOne(id)))
      .then(results => {
        const valid = results
          .filter(r => r.status === 'fulfilled')
          .map(r => r.value.listing);
        setListings(valid);
      })
      .finally(() => setLoading(false));
  }, [savedListings.length]); // eslint-disable-line

  if (!isLoggedIn) {
    return (
      <div className="page-container">
        <div className="flex items-center gap-1.5 text-sm text-ink-muted mb-5">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-ink font-medium">Saved Ads</span>
        </div>
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-primary/5 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <HeartIcon className="w-10 h-10 text-primary/30" />
          </div>
          <h2 className="text-xl font-bold text-gray-700 mb-2">Login to see your saved ads</h2>
          <p className="text-ink-muted text-sm mb-5">Sign in to save listings and access them anytime.</p>
          <button onClick={openLoginModal} className="btn-primary mx-auto">Login / Register</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="flex items-center gap-1.5 text-sm text-ink-muted mb-5">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-ink font-medium">Saved Ads</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Listings</h1>
          <p className="text-ink-muted text-sm">{listings.length} saved ad{listings.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading saved listings..." />
      ) : listings.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-primary/5 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <BookmarkIcon className="w-10 h-10 text-primary/30" />
          </div>
          <h2 className="text-xl font-bold text-gray-700 mb-2">No saved listings yet</h2>
          <p className="text-ink-muted text-sm mb-5 flex items-center justify-center gap-1.5">
            Tap the <HeartIcon className="w-4 h-4 text-red-400" /> on any listing to save it for later
          </p>
          <Link to="/listings" className="btn-primary mx-auto">Browse Listings</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {listings.map(l => <ListingCard key={l._id} listing={l} />)}
        </div>
      )}
    </div>
  );
}
