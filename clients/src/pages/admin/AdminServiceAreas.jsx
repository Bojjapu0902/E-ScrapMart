import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { adminApi } from '../../services/api';
import { useApp } from '../../context/AppContext';

/* ── Mini preview map in modal ───────────────────────────── */
function MiniMap({ lat, lng, radiusKm }) {
  const ref      = useRef(null);
  const instRef  = useRef(null);

  useEffect(() => {
    if (!ref.current || !lat || !lng) return;
    if (instRef.current) { instRef.current.remove(); instRef.current = null; }

    const map = L.map(ref.current, { zoomControl: false, scrollWheelZoom: false })
      .setView([lat, lng], 10);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    L.circle([lat, lng], {
      radius:      radiusKm * 1000,
      color:       '#002F34',
      fillColor:   '#23E5DB',
      fillOpacity: 0.15,
      weight:      2,
    }).addTo(map);

    const icon = L.divIcon({
      className: '',
      html: `<div style="width:12px;height:12px;background:#002F34;border:2.5px solid #23E5DB;border-radius:50%;"></div>`,
      iconSize: [12, 12], iconAnchor: [6, 6],
    });
    L.marker([lat, lng], { icon }).addTo(map);

    instRef.current = map;
    return () => { if (instRef.current) { instRef.current.remove(); instRef.current = null; } };
  }, [lat, lng, radiusKm]);

  return <div ref={ref} style={{ height: 160, borderRadius: 12, overflow: 'hidden', zIndex: 0 }} />;
}

/* ── Form modal (Add / Edit) ─────────────────────────────── */
const BLANK = { name: '', lat: '', lng: '', radiusKm: '40', district: '', state: '' };

