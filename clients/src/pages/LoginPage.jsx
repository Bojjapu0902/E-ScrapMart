import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { usersApi } from '../services/api';
import LoginModal from '../components/auth/LoginModal';
import { ClipboardIcon, HeartIcon, UsersIcon, StarIcon, CheckCircle } from '../components/common/Icons';

export default function LoginPage() {
  const { isLoggedIn, currentUser, logout, savedListings } = useApp();
  const navigate = useNavigate();

  const [showModal,    setShowModal]    = useState(!isLoggedIn);
  const [myListings,   setMyListings]   = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);

  /* Edit profile state */
  const [editing,   setEditing]   = useState(false);
  const [editName,  setEditName]  = useState('');
  const [editCity,  setEditCity]  = useState('');
  const [editBio,   setEditBio]   = useState('');
  const [saving,    setSaving]    = useState(false);
  const [saveMsg,   setSaveMsg]   = useState('');

  /* ── Fetch user's listings from DB ── */
  const fetchMyListings = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoadingStats(true);
    try {
      const res = await usersApi.myListings();
      setMyListings(res.listings || []);
    } catch (_) {
      /* non-critical – silently ignore */
    } finally {
      setLoadingStats(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchMyListings();
  }, [fetchMyListings]);

  /* Seed edit fields when user loads */
  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name  || '');
      setEditCity(currentUser.city  || '');
      setEditBio(currentUser.bio   || '');
    }
  }, [currentUser]);

  /* ── Save profile changes ── */
  const saveProfile = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    setSaveMsg('');
    try {
      await usersApi.updateMe({ name: editName.trim(), city: editCity.trim(), bio: editBio.trim() });
      setSaveMsg('Profile updated!');
      setEditing(false);
      /* Refresh page so context re-hydrates with new name */
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (e) {
      setSaveMsg(e.message || 'Update failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  /* ────────────────────────────────────────────────────
     PROFILE VIEW (logged in)
  ──────────────────────────────────────────────────── */
  if (isLoggedIn && currentUser) {
    const activeListings = myListings.filter(l => l.active && !l.sold).length;
    const soldListings   = myListings.filter(l => l.sold).length;

    return (
      <div className="page-container max-w-2xl mx-auto py-10 animate-fadeIn">

        {/* ── Profile card ── */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-6">

          {/* Cover strip */}
          <div className="h-24 bg-gradient-to-r from-primary to-primary/70" />

          {/* Avatar + basic info */}
          <div className="px-6 pb-6">
            <div className="flex items-end gap-4 -mt-10 mb-4">
              <div className="w-20 h-20 rounded-2xl bg-accent-yellow border-4 border-white shadow flex items-center justify-center text-primary text-3xl font-black flex-shrink-0">
                {currentUser.name?.[0]?.toUpperCase() || '?'}
              </div>
              {currentUser.verified && (
                <span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Verified
                </span>
              )}
            </div>

            {!editing ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{currentUser.name}</h2>
                    {currentUser.email && <p className="text-ink-muted text-sm">{currentUser.email}</p>}
                    {currentUser.phone && <p className="text-ink-muted text-sm">+91 {currentUser.phone}</p>}
                    {currentUser.city  && (
                      <p className="text-ink-subtle text-xs mt-1 flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        {currentUser.city}
                      </p>
                    )}
                    {currentUser.bio && <p className="text-gray-600 text-sm mt-2 italic">"{currentUser.bio}"</p>}
                  </div>
                  <button
                    onClick={() => setEditing(true)}
                    className="flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold text-primary border border-primary/30 px-3 py-1.5 rounded-lg hover:bg-primary/5 transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                    Edit
                  </button>
                </div>

                {currentUser.since && (
                  <p className="text-xs text-ink-subtle mt-3">Member since {currentUser.since}</p>
                )}
                {saveMsg && (
                  <p className="text-xs text-green-600 font-medium mt-2">{saveMsg}</p>
                )}
              </>
            ) : (
              /* ── Edit form ── */
              <div className="space-y-3">
                <div>
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Your name" />
                </div>
                <div>
                  <label className="form-label">City</label>
                  <input type="text" className="form-input" value={editCity} onChange={e => setEditCity(e.target.value)} placeholder="Your city" />
                </div>
                <div>
                  <label className="form-label">Bio <span className="text-ink-subtle font-normal">(optional)</span></label>
                  <textarea className="form-input resize-none" rows={2} value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="A short note about yourself…" />
                </div>
                {saveMsg && <p className="text-xs text-red-500">{saveMsg}</p>}
                <div className="flex gap-2 pt-1">
                  <button onClick={saveProfile} disabled={saving || !editName.trim()} className="btn-primary py-2 text-sm disabled:opacity-50">
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button onClick={() => { setEditing(false); setSaveMsg(''); }} className="btn-secondary py-2 text-sm">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Stats row ── */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Active Ads',  value: loadingStats ? '…' : activeListings,                       Icon: ClipboardIcon, link: null    },
            { label: 'Saved Ads',  value: savedListings.length,                                        Icon: HeartIcon,     link: '/saved' },
            { label: 'Deals Done', value: loadingStats ? '…' : (currentUser.soldCount ?? soldListings), Icon: UsersIcon,     link: null    },
          ].map(({ label, value, Icon, link }) => (
            <div key={label} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm text-center">
              <div className="flex justify-center mb-1">
                <Icon className="w-5 h-5 text-primary/50" />
              </div>
              <div className="text-2xl font-black text-primary">{value}</div>
              {link
                ? <Link to={link} className="text-xs text-primary underline underline-offset-1">{label}</Link>
                : <div className="text-xs text-ink-muted">{label}</div>
              }
            </div>
          ))}
        </div>

        {/* ── Rating (if they have reviews) ── */}
        {currentUser.rating > 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-6 flex items-center gap-4">
            <StarIcon className="w-8 h-8 text-accent-yellow" filled />
            <div>
              <div className="text-xl font-black text-gray-900">{currentUser.rating.toFixed(1)}</div>
              <div className="text-xs text-ink-muted">{currentUser.reviews} review{currentUser.reviews !== 1 ? 's' : ''}</div>
            </div>
          </div>
        )}

        {/* ── My recent listings ── */}
        {myListings.length > 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm mb-6 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
              <h3 className="font-bold text-ink text-sm">My Listings</h3>
              <span className="text-xs text-ink-subtle">{myListings.length} total</span>
            </div>
            <div className="divide-y divide-gray-50">
              {myListings.slice(0, 5).map(listing => (
                <Link
                  key={listing._id}
                  to={`/item/${listing._id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-surface-hover transition"
                >
                  {listing.images?.[0] ? (
                    <img src={listing.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-300 flex-shrink-0">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">{listing.title}</p>
                    <p className="text-xs text-ink-subtle">₹{listing.price} / {listing.unit}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                    listing.sold   ? 'bg-gray-100 text-ink-muted' :
                    listing.active ? 'bg-green-100 text-green-700' :
                                     'bg-yellow-100 text-yellow-700'
                  }`}>
                    {listing.sold ? 'Sold' : listing.active ? 'Live' : 'Inactive'}
                  </span>
                </Link>
              ))}
            </div>
            {myListings.length > 5 && (
              <div className="px-5 py-3 border-t border-gray-50 text-center">
                <Link to="/listings" className="text-xs text-primary font-semibold underline underline-offset-1">
                  View all {myListings.length} listings
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── Actions ── */}
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          {(currentUser.role === 'admin' || currentUser.role === 'staff') ? (
            <Link to="/admin/dashboard" className="btn-primary justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Admin Dashboard
            </Link>
          ) : (
            <Link to="/post-ad" className="btn-primary justify-center">+ Sell Now</Link>
          )}
          <Link to="/listings" className="btn-secondary justify-center">Browse Listings</Link>
          <button
            onClick={handleSignOut}
            className="text-sm text-red-500 hover:text-red-600 font-medium mt-2 underline underline-offset-2"
          >
            Sign Out
          </button>
        </div>

      </div>
    );
  }

  /* ────────────────────────────────────────────────────
     LOGIN VIEW (not logged in)
  ──────────────────────────────────────────────────── */
  return (
    <>
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center text-accent-yellow text-3xl font-black mx-auto mb-4 shadow-lg">S</div>
          <h1 className="text-2xl font-black text-gray-900 mb-1">- ScrapConnect</h1>
          <p className="text-ink-muted text-sm mb-8">India's trusted scrap marketplace</p>
          {!showModal && (
            <button onClick={() => setShowModal(true)} className="btn-primary mx-auto">
              Sign In / Register
            </button>
          )}
        </div>
      </div>

      {showModal && (
        <LoginModal
          onClose={() => { setShowModal(false); navigate(-1); }}
          onSuccess={(user) => {
            const role = user?.role;
            navigate(role === 'admin' || role === 'staff' ? '/admin/dashboard' : '/');
          }}
        />
      )}
    </>
  );
}
