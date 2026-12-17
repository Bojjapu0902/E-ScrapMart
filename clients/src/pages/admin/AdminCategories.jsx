import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useApp } from '../../context/AppContext';

/* ─── SVG icon helper ─────────────────────────────────────────── */
const Svg = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    className="w-7 h-7">
    {children}
  </svg>
);

/* ─── Icons (same as CategoryStep) ───────────────────────────── */
const ICONS = {
  computer:          <Svg><rect x="2" y="3" width="20" height="13" rx="2" /><path d="M8 21h8M12 16v5" /></Svg>,
  computers:         <Svg><rect x="2" y="3" width="20" height="13" rx="2" /><path d="M8 21h8M12 16v5" /></Svg>,
  laptop:            <Svg><path d="M20 16V6a2 2 0 00-2-2H6a2 2 0 00-2 2v10" /><path d="M1 16h22l-1 2H2l-1-2z" /><path d="M9 12h6" /></Svg>,
  laptops:           <Svg><path d="M20 16V6a2 2 0 00-2-2H6a2 2 0 00-2 2v10" /><path d="M1 16h22l-1 2H2l-1-2z" /><path d="M9 12h6" /></Svg>,
  printer:           <Svg><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></Svg>,
  printers:          <Svg><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></Svg>,
  scanner:           <Svg><rect x="2" y="8" width="20" height="10" rx="2" /><path d="M6 8V6a4 4 0 014-4h4a4 4 0 014 4v2M2 13h20" /></Svg>,
  scanners:          <Svg><rect x="2" y="8" width="20" height="10" rx="2" /><path d="M6 8V6a4 4 0 014-4h4a4 4 0 014 4v2M2 13h20" /></Svg>,
  server:            <Svg><rect x="2" y="2" width="20" height="8" rx="2" /><rect x="2" y="14" width="20" height="8" rx="2" /><path d="M6 6h.01M6 18h.01M10 6h4" /></Svg>,
  servers:           <Svg><rect x="2" y="2" width="20" height="8" rx="2" /><rect x="2" y="14" width="20" height="8" rx="2" /><path d="M6 6h.01M6 18h.01M10 6h4" /></Svg>,
  'mobile-phone':    <Svg><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M9 7h6M12 17h.01" /></Svg>,
  'mobile-phones':   <Svg><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M9 7h6M12 17h.01" /></Svg>,
  router:            <Svg><path d="M1.42 9a16 16 0 0121.16 0M5 12.55a11 11 0 0114.08 0M8.53 16.11a6 6 0 016.95 0" /><path d="M12 20v.5" strokeWidth="2" /></Svg>,
  routers:           <Svg><path d="M1.42 9a16 16 0 0121.16 0M5 12.55a11 11 0 0114.08 0M8.53 16.11a6 6 0 016.95 0" /><path d="M12 20v.5" strokeWidth="2" /></Svg>,
  modem:             <Svg><rect x="2" y="12" width="20" height="8" rx="2" /><path d="M7 12V9M12 12V8M17 12V9M5 9a7 7 0 0114 0" /><path d="M6 16h.01M10 16h.01M14 16h.01" /></Svg>,
  modems:            <Svg><rect x="2" y="12" width="20" height="8" rx="2" /><path d="M7 12V9M12 12V8M17 12V9M5 9a7 7 0 0114 0" /><path d="M6 16h.01M10 16h.01M14 16h.01" /></Svg>,
  tv:                <Svg><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M8 3l4 4 4-4M9 14h6M9 17h4" /></Svg>,
  tvs:               <Svg><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M8 3l4 4 4-4M9 14h6M9 17h4" /></Svg>,
  'audio-system':    <Svg><rect x="4" y="2" width="16" height="20" rx="2" /><circle cx="12" cy="14" r="4" /><circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" /><path d="M12 6v.01" strokeWidth="2.5" /></Svg>,
  'audio-systems':   <Svg><rect x="4" y="2" width="16" height="20" rx="2" /><circle cx="12" cy="14" r="4" /><circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" /><path d="M12 6v.01" strokeWidth="2.5" /></Svg>,
  camera:            <Svg><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" /><circle cx="12" cy="13" r="4" /></Svg>,
  cameras:           <Svg><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" /><circle cx="12" cy="13" r="4" /></Svg>,
  'dvd-player':      <Svg><rect x="1" y="7" width="22" height="10" rx="2" /><circle cx="14" cy="12" r="3" /><path d="M5 10v4" /></Svg>,
  'dvd-players':     <Svg><rect x="1" y="7" width="22" height="10" rx="2" /><circle cx="14" cy="12" r="3" /><path d="M5 10v4" /></Svg>,
  'gaming-console':  <Svg><path d="M6 12h4m-2-2v4M18 11h.01M16 13h.01" /><path d="M2 10.5A7.5 7.5 0 019.5 3h5A7.5 7.5 0 0122 10.5l.5 3A4 4 0 0119 18h-1l-2-3H8L6 18H5a4 4 0 01-3.5-4.5l.5-3z" /></Svg>,
  'gaming-consoles': <Svg><path d="M6 12h4m-2-2v4M18 11h.01M16 13h.01" /><path d="M2 10.5A7.5 7.5 0 019.5 3h5A7.5 7.5 0 0122 10.5l.5 3A4 4 0 0119 18h-1l-2-3H8L6 18H5a4 4 0 01-3.5-4.5l.5-3z" /></Svg>,
  refrigerator:      <Svg><path d="M5 4a2 2 0 012-2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4z" /><path d="M5 10h14M9 6v4M9 15v4" /></Svg>,
  refrigerators:     <Svg><path d="M5 4a2 2 0 012-2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4z" /><path d="M5 10h14M9 6v4M9 15v4" /></Svg>,
  'washing-machine': <Svg><rect x="2" y="2" width="20" height="20" rx="2" /><circle cx="12" cy="13" r="5" /><path d="M12 8a5 5 0 014 8M5 6h4" /></Svg>,
  'washing-machines':<Svg><rect x="2" y="2" width="20" height="20" rx="2" /><circle cx="12" cy="13" r="5" /><path d="M12 8a5 5 0 014 8M5 6h4" /></Svg>,
  'air-conditioner': <Svg><rect x="1" y="4" width="22" height="10" rx="2" /><path d="M7 14v5M12 14v5M17 14v5M5 9h14M5 12h8" /></Svg>,
  'air-conditioners':<Svg><rect x="1" y="4" width="22" height="10" rx="2" /><path d="M7 14v5M12 14v5M17 14v5M5 9h14M5 12h8" /></Svg>,
  dishwasher:        <Svg><rect x="2" y="2" width="20" height="20" rx="2" /><circle cx="12" cy="13" r="5" /><path d="M6 6h4M12 8a5 5 0 010 10" /></Svg>,
  dishwashers:       <Svg><rect x="2" y="2" width="20" height="20" rx="2" /><circle cx="12" cy="13" r="5" /><path d="M6 6h4M12 8a5 5 0 010 10" /></Svg>,
  mixer:             <Svg><path d="M8 3l8 4-8 4V3z" /><path d="M6 11h12M10 14h4l-1 5H11l-1-5zM11 19l-1 3h4l-1-3" /></Svg>,
  mixers:            <Svg><path d="M8 3l8 4-8 4V3z" /><path d="M6 11h12M10 14h4l-1 5H11l-1-5zM11 19l-1 3h4l-1-3" /></Svg>,
  toaster:           <Svg><path d="M4 11h16v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7z" /><path d="M8 5v6M12 3v8M16 5v6M4 11a8 8 0 0116 0" /></Svg>,
  toasters:          <Svg><path d="M4 11h16v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7z" /><path d="M8 5v6M12 3v8M16 5v6M4 11a8 8 0 0116 0" /></Svg>,
  'electric-iron':   <Svg><path d="M2 16h16l4-9H6L2 16z" /><path d="M2 20h20M7 12h8" /></Svg>,
  'electric-irons':  <Svg><path d="M2 16h16l4-9H6L2 16z" /><path d="M2 20h20M7 12h8" /></Svg>,
  'vacuum-cleaner':  <Svg><circle cx="17" cy="18" r="3" /><path d="M3 13h10a4 4 0 014 4v1H3v-5z" /><path d="M10 13V8a3 3 0 016 0v5" /></Svg>,
  'vacuum-cleaners': <Svg><circle cx="17" cy="18" r="3" /><path d="M3 13h10a4 4 0 014 4v1H3v-5z" /><path d="M10 13V8a3 3 0 016 0v5" /></Svg>,
  'hair-dryer':      <Svg><path d="M5 3h10l-4 9H5V3z" /><path d="M5 12l3 9M18 5a4 4 0 010 8M15 5l4 1M15 11l4-1" /></Svg>,
  'hair-dryers':     <Svg><path d="M5 3h10l-4 9H5V3z" /><path d="M5 12l3 9M18 5a4 4 0 010 8M15 5l4 1M15 11l4-1" /></Svg>,
};