function FormModal({ open, editId, form, setForm, saving, onClose, onSave, isAdmin }) {
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);

  const handleChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  /* Geocode name via Nominatim */
  const geocodeName = async () => {
    if (!form.name.trim()) return;
    setSearching(true);
    try {
      const res  = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(form.name + ', India')}&format=json&limit=1&countrycodes=in`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      if (data[0]) {
        const addr = data[0].address || {};
        setForm(f => ({
          ...f,
          lat:      parseFloat(data[0].lat).toFixed(6),
          lng:      parseFloat(data[0].lon).toFixed(6),
          district: addr.county || addr.city_district || f.district,
          state:    addr.state  || f.state,
        }));
      }
    } catch {}
    finally { setSearching(false); }
  };

  /* Debounce geocode when name changes */
  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (form.name.trim().length > 2) {
      debounceRef.current = setTimeout(geocodeName, 700);
    }
    return () => clearTimeout(debounceRef.current);
  }, [form.name]); // eslint-disable-line

  const mapLat = parseFloat(form.lat);
  const mapLng = parseFloat(form.lng);
  const hasCoords = !isNaN(mapLat) && !isNaN(mapLng);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-y-auto max-h-[90vh] animate-fadeIn">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="font-bold text-gray-900 text-base">
            {editId ? 'Edit Service Area' : 'Add Service Area'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
              Service Area Name *
            </label>
            <div className="flex gap-2">
              <input
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                placeholder="e.g. Kakinada"
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition"
              />
              <button
                type="button"
                onClick={geocodeName}
                disabled={searching || !form.name.trim()}
                title="Lookup coordinates"
                className="px-3 py-2.5 rounded-xl bg-primary/5 border border-primary/20 text-primary hover:bg-primary/10 transition disabled:opacity-40"
              >
                {searching
                  ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                  : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                }
              </button>
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Coordinates auto-fill from name — or enter manually below</p>
          </div>

          {/* Lat / Lng / Radius */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Latitude *</label>
              <input
                type="number" step="any"
                value={form.lat}
                onChange={e => handleChange('lat', e.target.value)}
                placeholder="16.9600"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Longitude *</label>
              <input
                type="number" step="any"
                value={form.lng}
                onChange={e => handleChange('lng', e.target.value)}
                placeholder="82.2400"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Radius (km) *</label>
              <input
                type="number" min="1"
                value={form.radiusKm}
                onChange={e => handleChange('radiusKm', e.target.value)}
                placeholder="40"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition"
              />
            </div>
          </div>

          {/* District / State */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">District</label>
              <input
                value={form.district}
                onChange={e => handleChange('district', e.target.value)}
                placeholder="East Godavari"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">State</label>
              <input
                value={form.state}
                onChange={e => handleChange('state', e.target.value)}
                placeholder="Andhra Pradesh"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition"
              />
            </div>
          </div>

          {/* Live map preview */}
          {hasCoords && (
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Preview</label>
              <MiniMap lat={mapLat} lng={mapLng} radiusKm={Number(form.radiusKm) || 40} />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            {isAdmin && (
              <button onClick={onSave} disabled={saving}
                className="flex-1 py-2.5 bg-primary hover:bg-primary-light text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
                {saving ? 'Saving…' : editId ? 'Save Changes' : 'Add Service Area'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Delete confirm ──────────────────────────────────────── */
function DeleteModal({ area, loading, onConfirm, onCancel }) {
  if (!area) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm animate-fadeIn">
        <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4 text-2xl">📍</div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">Delete "{area.name}"?</h3>
        <p className="text-gray-500 text-sm text-center mb-6">
          This will remove the service area from the map and all coverage features.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────── */
export default function AdminServiceAreas() {
  const { dispatch, currentUser } = useApp();
  const isAdmin   = currentUser?.role === 'admin';
  const canManage = isAdmin || !!currentUser?.permissions?.includes('service_areas.manage');

  const [areas,     setAreas]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [toggling,  setToggling]  = useState({});
  const [modal,     setModal]     = useState(false);
  const [form,      setForm]      = useState(BLANK);
  const [editId,    setEditId]    = useState(null);
  const [deleteArea, setDeleteArea] = useState(null);
  const [deleting,  setDeleting]  = useState(false);

  const notify = (type, message) => dispatch({ type: 'ADD_NOTIFICATION', payload: { type, message } });

  const load = () => {
    setLoading(true);
    adminApi.getServiceAreas()
      .then(d => setAreas(d.serviceAreas || []))
      .catch(e => notify('error', e.message))
      .finally(() => setLoading(false));
  };

  /* Refresh AppContext service areas so homepage map updates live */
  const refreshContext = () => {
    import('../../services/api').then(({ serviceAreasApi }) => {
      serviceAreasApi.getAll()
        .then(d => dispatch({ type: 'SET_SERVICE_AREAS', payload: d.serviceAreas || [] }))
        .catch(() => {});
    });
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const openCreate = () => { setForm(BLANK); setEditId(null); setModal(true); };
  const openEdit   = (a) => {
    setForm({ name: a.name, lat: String(a.lat), lng: String(a.lng), radiusKm: String(a.radiusKm), district: a.district || '', state: a.state || '' });
    setEditId(a._id);
    setModal(true);
  };

  const save = async () => {
    if (!form.name.trim() || !form.lat || !form.lng) {
      notify('error', 'Name, latitude and longitude are required.');
      return;
    }
    setSaving(true);
    try {
      const body = { name: form.name.trim(), lat: form.lat, lng: form.lng, radiusKm: form.radiusKm || 40, district: form.district, state: form.state };
      if (editId) {
        const res = await adminApi.updateServiceArea(editId, body);
        setAreas(prev => prev.map(a => a._id === editId ? res.serviceArea : a));
        notify('success', `"${form.name}" updated.`);
      } else {
        const res = await adminApi.createServiceArea(body);
        setAreas(prev => [...prev, res.serviceArea]);
        notify('success', `"${form.name}" added.`);
      }
      setModal(false);
      refreshContext();
    } catch (e) {
      notify('error', e.message);
    } finally { setSaving(false); }
  };

  const toggleActive = async (area) => {
    setToggling(t => ({ ...t, [area._id]: true }));
    try {
      const res = await adminApi.updateServiceArea(area._id, { isActive: !area.isActive });
      setAreas(prev => prev.map(a => a._id === area._id ? res.serviceArea : a));
      notify('success', area.isActive ? `"${area.name}" hidden.` : `"${area.name}" shown.`);
      refreshContext();
    } catch (e) {
      notify('error', e.message);
    } finally { setToggling(t => { const n = { ...t }; delete n[area._id]; return n; }); }
  };

  const doDelete = async () => {
    if (!deleteArea) return;
    setDeleting(true);
    try {
      await adminApi.deleteServiceArea(deleteArea._id);
      setAreas(prev => prev.filter(a => a._id !== deleteArea._id));
      setDeleteArea(null);
      notify('success', `"${deleteArea.name}" deleted.`);
      refreshContext();
    } catch (e) {
      notify('error', e.message);
    } finally { setDeleting(false); }
  };

  const activeCount = areas.filter(a => a.isActive).length;

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Our Services</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {areas.length} total &nbsp;·&nbsp;
            <span className="text-emerald-600 font-medium">{activeCount} active</span>
            {areas.length - activeCount > 0 && <> &nbsp;·&nbsp; <span className="text-gray-400">{areas.length - activeCount} hidden</span></>}
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-primary text-white font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-primary-light transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Service Area
          </button>
        )}
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 flex items-center gap-2">
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Changes here update the <strong className="mx-0.5">Our Service Area</strong> map on the homepage and coverage filters automatically.
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                {['S.No', 'Service Area', 'Latitude', 'Longitude', 'Radius (km)', 'District', 'State', 'Status', 'Actions'].map(h => (
                  <th key={h} className={`px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap ${['Status', 'Actions'].includes(h) ? 'text-center' : 'text-left'}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(9)].map((_, j) => (
                      <td key={j} className="px-4 py-3.5"><div className="h-3 bg-gray-100 rounded w-3/4" /></td>
                    ))}
                  </tr>
                ))
              ) : areas.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-16 text-center">
                    <div className="text-4xl mb-3">📍</div>
                    <p className="text-gray-500 font-medium text-sm">No service areas yet</p>
                    {canManage && (
                      <button onClick={openCreate} className="mt-3 text-primary text-sm font-semibold hover:underline">
                        Add the first one →
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                areas.map((area, idx) => (
                  <tr key={area._id} className="hover:bg-gray-50/60 transition-colors">
                    {/* S.No */}
                    <td className="px-4 py-3.5 text-gray-400 text-[13px] font-medium">{idx + 1}</td>

                    {/* Name */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <svg className="w-3.5 h-3.5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <span className="font-semibold text-gray-900 text-[13px]">{area.name}</span>
                      </div>
                    </td>

                    {/* Lat */}
                    <td className="px-4 py-3.5 font-mono text-[12px] text-gray-600">{area.lat.toFixed(4)}</td>

                    {/* Lng */}
                    <td className="px-4 py-3.5 font-mono text-[12px] text-gray-600">{area.lng.toFixed(4)}</td>

                    {/* Radius */}
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary bg-primary/5 px-2 py-0.5 rounded-full">
                        {area.radiusKm} km
                      </span>
                    </td>

                    {/* District */}
                    <td className="px-4 py-3.5 text-gray-500 text-[13px]">{area.district || '—'}</td>

                    {/* State */}
                    <td className="px-4 py-3.5 text-gray-500 text-[13px]">{area.state || '—'}</td>

                    {/* Show/Hide toggle */}
                    <td className="px-4 py-3.5 text-center">
                      {canManage ? (
                        <button
                          onClick={() => toggleActive(area)}
                          disabled={!!toggling[area._id]}
                          title={area.isActive ? 'Hide from map' : 'Show on map'}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors disabled:opacity-50 ${
                            area.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                          }`}
                        >
                          {toggling[area._id]
                            ? <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                            : <span className={`w-1.5 h-1.5 rounded-full ${area.isActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          }
                          {area.isActive ? 'Visible' : 'Hidden'}
                        </button>
                      ) : (
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${area.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${area.isActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          {area.isActive ? 'Visible' : 'Hidden'}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEdit(area)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary/5 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        {canManage && (
                          <button
                            onClick={() => setDeleteArea(area)}
                            title="Delete"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <FormModal
        open={modal}
        editId={editId}
        form={form}
        setForm={setForm}
        saving={saving}
        onClose={() => setModal(false)}
        onSave={save}
        isAdmin={canManage}
      />
      <DeleteModal
        area={deleteArea}
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setDeleteArea(null)}
      />
    </div>
  );
}
