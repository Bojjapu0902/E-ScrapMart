import React, { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import { adminApi } from '../../services/api';
import { useApp } from '../../context/AppContext';

const BLANK = { name: '', state: '', type: 'city', isActive: true, lat: '', lng: '', placeId: '' };
const inputCls = 'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition placeholder-gray-300';

/* ────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────── */
function Field({ label, required, children, hint }) {
  return (
    <div>
      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-[10px] text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-gray-300'}`} />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

function TypeBadge({ type }) {
  return (
    <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full ${type === 'state' ? 'bg-blue-50 text-blue-600' : 'bg-violet-50 text-violet-600'}`}>
      {type === 'state' ? '🗺 State' : '🏙 City'}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────
   Google Maps geocode search input
───────────────────────────────────────────────────────────── */
function GeoSearch({ onSelect }) {
  const [query,      setQuery]      = useState('');
  const [results,    setResults]    = useState([]);
  const [searching,  setSearching]  = useState(false);
  const [open,       setOpen]       = useState(false);
  const [apiError,   setApiError]   = useState('');
  const debounceRef = useRef(null);
  const wrapRef     = useRef(null);

  /* close dropdown on outside click */
  useEffect(() => {
    const h = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const search = useCallback((q) => {
    if (!q.trim()) { setResults([]); setOpen(false); return; }
    setSearching(true);
    setApiError('');
    adminApi.geocode(q)
      .then(d => { setResults(d.results || []); setOpen(true); })
      .catch(e => { setApiError(e.message); setResults([]); })
      .finally(() => setSearching(false));
  }, []);

  const handleInput = (e) => {
    const v = e.target.value;
    setQuery(v);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(v), 400);
  };

  const handleSelect = (r) => {
    onSelect(r);
    setQuery(r.formatted);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        Search via OpenStreetMap
      </label>
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400 pointer-events-none" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
        </svg>
        <input
          type="text"
          value={query}
          onChange={handleInput}
          placeholder="Type city name… e.g. Hyderabad"
          className="w-full pl-9 pr-9 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition placeholder-gray-300"
        />
        {searching && (
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        )}
      </div>

      {apiError && (
        <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
          <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
          {apiError}
        </p>
      )}

      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-2xl shadow-xl z-50 overflow-hidden">
          {results.map((r, i) => (
            <button
              key={r.placeId || i}
              type="button"
              onClick={() => handleSelect(r)}
              className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 last:border-0"
            >
              <svg className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
              </svg>
              <div className="min-w-0">
                <div className="font-semibold text-gray-900 text-[13px] truncate">{r.name}</div>
                <div className="text-[11px] text-gray-400 truncate">{r.formatted}</div>
                <div className="text-[10px] text-gray-300 font-mono mt-0.5">{r.lat?.toFixed(5)}, {r.lng?.toFixed(5)}</div>
              </div>
            </button>
          ))}
          <div className="px-4 py-2 bg-gray-50 flex items-center gap-1.5 text-[10px] text-gray-400">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
            © OpenStreetMap contributors
          </div>
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Leaflet mini-map preview (used inside FormModal)
───────────────────────────────────────────────────────────── */
function MiniMap({ lat, lng }) {
  const mapRef      = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (instanceRef.current) {
      instanceRef.current.remove();
      instanceRef.current = null;
    }

    const map = L.map(mapRef.current, { zoomControl: false, scrollWheelZoom: false })
      .setView([lat, lng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://openstreetmap.org/copyright">OSM</a>',
      maxZoom: 18,
    }).addTo(map);

    const icon = L.divIcon({
      className: '',
      html: `<div style="width:18px;height:18px;background:#002F34;border:2.5px solid #FFCD1E;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.35)"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    L.marker([lat, lng], { icon }).addTo(map);
    instanceRef.current = map;

    return () => {
      if (instanceRef.current) { instanceRef.current.remove(); instanceRef.current = null; }
    };
  }, [lat, lng]);

  return <div ref={mapRef} style={{ height: 140 }} className="w-full" />;
}

/* ────────────────────────────────────────────────────────────
   Form modal (create / edit)
───────────────────────────────────────────────────────────── */
function FormModal({ open, editId, form, errors, saving, onClose, onChange, onSave }) {
  if (!open) return null;

  const handleGeoSelect = (r) => {
    onChange('name',    r.name    || '');
    onChange('state',   r.state   || '');
    onChange('lat',     r.lat     ?? '');
    onChange('lng',     r.lng     ?? '');
    onChange('placeId', r.placeId || '');
  };

  const hasCoords = form.lat !== '' && form.lng !== '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[92vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
              </svg>
            </div>
            <h2 className="font-bold text-gray-900 text-base">{editId ? 'Edit Location' : 'Add Location'}</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-6 space-y-4 overflow-y-auto">

          {/* OSM Geocode Search */}
          <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 space-y-3">
            <GeoSearch onSelect={handleGeoSelect} />

            {/* Mini map preview (Leaflet) */}
            {hasCoords && (
              <div className="rounded-xl overflow-hidden border border-blue-100" style={{ height: 140 }}>
                <MiniMap lat={Number(form.lat)} lng={Number(form.lng)} />
              </div>
            )}
          </div>

          {/* Manual fields */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="City / State Name" required>
              <input value={form.name} onChange={e => onChange('name', e.target.value)} placeholder="e.g. Hyderabad" className={inputCls} />
              {errors.name && <p className="text-red-500 text-[11px] mt-1">{errors.name}</p>}
            </Field>
            <Field label="State">
              <input value={form.state} onChange={e => onChange('state', e.target.value)} placeholder="e.g. Telangana" className={inputCls} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Latitude" hint="Decimal degrees (auto-filled from search)">
              <input
                type="number" step="any"
                value={form.lat}
                onChange={e => onChange('lat', e.target.value)}
                placeholder="17.3850"
                className={inputCls}
              />
            </Field>
            <Field label="Longitude" hint="Decimal degrees (auto-filled from search)">
              <input
                type="number" step="any"
                value={form.lng}
                onChange={e => onChange('lng', e.target.value)}
                placeholder="78.4867"
                className={inputCls}
              />
            </Field>
          </div>

          {/* Type */}
          <Field label="Type">
            <div className="flex gap-2">
              {['city', 'state'].map(t => (
                <button key={t} type="button" onClick={() => onChange('type', t)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all capitalize ${form.type === t ? 'border-primary bg-primary text-white' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                  {t === 'city' ? '🏙 City' : '🗺 State'}
                </button>
              ))}
            </div>
          </Field>

          {/* Status toggle */}
          <button type="button" onClick={() => onChange('isActive', !form.isActive)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all ${form.isActive ? 'border-emerald-200 bg-emerald-50' : 'border-gray-200 bg-gray-50'}`}>
            <span className={`text-sm font-semibold ${form.isActive ? 'text-emerald-700' : 'text-gray-500'}`}>
              {form.isActive ? '✓ Active — visible to users' : '✗ Inactive — hidden from users'}
            </span>
            <div className={`w-10 h-5 rounded-full transition-colors relative ${form.isActive ? 'bg-emerald-500' : 'bg-gray-300'}`}>
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form.isActive ? 'left-5' : 'left-0.5'}`} />
            </div>
          </button>

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
            <button onClick={onSave} disabled={saving}
              className="flex-1 py-2.5 bg-primary hover:bg-primary-light text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
              {saving && <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
              {saving ? 'Saving…' : editId ? 'Save Changes' : 'Add Location'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Delete modal
───────────────────────────────────────────────────────────── */
function DeleteModal({ loc, loading, onConfirm, onCancel }) {
  if (!loc) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center">
        <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-red-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1">Delete "{loc.name}"?</h3>
        <p className="text-gray-500 text-sm mb-5">This will <span className="font-semibold text-red-500">permanently</span> remove this location from the database.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading
              ? <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              : <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            }
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Leaflet map view
───────────────────────────────────────────────────────────── */
function MapView({ locations }) {
  const mapRef      = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;

    /* destroy previous instance if switching tabs */
    if (instanceRef.current) {
      instanceRef.current.remove();
      instanceRef.current = null;
    }

    const map = L.map(mapRef.current, { zoomControl: true }).setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: '',
      html: `<div style="width:28px;height:28px;background:#002F34;border:3px solid #FFCD1E;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,0.35)"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
      popupAnchor: [0, -30],
    });

    const valid = locations.filter(l => l.lat != null && l.lng != null);

    valid.forEach(loc => {
      const popup = `
        <div style="font-family:Inter,sans-serif;min-width:140px">
          <div style="font-weight:700;font-size:13px;color:#111">${loc.name}</div>
          ${loc.state ? `<div style="font-size:11px;color:#666;margin-top:2px">${loc.state}</div>` : ''}
          <div style="display:flex;gap:6px;margin-top:6px;align-items:center">
            <span style="font-size:10px;background:${loc.type === 'state' ? '#EFF6FF' : '#F5F3FF'};color:${loc.type === 'state' ? '#2563EB' : '#7C3AED'};padding:2px 7px;border-radius:99px;font-weight:600">${loc.type === 'state' ? '🗺 State' : '🏙 City'}</span>
            <span style="font-size:10px;background:${loc.isActive ? '#ECFDF5' : '#F9FAFB'};color:${loc.isActive ? '#065F46' : '#9CA3AF'};padding:2px 7px;border-radius:99px;font-weight:600">${loc.isActive ? '● Active' : '○ Inactive'}</span>
          </div>
          <div style="font-size:10px;color:#9CA3AF;margin-top:5px;font-family:monospace">${loc.lat?.toFixed(5)}, ${loc.lng?.toFixed(5)}</div>
        </div>`;
      L.marker([loc.lat, loc.lng], { icon: pinIcon }).addTo(map).bindPopup(popup, { maxWidth: 220 });
    });

    if (valid.length > 0) {
      const bounds = valid.map(l => [l.lat, l.lng]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 10 });
    }

    instanceRef.current = map;

    return () => {
      if (instanceRef.current) { instanceRef.current.remove(); instanceRef.current = null; }
    };
  }, [locations]);

  const withCoords = locations.filter(l => l.lat != null && l.lng != null).length;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Map header bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50/60">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <svg className="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
          {withCoords} of {locations.length} location{locations.length !== 1 ? 's' : ''} mapped
        </div>
        {withCoords < locations.length && (
          <span className="text-[11px] text-amber-600 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-full">
            {locations.length - withCoords} missing coordinates — edit to add via OSM search
          </span>
        )}
      </div>

      {/* Leaflet map container */}
      <div ref={mapRef} style={{ height: 520 }} />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Skeleton rows
───────────────────────────────────────────────────────────── */
function SkeletonRows() {
  return [...Array(8)].map((_, i) => (
    <tr key={i} className="animate-pulse border-b border-gray-50">
      {[...Array(7)].map((_, j) => (
        <td key={j} className="px-5 py-3.5"><div className="h-3 bg-gray-100 rounded w-3/4" /></td>
      ))}
    </tr>
  ));
}

/* ────────────────────────────────────────────────────────────
   Main component
───────────────────────────────────────────────────────────── */
export default function AdminLocations() {
  const { dispatch, currentUser } = useApp();
  const isAdmin   = currentUser?.role === 'admin';
  const canManage = isAdmin || !!currentUser?.permissions?.includes('locations.manage');

  const [locations,  setLocations]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [toggling,   setToggling]   = useState({});
  const [modal,      setModal]      = useState(false);
  const [form,       setForm]       = useState(BLANK);
  const [editId,     setEditId]     = useState(null);
  const [errors,     setErrors]     = useState({});
  const [deleteLoc,  setDeleteLoc]  = useState(null);
  const [deleting,   setDeleting]   = useState(false);
  const [search,     setSearch]     = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterAct,  setFilterAct]  = useState('all');
  const [tab,        setTab]        = useState('table');   // 'table' | 'map'

  const notify = (type, message) => dispatch({ type: 'ADD_NOTIFICATION', payload: { type, message } });

  const load = () => {
    setLoading(true);
    adminApi.getLocations()
      .then(d => setLocations(d.locations))
      .catch(e => notify('error', e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const filtered = locations.filter(l => {
    const s = search.toLowerCase();
    const matchSearch = !s || l.name.toLowerCase().includes(s) || (l.state || '').toLowerCase().includes(s);
    const matchType   = filterType === 'all' || l.type === filterType;
    const matchAct    = filterAct  === 'all' || (filterAct === 'active' ? l.isActive : !l.isActive);
    return matchSearch && matchType && matchAct;
  });

  const openCreate = () => { setForm(BLANK); setErrors({}); setEditId(null); setModal(true); };
  const openEdit   = (loc) => {
    setForm({ name: loc.name, state: loc.state || '', type: loc.type || 'city', isActive: loc.isActive, lat: loc.lat ?? '', lng: loc.lng ?? '', placeId: loc.placeId || '' });
    setErrors({});
    setEditId(loc._id);
    setModal(true);
  };

  const handleChange = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    return e;
  };

  const save = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    const payload = {
      ...form,
      lat: form.lat !== '' ? Number(form.lat) : null,
      lng: form.lng !== '' ? Number(form.lng) : null,
    };
    try {
      if (editId) {
        const res = await adminApi.updateLocation(editId, payload);
        setLocations(prev => prev.map(l => l._id === editId ? res.location : l));
        notify('success', `"${form.name}" updated.`);
      } else {
        const res = await adminApi.createLocation(payload);
        setLocations(prev => [...prev, res.location]);
        notify('success', `"${form.name}" added.`);
      }
      setModal(false);
    } catch (err) {
      notify('error', err.message);
    } finally { setSaving(false); }
  };

  const toggleActive = async (loc) => {
    setToggling(t => ({ ...t, [loc._id]: true }));
    try {
      const res = await adminApi.updateLocation(loc._id, { isActive: !loc.isActive });
      setLocations(prev => prev.map(l => l._id === loc._id ? res.location : l));
      notify('success', loc.isActive ? `"${loc.name}" deactivated.` : `"${loc.name}" activated.`);
    } catch (err) {
      notify('error', err.message);
    } finally { setToggling(t => { const n = { ...t }; delete n[loc._id]; return n; }); }
  };

  const doDelete = async () => {
    if (!deleteLoc) return;
    setDeleting(true);
    try {
      await adminApi.deleteLocation(deleteLoc._id);
      setLocations(prev => prev.filter(l => l._id !== deleteLoc._id));
      setDeleteLoc(null);
      notify('success', `"${deleteLoc.name}" deleted.`);
    } catch (err) {
      notify('error', err.message);
    } finally { setDeleting(false); }
  };

  const activeCount = locations.filter(l => l.isActive).length;
  const cityCount   = locations.filter(l => l.type === 'city').length;
  const stateCount  = locations.filter(l => l.type === 'state').length;
  const mappedCount = locations.filter(l => l.lat != null && l.lng != null).length;

  return (
    <div className="p-6 space-y-5">

      {/* ── Page header ── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Locations</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {locations.length} total ·{' '}
            <span className="text-emerald-600 font-medium">{activeCount} active</span> ·{' '}
            <span className="text-violet-600 font-medium">{cityCount} cities</span> ·{' '}
            <span className="text-blue-600 font-medium">{stateCount} states</span> ·{' '}
            <span className="text-red-500 font-medium">{mappedCount} on map</span>
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-primary text-white font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-primary-light transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
            Add Location
          </button>
        )}
      </div>

      {/* ── Stats strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total',    value: locations.length, color: 'bg-gray-50 text-gray-700',    border: 'border-gray-200'   },
          { label: 'Active',   value: activeCount,      color: 'bg-emerald-50 text-emerald-700', border: 'border-emerald-100' },
          { label: 'Cities',   value: cityCount,        color: 'bg-violet-50 text-violet-700',  border: 'border-violet-100'  },
          { label: 'Mapped',   value: mappedCount,      color: 'bg-red-50 text-red-600',         border: 'border-red-100'     },
        ].map(s => (
          <div key={s.label} className={`${s.color} border ${s.border} rounded-2xl px-4 py-3`}>
            <div className="text-2xl font-black">{s.value}</div>
            <div className="text-xs font-semibold mt-0.5 opacity-70">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Filters + tab toggle ── */}
      <div className="flex flex-wrap gap-2 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <input type="text" placeholder="Search locations…" value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition" />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          )}
        </div>

        {/* Type filter */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          {[['all','All'],['city','Cities'],['state','States']].map(([v, l]) => (
            <button key={v} onClick={() => setFilterType(v)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${filterType === v ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{l}</button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          {[['all','All'],['active','Active'],['inactive','Inactive']].map(([v, l]) => (
            <button key={v} onClick={() => setFilterAct(v)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${filterAct === v ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{l}</button>
          ))}
        </div>

        <span className="text-xs text-gray-400 flex-1">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>

        {/* Table / Map tabs */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          <button onClick={() => setTab('table')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${tab === 'table' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18M10 4v16M6 4h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z"/></svg>
            Table
          </button>
          <button onClick={() => setTab('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${tab === 'map' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
            Map
          </button>
        </div>
      </div>

      {/* ── Map tab ── */}
      {tab === 'map' && <MapView locations={filtered} />}

      {/* ── Table tab ── */}
      {tab === 'table' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  {['Location','State','Type','Coordinates','Status','Added','Actions'].map(h => (
                    <th key={h} className={`px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? <SkeletonRows /> : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-16 text-center">
                    <div className="text-5xl mb-3">📍</div>
                    <p className="text-gray-500 font-medium text-sm">
                      {search || filterType !== 'all' || filterAct !== 'all' ? 'No locations match your filters' : 'No locations yet'}
                    </p>
                    {!search && filterType === 'all' && filterAct === 'all' && (
                      <button onClick={openCreate} className="mt-3 text-primary text-sm font-semibold hover:underline">Add the first one →</button>
                    )}
                  </td></tr>
                ) : filtered.map(loc => (
                  <tr key={loc._id} className={`hover:bg-gray-50/60 transition-colors ${!loc.isActive ? 'opacity-50' : ''}`}>
                    {/* Name */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-primary/8 flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-primary/60" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
                        </div>
                        <span className="font-semibold text-gray-900 text-[13px]">{loc.name}</span>
                      </div>
                    </td>
                    {/* State */}
                    <td className="px-5 py-3.5 text-gray-500 text-[13px]">{loc.state || <span className="text-gray-300">—</span>}</td>
                    {/* Type */}
                    <td className="px-5 py-3.5"><TypeBadge type={loc.type || 'city'} /></td>
                    {/* Coordinates */}
                    <td className="px-5 py-3.5">
                      {loc.lat != null && loc.lng != null ? (
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
                          <code className="text-[10px] text-gray-500 font-mono">{loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}</code>
                        </div>
                      ) : (
                        <span className="text-[11px] text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full font-medium">No coords</span>
                      )}
                    </td>
                    {/* Status */}
                    <td className="px-5 py-3.5"><StatusBadge active={loc.isActive} /></td>
                    {/* Added */}
                    <td className="px-5 py-3.5 text-gray-400 text-xs whitespace-nowrap">
                      {new Date(loc.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right">
                      {canManage ? (
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(loc)} title="Edit"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary/5 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                          </button>
                          <button onClick={() => toggleActive(loc)} disabled={!!toggling[loc._id]}
                            title={loc.isActive ? 'Deactivate' : 'Activate'}
                            className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${loc.isActive ? 'text-gray-400 hover:text-orange-500 hover:bg-orange-50' : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'}`}>
                            {toggling[loc._id]
                              ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                              : loc.isActive
                                ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/></svg>
                                : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                            }
                          </button>
                          <button onClick={() => setDeleteLoc(loc)} title="Delete"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-gray-300">View only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FormModal open={modal} editId={editId} form={form} errors={errors} saving={saving}
        onClose={() => setModal(false)} onChange={handleChange} onSave={save} />

      <DeleteModal loc={deleteLoc} loading={deleting} onConfirm={doDelete} onCancel={() => setDeleteLoc(null)} />
    </div>
  );
}