const DEFAULT_ICON = (
  <Svg><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 9h6M9 13h4" /></Svg>
);

/* ─── Group metadata ──────────────────────────────────────────── */
const GROUPS = [
  { id: 'Computers & IT',      dot: 'bg-blue-500',   pill: 'border-blue-200 text-blue-700'   },
  { id: 'Mobile & Networking', dot: 'bg-violet-500', pill: 'border-violet-200 text-violet-700' },
  { id: 'Entertainment',       dot: 'bg-amber-500',  pill: 'border-amber-200 text-amber-700'  },
  { id: 'Large Appliances',    dot: 'bg-teal-500',   pill: 'border-teal-200 text-teal-700'    },
  { id: 'Small Appliances',    dot: 'bg-rose-500',   pill: 'border-rose-200 text-rose-700'    },
];

const BLANK = { slug: '', label: '', group: '', icon: '', description: '', color: '', borderColor: '', subcategories: '' };
const inputCls = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition placeholder-gray-300";

/* ─── Form modal ──────────────────────────────────────────────── */
function Field({ label, required, hint, children }) {
  return (
    <div>
      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-gray-400 text-[10px] mt-1">{hint}</p>}
    </div>
  );
}

function FormModal({ open, editId, form, errors, saving, onClose, onChange, onSave }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="font-bold text-gray-900 text-base">{editId ? 'Edit Category' : 'New Category'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Live preview */}
          {(form.icon || form.label) && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-primary bg-primary/10 flex-shrink-0`}>
                {ICONS[form.slug] || <span className="text-2xl">{form.icon || '📦'}</span>}
              </div>
              <div>
                <div className="font-semibold text-gray-800 text-sm">{form.label || 'Label preview'}</div>
                <div className="text-gray-400 text-[11px] font-mono">{form.slug || 'slug-preview'}</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Slug" required>
              <input value={form.slug}
                onChange={e => onChange('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                placeholder="e.g. laptops" disabled={!!editId}
                className={`${inputCls} ${editId ? 'bg-gray-50 cursor-not-allowed' : ''}`} />
              {errors.slug && <p className="text-red-500 text-[11px] mt-1">{errors.slug}</p>}
            </Field>
            <Field label="Label" required>
              <input value={form.label} onChange={e => onChange('label', e.target.value)}
                placeholder="e.g. Laptops" className={inputCls} />
              {errors.label && <p className="text-red-500 text-[11px] mt-1">{errors.label}</p>}
            </Field>
          </div>

          <Field label="Group" required hint="Groups the category under a section tab">
            <select value={form.group} onChange={e => onChange('group', e.target.value)} className={inputCls}>
              <option value="">— Select a group —</option>
              {GROUPS.map(g => <option key={g.id} value={g.id}>{g.id}</option>)}
            </select>
            {errors.group && <p className="text-red-500 text-[11px] mt-1">{errors.group}</p>}
          </Field>

          <Field label="Description">
            <textarea value={form.description} onChange={e => onChange('description', e.target.value)}
              placeholder="Short description…" rows={2} className={`${inputCls} resize-none`} />
          </Field>

          <Field label="Subcategories / Models" hint="Comma-separated, e.g. Gaming Laptop, Ultrabook, Chromebook">
            <input value={form.subcategories} onChange={e => onChange('subcategories', e.target.value)}
              placeholder="e.g. Gaming Laptop, Ultrabook, Chromebook" className={inputCls} />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Color Class" hint="Tailwind bg + text">
              <input value={form.color} onChange={e => onChange('color', e.target.value)}
                placeholder="bg-blue-100 text-blue-700" className={inputCls} />
            </Field>
            <Field label="Border Class">
              <input value={form.borderColor} onChange={e => onChange('borderColor', e.target.value)}
                placeholder="border-blue-300" className={inputCls} />
            </Field>
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
            <button onClick={onSave} disabled={saving} className="flex-1 py-2.5 bg-primary hover:bg-primary-light text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
              {saving ? 'Saving…' : editId ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Delete modal ────────────────────────────────────────────── */
function DeleteModal({ cat, loading, onConfirm, onCancel }) {
  if (!cat) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
        <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary">
          {ICONS[cat.slug] || DEFAULT_ICON}
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">Delete "{cat.label}"?</h3>
        <p className="text-gray-500 text-sm text-center mb-1">This will <span className="font-semibold text-red-500">permanently</span> remove this category.</p>
        <p className="text-gray-400 text-xs text-center mb-6">Existing listings tagged with this category will not be affected.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading
              ? <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
              : <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>}
            {loading ? 'Deleting…' : 'Delete permanently'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main component ──────────────────────────────────────────── */
export default function AdminCategories() {
  const { dispatch, currentUser } = useApp();
  const isAdmin   = currentUser?.role === 'admin';
  const canManage = isAdmin || !!currentUser?.permissions?.includes('categories.manage');

  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [toggling,   setToggling]   = useState({});
  const [activeGroup, setActiveGroup] = useState(GROUPS[0].id);
  const [modal,      setModal]      = useState(false);
  const [form,       setForm]       = useState(BLANK);
  const [editId,     setEditId]     = useState(null);
  const [errors,     setErrors]     = useState({});
  const [deleteCat,  setDeleteCat]  = useState(null);
  const [deleting,   setDeleting]   = useState(false);
  const [hovered,    setHovered]    = useState(null);
  const [seeding,    setSeeding]    = useState(false);

  const load = () => {
    setLoading(true);
    adminApi.getCategories()
      .then(d => setCategories(d.categories))
      .catch(e => dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const seedDefaults = async () => {
    setSeeding(true);
    try {
      const res = await adminApi.seedDefaultCategories();
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: res.message } });
      load();
    } catch (e) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } });
    } finally { setSeeding(false); }
  };

  const openCreate = () => {
    setForm({ ...BLANK, group: activeGroup });
    setErrors({});
    setEditId(null);
    setModal(true);
  };

  const openEdit = (cat) => {
    setForm({
      slug: cat.slug,
      label: cat.label,
      group: cat.group || '',
      icon: cat.icon || '',
      description: cat.description || '',
      color: cat.color || '',
      borderColor: cat.borderColor || '',
      subcategories: Array.isArray(cat.subcategories) ? cat.subcategories.join(', ') : '',
    });
    setErrors({});
    setEditId(cat._id);
    setModal(true);
  };

  const handleChange = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };

  const validate = () => {
    const e = {};
    if (!form.slug.trim())  e.slug  = 'Slug is required';
    if (!form.label.trim()) e.label = 'Label is required';
    if (!form.group.trim()) e.group = 'Group is required';
    return e;
  };

  const buildPayload = () => ({
    ...form,
    subcategories: form.subcategories
      ? form.subcategories.split(',').map(s => s.trim()).filter(Boolean)
      : [],
  });

  const save = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      if (editId) {
        const res = await adminApi.updateCategory(editId, buildPayload());
        setCategories(prev => prev.map(c => c._id === editId ? res.category : c));
        dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: `"${form.label}" updated.` } });
      } else {
        const res = await adminApi.createCategory(buildPayload());
        setCategories(prev => [...prev, res.category]);
        dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: `"${form.label}" created.` } });
      }
      setModal(false);
    } catch (err) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: err.message } });
    } finally { setSaving(false); }
  };

  const toggleActive = async (cat) => {
    setToggling(t => ({ ...t, [cat._id]: true }));
    try {
      const res = await adminApi.updateCategory(cat._id, { isActive: !cat.isActive });
      setCategories(prev => prev.map(c => c._id === cat._id ? res.category : c));
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: cat.isActive ? `"${cat.label}" deactivated.` : `"${cat.label}" activated.` } });
    } catch (e) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } });
    } finally { setToggling(t => { const n = { ...t }; delete n[cat._id]; return n; }); }
  };

  const doDelete = async () => {
    if (!deleteCat) return;
    setDeleting(true);
    try {
      await adminApi.deleteCategory(deleteCat._id);
      setCategories(prev => prev.filter(c => c._id !== deleteCat._id));
      setDeleteCat(null);
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: `"${deleteCat.label}" deleted.` } });
    } catch (e) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } });
    } finally { setDeleting(false); }
  };

  const visibleCats  = categories.filter(c => c.group === activeGroup);
  const activeCount  = categories.filter(c => c.isActive).length;
  const inactiveCount = categories.length - activeCount;

  return (
    <div className="p-6 space-y-5">

      {/* Page header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {categories.length} total ·{' '}
            <span className="text-emerald-600 font-medium">{activeCount} active</span>
            {inactiveCount > 0 && <> · <span className="text-gray-400">{inactiveCount} inactive</span></>}
          </p>
        </div>
        {canManage && (
          <div className="flex items-center gap-2">
            {/* <button onClick={seedDefaults} disabled={seeding}
              className="flex items-center gap-2 border border-gray-200 text-gray-600 font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-60">
              {seeding ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              )}
              {seeding ? 'Importing…' : 'Import Defaults'}
            </button> */}
            <button onClick={openCreate}
              className="flex items-center gap-2 bg-primary text-white font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-primary-light transition-colors shadow-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Category
            </button>
          </div>
        )}
      </div>

      {/* ── Group tabs (same style as CategoryStep) ── */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {GROUPS.map(g => {
          const count = categories.filter(c => c.group === g.id).length;
          return (
            <button key={g.id} type="button" onClick={() => setActiveGroup(g.id)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeGroup === g.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${activeGroup === g.id ? 'bg-white/70' : g.dot}`} />
              {g.id}
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-0.5 ${
                activeGroup === g.id ? 'bg-white/20 text-white' : 'bg-white text-gray-500'
              }`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* ── Category cards grid ── */}
      {loading ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 border-gray-100 bg-gray-50 animate-pulse">
              <div className="w-12 h-12 rounded-xl bg-gray-200" />
              <div className="h-3 w-16 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      ) : visibleCats.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 py-20 text-center">
          <div className="text-5xl mb-4">🏷️</div>
          <p className="text-gray-600 font-medium">No categories in "{activeGroup}" yet</p>
          {canManage && (
            <button onClick={openCreate} className="mt-4 text-primary text-sm font-semibold hover:underline">Add one →</button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {visibleCats.map(cat => (
            <div
              key={cat._id}
              onMouseEnter={() => setHovered(cat._id)}
              onMouseLeave={() => setHovered(null)}
              className={`group relative flex flex-col items-center gap-2.5 p-3 sm:p-4 rounded-2xl border-2 transition-all duration-200 ${
                !cat.isActive
                  ? 'border-dashed border-gray-200 bg-gray-50 opacity-50'
                  : 'border-gray-100 bg-gray-50 hover:border-primary/30 hover:bg-white hover:-translate-y-0.5 hover:shadow-sm'
              }`}
            >
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 shadow-sm ${
                hovered === cat._id && cat.isActive
                  ? 'bg-primary/10 text-primary'
                  : 'bg-white text-gray-400'
              }`}>
                {ICONS[cat.slug] || DEFAULT_ICON}
              </div>

              {/* Label */}
              <span className={`text-[11px] sm:text-xs font-semibold leading-tight text-center transition-colors duration-200 ${
                hovered === cat._id && cat.isActive ? 'text-primary' : 'text-gray-600'
              }`}>
                {cat.label}
              </span>

              {/* Inactive badge */}
              {!cat.isActive && (
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide">Inactive</span>
              )}

              {/* CRUD overlay on hover (admin only) */}
              {canManage && hovered === cat._id && (
                <div className="absolute inset-0 rounded-2xl bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center gap-1.5 z-10">
                  <span className="text-[10px] font-bold text-gray-700 mb-0.5">{cat.label}</span>

                  {/* Edit */}
                  <button onClick={() => openEdit(cat)}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-[10px] font-semibold transition-colors w-20 justify-center">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Edit
                  </button>

                  {/* Toggle active */}
                  <button
                    onClick={() => toggleActive(cat)}
                    disabled={!!toggling[cat._id]}
                    className={`flex items-center gap-1 px-3 py-1 rounded-lg text-[10px] font-semibold transition-colors w-20 justify-center disabled:opacity-50 ${
                      cat.isActive
                        ? 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                        : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                    }`}
                  >
                    {toggling[cat._id] ? (
                      <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : cat.isActive ? (
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                      </svg>
                    ) : (
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                    {cat.isActive ? 'Disable' : 'Enable'}
                  </button>

                  {/* Delete */}
                  <button onClick={() => setDeleteCat(cat)}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 text-[10px] font-semibold transition-colors w-20 justify-center">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}

          {/* Add new tile */}
          {canManage && (
            <button onClick={openCreate}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-all duration-200 min-h-[100px]">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-[11px] font-semibold leading-tight text-center">Add New</span>
            </button>
          )}
        </div>
      )}

      <FormModal
        open={modal} editId={editId} form={form} errors={errors} saving={saving}
        onClose={() => setModal(false)} onChange={handleChange} onSave={save}
      />

      <DeleteModal
        cat={deleteCat} loading={deleting}
        onConfirm={doDelete} onCancel={() => setDeleteCat(null)}
      />
    </div>
  );
}
