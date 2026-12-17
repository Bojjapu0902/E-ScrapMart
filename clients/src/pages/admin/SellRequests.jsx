import React, { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import { adminApi } from '../../services/api';
import { useApp } from '../../context/AppContext';

/* ─────────────────────────────────────────────────────────── */
/*  Constants                                                  */
/* ─────────────────────────────────────────────────────────── */
const STATUS_CONFIG = {
  new:       { label: 'New',       bg: 'bg-blue-50',    text: 'text-blue-700',    dot: 'bg-blue-500',    ring: 'border-blue-200',    tabActive: 'border-blue-500 text-blue-700 bg-blue-50',         tabInactive: 'text-gray-500 border-transparent hover:text-blue-600 hover:border-blue-200' },
  pending:   { label: 'Pending',   bg: 'bg-amber-50',   text: 'text-amber-700',   dot: 'bg-amber-400',   ring: 'border-amber-200',   tabActive: 'border-amber-500 text-amber-700 bg-amber-50',       tabInactive: 'text-gray-500 border-transparent hover:text-amber-600 hover:border-amber-200' },
  completed: { label: 'Completed', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', ring: 'border-emerald-200', tabActive: 'border-emerald-500 text-emerald-700 bg-emerald-50',  tabInactive: 'text-gray-500 border-transparent hover:text-emerald-600 hover:border-emerald-200' },
  rejected:  { label: 'Rejected',  bg: 'bg-red-50',     text: 'text-red-600',     dot: 'bg-red-400',     ring: 'border-red-200',     tabActive: 'border-red-500 text-red-600 bg-red-50',              tabInactive: 'text-gray-500 border-transparent hover:text-red-600 hover:border-red-200' },
};
const STATUSES = ['new', 'pending', 'completed', 'rejected'];

const CAT_COLORS = {
  metal:    'bg-gray-100 text-gray-700',  plastic:  'bg-blue-50 text-blue-700',
  paper:    'bg-yellow-50 text-yellow-700', ewaste: 'bg-purple-50 text-purple-700',
  glass:    'bg-cyan-50 text-cyan-700',   wood:     'bg-amber-50 text-amber-700',
  rubber:   'bg-red-50 text-red-700',     textiles: 'bg-pink-50 text-pink-700',
};
const CATEGORIES = ['metal', 'plastic', 'paper', 'ewaste', 'glass', 'wood', 'rubber', 'textiles'];

const SORT_OPTIONS = [
  { value: 'createdAt_desc', label: 'Newest First' },
  { value: 'createdAt_asc',  label: 'Oldest First' },
  { value: 'price_desc',     label: 'Price: High → Low' },
  { value: 'price_asc',      label: 'Price: Low → High' },
  { value: 'title_asc',      label: 'Title: A → Z' },
];
const PER_PAGE_OPTIONS = [10, 25, 50];

/* ─────────────────────────────────────────────────────────── */
/*  Small reusable pieces                                      */
/* ─────────────────────────────────────────────────────────── */
function MiniMap({ lat, lng, city, area }) {
  const mapRef      = useRef(null);
  const instanceRef = useRef(null);
  const [resolved,  setResolved]  = useState(null);   // { lat, lng } from geocode
  const [geocoding, setGeocoding] = useState(false);

  /* If no direct coords, geocode from city/area via Nominatim */
  useEffect(() => {
    if (lat != null && lng != null) { setResolved(null); return; }
    if (!city) return;
    setGeocoding(true);
    const q = [area, city, 'India'].filter(Boolean).join(', ');
    fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in`,
      { headers: { 'Accept-Language': 'en' } }
    )
      .then(r => r.json())
      .then(data => { if (data[0]) setResolved({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }); })
      .catch(() => {})
      .finally(() => setGeocoding(false));
  }, [lat, lng, city, area]);

  const mapLat  = lat  ?? resolved?.lat;
  const mapLng  = lng  ?? resolved?.lng;
  const zoom    = (lat != null && lng != null) ? 14 : 11;   // street vs city zoom
  const isExact = lat != null && lng != null;

  useEffect(() => {
    if (!mapRef.current || mapLat == null || mapLng == null) return;
    const tid = setTimeout(() => {
      if (!mapRef.current || instanceRef.current) return;
      const map = L.map(mapRef.current, { zoomControl: false, scrollWheelZoom: false, attributionControl: false })
        .setView([mapLat, mapLng], zoom);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map);
      L.marker([mapLat, mapLng], {
        icon: L.divIcon({
          className: '',
          html: isExact
            ? `<div style="width:18px;height:18px;background:#002F34;border:2.5px solid #FFCD1E;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.35)"></div>`
            : `<div style="width:22px;height:22px;background:#F97316;border:2.5px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;font-size:11px;">📍</div>`,
          iconSize: isExact ? [18, 18] : [22, 22],
          iconAnchor: isExact ? [9, 9] : [11, 11],
        }),
      }).addTo(map);
      map.invalidateSize();
      instanceRef.current = map;
    }, 80);
    return () => {
      clearTimeout(tid);
      if (instanceRef.current) { instanceRef.current.remove(); instanceRef.current = null; }
    };
  }, [mapLat, mapLng, zoom, isExact]);

  if (geocoding) {
    return (
      <div style={{ height: 140, borderRadius: 12 }} className="bg-gray-50 flex flex-col items-center justify-center gap-2">
        <svg className="w-4 h-4 text-gray-400 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        <span className="text-[11px] text-gray-400">Locating {city}…</span>
      </div>
    );
  }

  if (mapLat == null) {
    return (
      <div style={{ height: 140, borderRadius: 12 }} className="bg-gray-50 flex flex-col items-center justify-center gap-1.5">
        <svg className="w-8 h-8 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
        </svg>
        <span className="text-[11px] text-gray-400">No location data</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <div ref={mapRef} style={{ height: 140, borderRadius: 12, overflow: 'hidden' }} />
      {!isExact && (
        <div className="absolute bottom-2 left-2 bg-orange-500/85 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md backdrop-blur-sm">
          Approx. location
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${cfg.bg} ${cfg.text} border ${cfg.ring}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function SafetyTips() {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-amber-700 font-semibold text-sm">
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Safety Tips
        </span>
        <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-3 text-amber-800 text-xs space-y-1 border-t border-amber-200 pt-2">
          <p>• Verify seller identity before deal.</p>
          <p>• Inspect items before payment.</p>
          <p>• Prefer meeting in public places.</p>
          <p>• Report suspicious activity.</p>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Skeleton loaders                                           */
/* ─────────────────────────────────────────────────────────── */
function SkeletonRows({ cols = 7 }) {
  return [...Array(8)].map((_, i) => (
    <tr key={i} className="animate-pulse border-b border-gray-50">
      {[...Array(cols)].map((_, j) => (
        <td key={j} className="px-4 py-3.5"><div className="h-3 bg-gray-100 rounded w-3/4" /></td>
      ))}
    </tr>
  ));
}

function SkeletonCards() {
  return [...Array(8)].map((_, i) => (
    <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-gray-100" />
      <div className="p-3 space-y-2">
        <div className="h-3.5 bg-gray-100 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-3 bg-gray-100 rounded w-2/3" />
      </div>
    </div>
  ));
}

/* ─────────────────────────────────────────────────────────── */
/*  Thumb card (grid view)                                     */
/* ─────────────────────────────────────────────────────────── */
function ThumbCard({ r, isAdmin, isCompleted, isApprovable, onView, onEdit, onDelete, onToggleRecent, togglingRecent, onApprove, approving, onReject, rejecting }) {
  const images = (r.images || []).filter(Boolean);
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md hover:border-gray-200 transition-all cursor-pointer group flex flex-col"
      onClick={() => onView(r)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-[4/3] bg-gray-50 flex-shrink-0">
        {images[0] ? (
          <img src={images[0]} alt={r.title} className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none'; }} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-200">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {/* Status badge overlay */}
        <div className="absolute top-2 left-2">
          <StatusBadge status={r.status} />
        </div>
        {/* Image count */}
        {images.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md">
            {images.length} photos
          </div>
        )}
        {r.adminNote && (
          <div className="absolute top-2 right-2 bg-amber-400 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md">NOTE</div>
        )}
        {isCompleted && (
          <button
            onClick={e => { e.stopPropagation(); onToggleRecent(r, e); }}
            disabled={togglingRecent?.has(r._id)}
            title={r.showInRecent ? 'Remove from Recent Projects' : 'Add to Recent Projects'}
            className={`absolute bottom-2 left-2 w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all ${
              r.showInRecent
                ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                : 'bg-black/50 border-white/40 text-white/70 hover:border-emerald-400 hover:text-emerald-300'
            } disabled:opacity-50`}
          >
            {togglingRecent?.has(r._id) ? (
              <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            ) : (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            )}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <div className="flex items-start justify-between gap-1">
          <h3 className="font-semibold text-gray-900 text-[13px] line-clamp-2 flex-1 leading-snug">{r.title}</h3>
        </div>

        <div className="flex items-center justify-between">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium capitalize ${CAT_COLORS[r.category] || 'bg-gray-100 text-gray-600'}`}>
            {r.category === 'ewaste' ? 'E-Waste' : r.category}
          </span>
          <span className="font-black text-gray-900 text-sm">₹{r.price?.toLocaleString('en-IN')}<span className="text-gray-400 font-normal text-[10px]">/{r.unit}</span></span>
        </div>

        <div className="flex items-center justify-between text-gray-400 text-[11px] mt-auto pt-1 border-t border-gray-50">
          <span className="truncate max-w-[100px]">{r.seller?.name || '—'}</span>
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            {r.city || '—'}
          </span>
        </div>

        <div className="text-gray-400 text-[10px]">
          {new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </div>

        {isAdmin && (
          <div className="flex gap-1.5 pt-1" onClick={e => e.stopPropagation()}>
            {isApprovable && (<>
              <button
                onClick={e => onApprove(r, e)}
                disabled={approving?.has(r._id) || rejecting?.has(r._id)}
                className="flex-1 py-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
              >
                {approving?.has(r._id) ? (
                  <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                ) : (
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                Approve
              </button>
              <button
                onClick={e => onReject(r, e)}
                disabled={rejecting?.has(r._id) || approving?.has(r._id)}
                className="flex-1 py-1.5 text-[11px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
              >
                {rejecting?.has(r._id) ? (
                  <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                ) : (
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
                Reject
              </button>
            </>)}
            <button
              onClick={() => onEdit(r)}
              className="flex-1 py-1.5 text-[11px] font-semibold text-primary bg-primary/5 hover:bg-primary/10 rounded-lg transition-colors"
            >
              Edit Status
            </button>
            <button
              onClick={() => onDelete(r)}
              className="py-1.5 px-2.5 text-[11px] font-semibold text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Filter / sort toolbar                                      */
/* ─────────────────────────────────────────────────────────── */
function FilterBar({
  searchInput, setSearchInput, onSearch, onClearSearch,
  category, setCategory,
  sortKey, setSortKey,
  perPage, setPerPage,
  viewMode, setViewMode,
  activeSearch, total, loading,
}) {
  return (
    <div className="p-4 border-b border-gray-100 space-y-3">
      {/* Row 1: search + view toggle */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1 min-w-[200px] max-w-sm">
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onSearch()}
            placeholder="Search title or city…"
            className="bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400 flex-1 min-w-0"
          />
          {searchInput && (
            <button onClick={onClearSearch}>
              <svg className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <button
          onClick={onSearch}
          className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-primary-light transition-colors"
        >
          Search
        </button>

        {/* Spacer */}
        <div className="flex-1" />

        {/* View toggle */}
        <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
          <button
            onClick={() => setViewMode('list')}
            title="List view"
            className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('thumb')}
            title="Grid view"
            className={`p-1.5 rounded-lg transition-colors ${viewMode === 'thumb' ? 'bg-white shadow-sm text-primary' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Row 2: filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Category filter */}
        <div className="flex items-center gap-1.5">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">Category</label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="border border-gray-200 rounded-xl text-sm text-gray-700 px-3 py-1.5 bg-white outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition"
          >
            <option value="">All</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c === 'ewaste' ? 'E-Waste' : c.charAt(0).toUpperCase() + c.slice(1)}</option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-1.5">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">Sort</label>
          <select
            value={sortKey}
            onChange={e => setSortKey(e.target.value)}
            className="border border-gray-200 rounded-xl text-sm text-gray-700 px-3 py-1.5 bg-white outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Per page */}
        <div className="flex items-center gap-1.5">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">Per page</label>
          <select
            value={perPage}
            onChange={e => setPerPage(Number(e.target.value))}
            className="border border-gray-200 rounded-xl text-sm text-gray-700 px-3 py-1.5 bg-white outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition"
          >
            {PER_PAGE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        {/* Active filter chips */}
        {(activeSearch || category) && (
          <div className="flex items-center gap-2 ml-1">
            {activeSearch && (
              <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[11px] font-semibold px-2.5 py-1 rounded-full">
                "{activeSearch}"
                <button onClick={onClearSearch} className="ml-0.5 hover:text-red-500 transition-colors">×</button>
              </span>
            )}
            {category && (
              <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[11px] font-semibold px-2.5 py-1 rounded-full capitalize">
                {category === 'ewaste' ? 'E-Waste' : category}
                <button onClick={() => setCategory('')} className="ml-0.5 hover:text-red-500 transition-colors">×</button>
              </span>
            )}
          </div>
        )}

        {/* Result count */}
        {!loading && (
          <span className="ml-auto text-[11px] text-gray-400 whitespace-nowrap">{total} result{total !== 1 ? 's' : ''}</span>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Pagination                                                 */
/* ─────────────────────────────────────────────────────────── */
function Pagination({ page, pages, total, perPage, onPage }) {
  if (pages <= 1) return null;

  const start = (page - 1) * perPage + 1;
  const end   = Math.min(page * perPage, total);

  /* Show at most 5 page buttons around current page */
  const delta   = 2;
  const left    = Math.max(1, page - delta);
  const right   = Math.min(pages, page + delta);
  const pageNums = [];
  for (let i = left; i <= right; i++) pageNums.push(i);

  return (
    <div className="px-5 py-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-gray-500">
        Showing {start}–{end} of {total}
      </p>
      <div className="flex items-center gap-1">
        {/* First */}
        <button onClick={() => onPage(1)} disabled={page === 1}
          className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors" title="First">
          «
        </button>
        {/* Prev */}
        <button onClick={() => onPage(page - 1)} disabled={page === 1}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">
          ← Prev
        </button>

        {left > 1 && <span className="text-gray-300 text-xs px-1">…</span>}

        {pageNums.map(pg => (
          <button key={pg} onClick={() => onPage(pg)}
            className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${pg === page ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}>
            {pg}
          </button>
        ))}

        {right < pages && <span className="text-gray-300 text-xs px-1">…</span>}

        {/* Next */}
        <button onClick={() => onPage(page + 1)} disabled={page === pages}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">
          Next →
        </button>
        {/* Last */}
        <button onClick={() => onPage(pages)} disabled={page === pages}
          className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors" title="Last">
          »
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Detail modal                                               */
/* ─────────────────────────────────────────────────────────── */
function DetailModal({ req: r, onClose, onEdit, onDelete }) {
  const [imgIdx, setImgIdx] = useState(0);
  useEffect(() => { setImgIdx(0); }, [r?._id]);
  if (!r) return null;
  const images = (r.images || []).filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto flex flex-col">

        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm flex items-center justify-between px-5 py-3 border-b border-gray-100">
          <div className="flex items-center gap-3 min-w-0">
            <StatusBadge status={r.status} />
            <span className="text-gray-400 text-xs hidden sm:inline">
              {new Date(r.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors flex-shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 min-h-0">
          {/* Left */}
          <div className="flex-1 min-w-0 p-5 space-y-5">
            {/* Gallery */}
            <div className="relative bg-gray-100 rounded-xl overflow-hidden" style={{ height: 256 }}>
              {images.length > 0 ? (
                <>
                  <img src={images[imgIdx]} alt={r.title} className="w-full h-full object-cover"
                    onError={e => { e.target.style.display = 'none'; }} />
                  <div className="absolute bottom-3 right-3 bg-black/60 text-white text-[11px] font-semibold px-2 py-1 rounded-lg">
                    {imgIdx + 1} / {images.length}
                  </div>
                  {images.length > 1 && (
                    <>
                      <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow transition-colors">
                        <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <button onClick={() => setImgIdx(i => (i + 1) % images.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow transition-colors">
                        <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                        {images.map((_, i) => (
                          <button key={i} onClick={() => setImgIdx(i)}
                            className={`w-1.5 h-1.5 rounded-full transition-all ${i === imgIdx ? 'bg-white scale-125' : 'bg-white/50'}`} />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-2">
                  <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm">No images</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {r.category && (
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${CAT_COLORS[r.category] || 'bg-gray-100 text-gray-600'}`}>
                  {r.category === 'ewaste' ? '💻 E-Waste' : r.category.charAt(0).toUpperCase() + r.category.slice(1)}
                </span>
              )}
              {r.condition && (
                <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-medium rounded-full">{r.condition}</span>
              )}
            </div>

            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900 leading-snug flex-1">{r.title}</h2>
              <div className="text-right flex-shrink-0">
                <div className="text-2xl font-black text-gray-900">₹{r.price?.toLocaleString('en-IN')}</div>
                <div className="text-gray-400 text-xs">per {r.unit}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-gray-500 text-[13px]">
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {[r.area, r.city].filter(Boolean).join(', ') || '—'}
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Available', value: r.weight    || '—' },
                { label: 'Min Order', value: r.minOrder  || '—' },
                { label: 'Condition', value: r.condition || '—' },
                { label: 'Pickup',    value: r.pickup    || 'Discuss' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</div>
                  <div className="font-bold text-gray-800 text-sm">{value}</div>
                </div>
              ))}
            </div>

            {r.description && (
              <div>
                <h4 className="font-bold text-gray-800 mb-2">Description</h4>
                <p className="text-gray-600 text-sm leading-relaxed">{r.description}</p>
              </div>
            )}

            {r.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {r.tags.map(t => (
                  <span key={t} className="px-2.5 py-1 bg-gray-100 text-gray-500 text-[12px] rounded-full">#{t}</span>
                ))}
              </div>
            )}

            {r.adminNote && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <div className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-1">Admin Note</div>
                <p className="text-amber-800 text-sm">{r.adminNote}</p>
              </div>
            )}
          </div>

          {/* Right */}
          <div className="lg:w-72 flex-shrink-0 border-t lg:border-t-0 lg:border-l border-gray-100 p-5 space-y-4 bg-gray-50/40">
            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <h4 className="font-bold text-gray-700 text-sm mb-3">Seller Information</h4>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-white font-bold text-base flex-shrink-0">
                  {(r.name || r.seller?.name)?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-gray-900 text-sm truncate">{r.name || r.seller?.name || 'Unknown'}</div>
                  {r.seller?.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-teal-600 font-semibold">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Verified
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-1.5 mb-3 pb-3 border-b border-gray-100">
                {r.phone && (
                  <div className="flex items-center gap-2 text-[12px] text-gray-600">
                    <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.948V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="font-medium">+91 {r.phone}</span>
                  </div>
                )}
                {r.email && (
                  <div className="flex items-center gap-2 text-[12px] text-gray-600">
                    <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="truncate">{r.email}</span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pickup Location</div>
                <MiniMap lat={r.lat} lng={r.lng} city={r.city} area={r.area} />
                {r.lat != null && r.lng != null && (
                  <a
                    href={`https://www.google.com/maps?q=${r.lat},${r.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 text-[11px] text-primary font-semibold hover:text-primary-light transition-colors"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Open in Google Maps
                  </a>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                    <div className="font-bold text-gray-800 text-sm truncate">{r.city || '—'}</div>
                    <div className="text-gray-400 text-[10px] mt-0.5">City</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                    <div className="font-bold text-gray-800 text-sm truncate">{r.area || '—'}</div>
                    <div className="text-gray-400 text-[10px] mt-0.5">Area</div>
                  </div>
                </div>
                {r.lat != null && r.lng != null && (
                  <div className="bg-gray-50 rounded-xl px-3 py-2 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Coordinates</span>
                    <code className="text-[11px] text-gray-600 font-mono">{r.lat.toFixed(5)}, {r.lng.toFixed(5)}</code>
                  </div>
                )}
              </div>
            </div>

            <SafetyTips />

            {(onEdit || onDelete) && (
              <div className="space-y-2">
                {r.phone && (
                  <a
                    href={`https://wa.me/91${r.phone.replace(/\D/g,'')}?text=${encodeURIComponent(
                      `Hi, I'm from - ScrapConnect regarding your sell request for "${r.title}". Please confirm your availability for pickup.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold text-sm py-3 rounded-xl transition-colors"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    WhatsApp Chat
                  </a>
                )}
                {onEdit && (
                  <button onClick={() => onEdit(r)}
                    className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-light text-white font-semibold text-sm py-3 rounded-xl transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Edit Status
                  </button>
                )}
                {onDelete && (
                  <button onClick={() => onDelete(r)}
                    className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-sm py-3 rounded-xl border border-red-200 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Request
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Edit status modal                                          */
/* ─────────────────────────────────────────────────────────── */
function EditStatusModal({ req: r, saving, onSave, onCancel }) {
  const [status,    setStatus]    = useState(r?.status    || 'new');
  const [adminNote, setAdminNote] = useState(r?.adminNote || '');
  useEffect(() => { if (r) { setStatus(r.status || 'new'); setAdminNote(r.adminNote || ''); } }, [r]);
  if (!r) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <h3 className="font-bold text-gray-900 text-base mb-1">Update Status</h3>
        <p className="text-gray-500 text-sm mb-5 truncate">"{r.title}"</p>
        <div className="space-y-2 mb-4">
          {STATUSES.map(s => {
            const cfg = STATUS_CONFIG[s];
            return (
              <label key={s} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                status === s ? `${cfg.bg} ${cfg.ring} border-2` : 'border-gray-100 hover:border-gray-200'
              }`}>
                <input type="radio" name="status" value={s} checked={status === s} onChange={() => setStatus(s)} className="hidden" />
                <span className={`w-3 h-3 rounded-full flex-shrink-0 ${cfg.dot}`} />
                <span className={`font-semibold text-sm ${status === s ? cfg.text : 'text-gray-700'}`}>{cfg.label}</span>
              </label>
            );
          })}
        </div>
        <textarea
          value={adminNote}
          onChange={e => setAdminNote(e.target.value)}
          placeholder="Admin note (optional)…"
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 resize-none placeholder-gray-300 mb-5"
        />
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={() => onSave(status, adminNote)} disabled={saving}
            className="flex-1 py-2.5 bg-primary hover:bg-primary-light text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
            {saving ? 'Saving…' : 'Update'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Delete modal                                               */
/* ─────────────────────────────────────────────────────────── */
function DeleteModal({ req: r, loading, onConfirm, onCancel }) {
  if (!r) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
        <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">Delete Request?</h3>
        <p className="text-gray-500 text-sm text-center mb-6 line-clamp-2">"{r.title}" will be permanently removed.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  Main page                                                  */
/* ─────────────────────────────────────────────────────────── */
export default function SellRequests() {
  const { dispatch, currentUser } = useApp();
  const isAdmin   = currentUser?.role === 'admin';
  const canEdit   = isAdmin || !!currentUser?.permissions?.includes('sell_requests.edit');
  const canDelete = isAdmin || !!currentUser?.permissions?.includes('sell_requests.delete');
  const canManage = canEdit || canDelete;

  /* Tab + pagination */
  const [activeTab,    setActiveTab]    = useState('new');
  const [counts,       setCounts]       = useState({ new: 0, pending: 0, completed: 0, rejected: 0 });
  const [countsLoaded, setCountsLoaded] = useState(false);
  const [requests,     setRequests]     = useState([]);
  const [total,        setTotal]        = useState(0);
  const [pages,        setPages]        = useState(1);
  const [page,         setPage]         = useState(1);
  const [loading,      setLoading]      = useState(true);

  /* Filter / sort / view */
  const [searchInput,  setSearchInput]  = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [category,     setCategory]     = useState('');
  const [sortKey,      setSortKey]      = useState('createdAt_desc');
  const [perPage,      setPerPage]      = useState(10);
  const [viewMode,     setViewMode]     = useState('list');

  /* Modals */
  const [detail,       setDetail]       = useState(null);
  const [editTarget,   setEditTarget]   = useState(null);
  const [saving,       setSaving]       = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting,     setDeleting]     = useState(false);

  /* Recent-project toggle */
  const [togglingRecent, setTogglingRecent] = useState(new Set());

  /* Quick approve / reject */
  const [approving,  setApproving]  = useState(new Set());
  const [rejecting,  setRejecting]  = useState(new Set());

  const notify = (type, message) => dispatch({ type: 'ADD_NOTIFICATION', payload: { type, message } });

  /* Counts for tab badges */
  const refreshCounts = useCallback(() => {
    Promise.all(STATUSES.map(s => adminApi.getSellRequests({ status: s, limit: 1, page: 1 })))
      .then(results => {
        const c = {};
        STATUSES.forEach((s, i) => { c[s] = results[i].total ?? 0; });
        setCounts(c);
        setCountsLoaded(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => { refreshCounts(); }, [refreshCounts]);

  /* Data load */
  const load = useCallback(() => {
    setLoading(true);
    const [sort, sortDir] = sortKey.split('_');
    const params = { page, limit: perPage, status: activeTab, sort, sortDir };
    if (activeSearch) params.search = activeSearch;
    if (category)     params.category = category;

    adminApi.getSellRequests(params)
      .then(d => { setRequests(d.requests); setTotal(d.total); setPages(d.pages); })
      .catch(e => notify('error', e.message))
      .finally(() => setLoading(false));
  }, [page, perPage, activeSearch, category, sortKey, activeTab]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  /* Handlers */
  const switchTab = (tab) => {
    setActiveTab(tab); setPage(1);
    setSearchInput(''); setActiveSearch(''); setCategory('');
  };
  const applySearch = () => { setPage(1); setActiveSearch(searchInput); };
  const clearSearch = () => { setSearchInput(''); setActiveSearch(''); setPage(1); };

  const openEdit   = (r) => { setDetail(null); setEditTarget(r); };
  const openDelete = (r) => { setDetail(null); setDeleteTarget(r); };

  /* Reset to page 1 when per-page, sort, category changes */
  useEffect(() => { setPage(1); }, [perPage, sortKey, category]);

  const saveStatus = async (newStatus, adminNote) => {
    if (!editTarget) return;
    setSaving(true);
    try {
      await adminApi.updateSellRequest(editTarget._id, { status: newStatus, adminNote });
      notify('success', `Status updated to "${STATUS_CONFIG[newStatus]?.label}"`);
      setEditTarget(null);
      load(); refreshCounts();
    } catch (e) { notify('error', e.message); }
    finally { setSaving(false); }
  };

  const toggleRecent = async (r, e) => {
    e.stopPropagation();
    if (togglingRecent.has(r._id)) return;
    setTogglingRecent(prev => new Set([...prev, r._id]));
    try {
      const { showInRecent } = await adminApi.toggleSellRequestRecent(r._id);
      setRequests(prev => prev.map(x => x._id === r._id ? { ...x, showInRecent } : x));
      notify('success', showInRecent ? 'Added to Recent Projects on homepage' : 'Removed from Recent Projects');
    } catch (e2) { notify('error', e2.message); }
    finally { setTogglingRecent(prev => { const s = new Set(prev); s.delete(r._id); return s; }); }
  };

  const quickApprove = async (r, e) => {
    e.stopPropagation();
    if (approving.has(r._id)) return;
    setApproving(prev => new Set([...prev, r._id]));
    try {
      await adminApi.updateSellRequest(r._id, { status: 'completed' });
      notify('success', `"${r.title}" approved — confirmation email sent to seller.`);
      load(); refreshCounts();
    } catch (e2) { notify('error', e2.message); }
    finally { setApproving(prev => { const s = new Set(prev); s.delete(r._id); return s; }); }
  };

  const quickReject = async (r, e) => {
    e.stopPropagation();
    if (rejecting.has(r._id)) return;
    setRejecting(prev => new Set([...prev, r._id]));
    try {
      await adminApi.updateSellRequest(r._id, { status: 'rejected' });
      notify('success', `"${r.title}" rejected — notification email sent to seller.`);
      load(); refreshCounts();
    } catch (e2) { notify('error', e2.message); }
    finally { setRejecting(prev => { const s = new Set(prev); s.delete(r._id); return s; }); }
  };

  const doDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteSellRequest(deleteTarget._id);
      notify('success', 'Sell request deleted.');
      setDeleteTarget(null);
      load(); refreshCounts();
    } catch (e) { notify('error', e.message); }
    finally { setDeleting(false); }
  };

  const TAB_EMPTY_ICON = { new: '📬', pending: '⏳', completed: '✅', rejected: '❌' };

  return (
    <div className="p-6 space-y-5">

      {/* Page header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Sell Requests</h1>
        <p className="text-gray-500 text-sm mt-0.5">Posted listings awaiting admin review — auto-created on every new post</p>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">

        {/* ── Status tabs ── */}
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {STATUSES.map(s => {
            const cfg = STATUS_CONFIG[s];
            const isActive = activeTab === s;
            return (
              <button
                key={s}
                onClick={() => switchTab(s)}
                className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-all ${
                  isActive ? cfg.tabActive : cfg.tabInactive
                }`}
              >
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
                {cfg.label}
                <span className={`min-w-[22px] h-[22px] rounded-full text-[11px] font-bold flex items-center justify-center px-1.5 transition-all ${
                  isActive ? 'bg-white/80 ' + cfg.text : 'bg-gray-100 text-gray-500'
                }`}>
                  {countsLoaded ? (counts[s] ?? 0) : '…'}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Filter / sort toolbar ── */}
        <FilterBar
          searchInput={searchInput}   setSearchInput={setSearchInput}
          onSearch={applySearch}      onClearSearch={clearSearch}
          category={category}         setCategory={v => setCategory(v)}
          sortKey={sortKey}           setSortKey={setSortKey}
          perPage={perPage}           setPerPage={setPerPage}
          viewMode={viewMode}         setViewMode={setViewMode}
          activeSearch={activeSearch}
          total={total}
          loading={loading}
        />

        {/* ── LIST view ── */}
        {viewMode === 'list' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['#', 'Title', 'Category', 'Seller', 'Price', 'City', 'Date',
                    ...(activeTab === 'completed' ? ['Add to Recent Project'] : []),
                    'Actions',
                  ].map(h => (
                    <th key={h} className={`px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap ${h === 'Actions' ? 'text-center' : h === 'Add to Recent Project' ? 'text-center' : 'text-left'}`}>
                      {h === 'Add to Recent Project' ? (
                        <span className="flex items-center justify-center gap-1">
                          <svg className="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          Recent
                        </span>
                      ) : h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? <SkeletonRows cols={activeTab === 'completed' ? 9 : 8} /> : requests.length === 0 ? (
                  <tr><td colSpan={activeTab === 'completed' ? 9 : 8} className="px-6 py-16 text-center">
                    <div className="text-5xl mb-3">{TAB_EMPTY_ICON[activeTab]}</div>
                    <p className="text-gray-500 font-medium text-sm">No {STATUS_CONFIG[activeTab].label.toLowerCase()} requests</p>
                    {(activeSearch || category) && <p className="text-gray-400 text-xs mt-1">Try clearing filters</p>}
                  </td></tr>
                ) : requests.map((r, idx) => (
                  <tr key={r._id} className="hover:bg-gray-50/70 transition-colors cursor-pointer" onClick={() => setDetail(r)}>
                    {/* Row number */}
                    <td className="px-4 py-3.5 text-gray-300 text-[12px] font-medium w-10">
                      {(page - 1) * perPage + idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* Thumb preview */}
                        {(r.images || []).filter(Boolean)[0] ? (
                          <img src={r.images[0]} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-gray-100" onError={e => { e.target.style.display = 'none'; }} />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-gray-100 flex-shrink-0 flex items-center justify-center">
                            <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 max-w-[160px] truncate text-[13px]">{r.title}</div>
                          {r.adminNote && <span className="text-[10px] text-amber-600 font-medium">📝 Has note</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${CAT_COLORS[r.category] || 'bg-gray-100 text-gray-600'}`}>
                        {r.category === 'ewaste' ? 'E-Waste' : r.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-600 text-[13px] max-w-[110px] truncate">{r.seller?.name || '—'}</td>
                    <td className="px-4 py-3.5 font-semibold text-gray-800 text-[13px] whitespace-nowrap">
                      ₹{r.price?.toLocaleString('en-IN')}<span className="text-gray-400 font-normal text-xs">/{r.unit}</span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-500 text-[13px]">{r.city}</td>
                    <td className="px-4 py-3.5">
                      <div className="text-gray-600 text-[12px]">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                      <div className="text-gray-400 text-[10px]">{new Date(r.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    {activeTab === 'completed' && (
                      <td className="px-4 py-3.5 text-center" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={e => toggleRecent(r, e)}
                          disabled={togglingRecent.has(r._id)}
                          title={r.showInRecent ? 'Remove from Recent Projects' : 'Add to Recent Projects'}
                          className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center mx-auto transition-all ${
                            r.showInRecent
                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-200'
                              : 'border-gray-200 text-gray-300 hover:border-emerald-400 hover:text-emerald-400'
                          } disabled:opacity-50`}
                        >
                          {togglingRecent.has(r._id) ? (
                            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                            </svg>
                          ) : (
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          )}
                        </button>
                      </td>
                    )}
                    <td className="px-4 py-3.5 text-center" onClick={e => e.stopPropagation()}>
                      {canManage ? (
                        <div className="flex items-center justify-center gap-1">
                          {/* Quick Approve / Reject — only on new / pending, requires edit permission */}
                          {canEdit && (activeTab === 'new' || activeTab === 'pending') && (<>
                            <button
                              onClick={e => quickApprove(r, e)}
                              disabled={approving.has(r._id) || rejecting.has(r._id)}
                              title="Approve & notify seller"
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors disabled:opacity-50 whitespace-nowrap"
                            >
                              {approving.has(r._id) ? (
                                <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                </svg>
                              ) : (
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                              Approve
                            </button>
                            <button
                              onClick={e => quickReject(r, e)}
                              disabled={rejecting.has(r._id) || approving.has(r._id)}
                              title="Reject & notify seller"
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50 whitespace-nowrap"
                            >
                              {rejecting.has(r._id) ? (
                                <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                </svg>
                              ) : (
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              )}
                              Reject
                            </button>
                          </>)}
                          {canEdit && (
                            <button onClick={() => openEdit(r)} title="Edit status"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary/5 transition-colors">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                          )}
                          {canDelete && (
                            <button onClick={() => openDelete(r)} title="Delete"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      ) : <span className="text-[11px] text-gray-300">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── THUMB view ── */}
        {viewMode === 'thumb' && (
          <div className="p-4">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                <SkeletonCards />
              </div>
            ) : requests.length === 0 ? (
              <div className="py-16 text-center">
                <div className="text-5xl mb-3">{TAB_EMPTY_ICON[activeTab]}</div>
                <p className="text-gray-500 font-medium text-sm">No {STATUS_CONFIG[activeTab].label.toLowerCase()} requests</p>
                {(activeSearch || category) && <p className="text-gray-400 text-xs mt-1">Try clearing filters</p>}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                {requests.map(r => (
                  <ThumbCard
                    key={r._id}
                    r={r}
                    isAdmin={canManage}
                    isCompleted={activeTab === 'completed'}
                    isApprovable={activeTab === 'new' || activeTab === 'pending'}
                    onView={setDetail}
                    onEdit={openEdit}
                    onDelete={openDelete}
                    onToggleRecent={toggleRecent}
                    togglingRecent={togglingRecent}
                    onApprove={quickApprove}
                    approving={approving}
                    onReject={quickReject}
                    rejecting={rejecting}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Pagination ── */}
        {!loading && (
          <Pagination page={page} pages={pages} total={total} perPage={perPage} onPage={setPage} />
        )}
      </div>

      {/* Modals */}
      <DetailModal  req={detail}       onClose={() => setDetail(null)}       onEdit={canEdit ? openEdit : null} onDelete={canDelete ? openDelete : null} />
      <EditStatusModal req={editTarget} saving={saving} onSave={saveStatus}  onCancel={() => setEditTarget(null)} />
      <DeleteModal  req={deleteTarget}  loading={deleting} onConfirm={doDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
