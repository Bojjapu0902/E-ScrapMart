import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sellRequestsApi, uploadApi } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_CONFIG = {
  new:       { label: 'Under Review',  bg: 'bg-blue-50',     text: 'text-blue-700',    dot: 'bg-blue-500',    border: 'border-blue-200' },
  pending:   { label: 'In Progress',   bg: 'bg-amber-50',    text: 'text-amber-700',   dot: 'bg-amber-400',   border: 'border-amber-200' },
  completed: { label: 'Approved',      bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500', border: 'border-emerald-200' },
  rejected:  { label: 'Rejected',      bg: 'bg-red-50',      text: 'text-red-600',     dot: 'bg-red-400',     border: 'border-red-200' },
};

const CAT_COLORS = {
  metal: 'bg-gray-100 text-gray-700', plastic: 'bg-blue-50 text-blue-700',
  paper: 'bg-yellow-50 text-yellow-700', ewaste: 'bg-purple-50 text-purple-700',
  glass: 'bg-cyan-50 text-cyan-700', wood: 'bg-amber-50 text-amber-700',
  rubber: 'bg-red-50 text-red-700', textiles: 'bg-pink-50 text-pink-700',
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function DeleteConfirmModal({ post, onConfirm, onCancel, loading }) {
  const isApproved = post.status === 'completed';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 ${isApproved ? 'bg-orange-50' : 'bg-red-50'}`}>
          <svg className={`w-6 h-6 ${isApproved ? 'text-orange-500' : 'text-red-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">Delete Listing?</h3>
        <p className="text-sm text-gray-500 text-center mb-3 line-clamp-2">"{post.title}"</p>
        {isApproved && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl px-3 py-2.5 mb-4">
            <p className="text-xs text-orange-700 font-medium text-center">
              This listing is currently live. Deleting it will notify the admin.
            </p>
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={loading}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-60">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
              isApproved ? 'bg-orange-500 hover:bg-orange-600' : 'bg-red-500 hover:bg-red-600'
            }`}>
            {loading ? 'Deleting…' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

const UNITS      = ['kg', 'piece', 'lot', 'tonne', 'litre', 'metre'];
const CONDITIONS = ['Working', 'Minor Issue', 'Major Issue', 'Not Working', 'For Parts'];
const PICKUPS    = ['Pickup Only', 'Delivery Available', 'Both'];

const MAX_IMAGES = 5;

function EditPostModal({ post, onSave, onCancel }) {
  const [form,   setForm]   = useState({
    title:       post.title       || '',
    description: post.description || '',
    price:       post.price       ?? '',
    unit:        post.unit        || 'kg',
    condition:   post.condition   || 'Working',
    weight:      post.weight      || '',
    minOrder:    post.minOrder    || '',
    city:        post.city        || '',
    area:        post.area        || '',
    pickup:      post.pickup      || 'Pickup Only',
  });
  const [images,      setImages]      = useState((post.images || []).filter(Boolean));
  const [uploading,   setUploading]   = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [saving,      setSaving]      = useState(false);
  const [error,       setError]       = useState('');
  const fileRef = useRef(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleImageUpload = async (e) => {
    const selected  = Array.from(e.target.files);
    const remaining = MAX_IMAGES - images.length;
    const toUpload  = selected.slice(0, remaining);
    if (!toUpload.length) return;
    for (const f of toUpload) {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(f.type)) {
        setUploadError('Only JPEG, PNG and WEBP images are allowed.');
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        setUploadError(`"${f.name}" exceeds 5 MB limit.`);
        return;
      }
    }
    setUploadError('');
    setUploading(true);
    try {
      const res = await uploadApi.images(toUpload, post.category || 'general');
      setImages(prev => [...prev, ...res.urls]);
    } catch (err) {
      setUploadError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (i) => setImages(prev => prev.filter((_, j) => j !== i));

  const makeMain = (i) => {
    if (i === 0) return;
    setImages(prev => { const a = [...prev]; [a[0], a[i]] = [a[i], a[0]]; return a; });
  };

  const handleSave = async () => {
    if (!form.title.trim()) { setError('Title is required.'); return; }
    if (!form.price)        { setError('Price is required.'); return; }
    if (!form.city.trim())  { setError('City is required.');  return; }
    setError('');
    setSaving(true);
    try {
      const res = await sellRequestsApi.update(post._id, { ...form, price: Number(form.price), images });
      onSave(res.sellRequest);
    } catch (err) {
      setError(err.message || 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <motion.div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col"
        style={{ maxHeight: '90vh' }}
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1,    y: 0  }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h3 className="font-black text-gray-900 text-base">Edit Post</h3>
            <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">{post.title}</p>
          </div>
          <button onClick={onCancel} className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition text-gray-400 hover:text-gray-700">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 py-4 space-y-4 flex-1">

          {/* Info banner */}
          <div className="flex gap-2.5 bg-blue-50 border border-blue-100 rounded-xl p-3">
            <svg className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <p className="text-blue-700 text-xs leading-relaxed">
              You can edit this post only while it's <strong>Under Review</strong> (waiting for admin).
              Once the admin takes any action, editing and deletion are locked.
            </p>
          </div>

          {/* ── Images ── */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-gray-600">Photos</label>
              <span className="text-[10px] text-gray-400">{images.length} / {MAX_IMAGES}</span>
            </div>

            {/* hidden file input */}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleImageUpload}
              disabled={uploading}
            />

            {uploadError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-2">
                {uploadError}
              </p>
            )}

            <div className="grid grid-cols-4 gap-2">
              {images.map((img, i) => (
                <div key={img + i} className="relative group aspect-square">
                  <img
                    src={img}
                    alt=""
                    onClick={() => makeMain(i)}
                    className={`w-full h-full object-cover rounded-xl border-2 cursor-pointer transition-all
                      ${i === 0 ? 'border-primary shadow-sm' : 'border-transparent hover:border-primary/40'}`}
                  />
                  {i === 0 && (
                    <span className="absolute bottom-0 left-0 right-0 text-center text-[9px] bg-primary/80 text-white rounded-b-xl py-0.5 pointer-events-none">
                      Cover
                    </span>
                  )}
                  {i !== 0 && (
                    <span className="absolute bottom-0 left-0 right-0 text-center text-[9px] bg-black/50 text-white rounded-b-xl py-0.5 opacity-0 group-hover:opacity-100 transition pointer-events-none">
                      Set cover
                    </span>
                  )}
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition hover:bg-red-600"
                  >
                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  </button>
                </div>
              ))}

              {/* Add tile */}
              {images.length < MAX_IMAGES && (
                <button
                  onClick={() => !uploading && fileRef.current?.click()}
                  disabled={uploading}
                  className={`aspect-square border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-1 text-xs transition
                    ${uploading
                      ? 'border-primary/30 text-primary/40 cursor-wait'
                      : 'border-gray-200 text-gray-400 hover:border-primary hover:text-primary'}`}
                >
                  {uploading ? (
                    <span className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
                      </svg>
                      <span>Add</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <p className="text-[10px] text-gray-400 mt-1.5">
              Tap a photo to make it the cover · hover and click ✕ to remove
            </p>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title <span className="text-red-400">*</span></label>
            <input
              type="text" maxLength={120}
              value={form.title} onChange={e => set('title', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
              placeholder="e.g. Old Samsung Washing Machine"
            />
          </div>

          {/* Price + Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Price (₹) <span className="text-red-400">*</span></label>
              <input
                type="number" min="0"
                value={form.price} onChange={e => set('price', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Unit</label>
              <select value={form.unit} onChange={e => set('unit', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition bg-white">
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          {/* Condition */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Condition</label>
            <select value={form.condition} onChange={e => set('condition', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition bg-white">
              {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description <span className="text-red-400">*</span></label>
            <textarea
              rows={3} value={form.description} onChange={e => set('description', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition resize-none"
              placeholder="Describe the item, its condition, etc."
            />
          </div>

          {/* Weight + Min Order */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Total Quantity</label>
              <input type="text" value={form.weight} onChange={e => set('weight', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
                placeholder="e.g. 50 kg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Min Order</label>
              <input type="text" value={form.minOrder} onChange={e => set('minOrder', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
                placeholder="e.g. 10 kg" />
            </div>
          </div>

          {/* City + Area */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">City <span className="text-red-400">*</span></label>
              <input type="text" value={form.city} onChange={e => set('city', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
                placeholder="e.g. Hyderabad" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Area / Locality</label>
              <input type="text" value={form.area} onChange={e => set('area', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
                placeholder="e.g. Kukatpally" />
            </div>
          </div>

          {/* Pickup */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Pickup / Delivery</label>
            <select value={form.pickup} onChange={e => set('pickup', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition bg-white">
              {PICKUPS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-sm text-red-600">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-5 py-4 border-t border-gray-100 flex-shrink-0">
          <button onClick={onCancel} disabled={saving}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition disabled:opacity-60">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving || uploading}
            className="flex-1 py-2.5 bg-primary text-white rounded-xl text-sm font-bold hover:brightness-110 transition disabled:opacity-60 flex items-center justify-center gap-2">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
              : uploading ? 'Uploading…' : 'Save Changes'
            }
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function PostCard({ req, onDelete, onEdit }) {
  const isApproved = req.status === 'completed';
  const isRejected = req.status === 'rejected';
  const isPending  = req.status === 'pending';
  const canAct     = req.status === 'new'; // edit + delete only before admin takes any action
  const images = (req.images || []).filter(Boolean);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showEdit,    setShowEdit]    = useState(false);
  const [deleting,    setDeleting]    = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await sellRequestsApi.remove(req._id);
      onDelete(req._id);
    } catch (err) {
      alert(err.message || 'Failed to delete. Please try again.');
    } finally {
      setDeleting(false);
      setShowConfirm(false);
    }
  };

  return (
    <>
      {showConfirm && (
        <DeleteConfirmModal
          post={req}
          onConfirm={handleDelete}
          onCancel={() => setShowConfirm(false)}
          loading={deleting}
        />
      )}
      <AnimatePresence>
        {showEdit && (
          <EditPostModal
            post={req}
            onSave={(updated) => { onEdit(updated); setShowEdit(false); }}
            onCancel={() => setShowEdit(false)}
          />
        )}
      </AnimatePresence>
      <div className={`bg-white rounded-2xl border overflow-hidden transition-all ${
        isApproved ? 'border-emerald-200 shadow-sm shadow-emerald-50' :
        isRejected ? 'border-red-100' : 'border-gray-100'
      }`}>
        {/* Approved banner */}
        {isApproved && (
          <div className="bg-emerald-500 px-4 py-2 flex items-center gap-2">
            <svg className="w-4 h-4 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-white text-xs font-bold tracking-wide">Your listing is LIVE — buyers can now contact you!</p>
          </div>
        )}
        {isRejected && (
          <div className="bg-red-50 border-b border-red-100 px-4 py-2 flex items-center gap-2">
            <svg className="w-4 h-4 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-600 text-xs font-medium">This listing was not approved. See admin note below.</p>
          </div>
        )}

        <div className="flex gap-4 p-4">
          {/* Thumbnail */}
          <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-100">
            {images[0] ? (
              <img src={images[0]} alt={req.title} className="w-full h-full object-cover"
                onError={e => { e.target.style.display = 'none'; }} />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-7 h-7 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">{req.title}</h3>
              <StatusBadge status={req.status} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${CAT_COLORS[req.category] || 'bg-gray-100 text-gray-600'}`}>
                {req.category === 'ewaste' ? 'E-Waste' : req.category}
              </span>
              <span className="font-black text-gray-800 text-sm">
                ₹{req.price?.toLocaleString('en-IN')}
                <span className="text-gray-400 font-normal text-xs">/{req.unit}</span>
              </span>
              <span className="flex items-center gap-1 text-gray-400 text-xs">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {req.city}
              </span>
            </div>

            <p className="text-gray-400 text-[11px]">
              Submitted {new Date(req.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>

            {/* Admin note */}
            {req.adminNote && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-1">
                <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wide mb-0.5">Admin Note</p>
                <p className="text-xs text-amber-800 leading-relaxed">{req.adminNote}</p>
              </div>
            )}

            {/* Action buttons */}
            {canAct ? (
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => setShowEdit(true)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary/70 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                  </svg>
                  Edit Post
                </button>
                <span className="w-px h-3 bg-gray-200" />
                <button
                  onClick={() => setShowConfirm(true)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-red-400 hover:text-red-600 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Post
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pt-1">
                {/* Disabled edit */}
                <button disabled
                  className="flex items-center gap-1 text-[11px] font-semibold text-gray-300 cursor-not-allowed"
                  title="Editing is locked after admin review"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                  </svg>
                  Edit Post
                </button>
                <span className="w-px h-3 bg-gray-150" />
                {/* Disabled delete */}
                <button disabled
                  className="flex items-center gap-1 text-[11px] font-semibold text-gray-300 cursor-not-allowed"
                  title="Deletion is locked after admin review"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Post
                </button>
                {/* Lock badge */}
                <span className="flex items-center gap-1 ml-1 text-[10px] text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                  <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                  </svg>
                  {isPending  ? 'Admin is reviewing' :
                   isApproved ? 'Listing approved'   :
                   isRejected ? 'Listing rejected'   : 'Locked'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function ProfilePage() {
  const { currentUser, isLoggedIn } = useApp();
  const navigate = useNavigate();

  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [filter,  setFilter]  = useState('all');

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return; }
    sellRequestsApi.getMy()
      .then(d => setPosts(d.requests || []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [isLoggedIn, navigate]);

  const handlePostDeleted = useCallback((id) => {
    setPosts(prev => prev.filter(p => p._id !== id));
  }, []);

  const handlePostEdited = useCallback((updated) => {
    setPosts(prev => prev.map(p => p._id === updated._id ? updated : p));
  }, []);

  if (!isLoggedIn) return null;

  const counts = {
    all:       posts.length,
    new:       posts.filter(p => p.status === 'new').length,
    pending:   posts.filter(p => p.status === 'pending').length,
    completed: posts.filter(p => p.status === 'completed').length,
    rejected:  posts.filter(p => p.status === 'rejected').length,
  };

  const filtered = filter === 'all' ? posts : posts.filter(p => p.status === filter);

  const initials = (currentUser?.name || 'U').slice(0, 2).toUpperCase();

  return (
    <div className="page-container max-w-3xl mx-auto py-8 space-y-6">

      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-primary to-primary/80" />
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-yellow to-amber-400 flex items-center justify-center text-primary font-black text-2xl border-4 border-white shadow-md flex-shrink-0">
              {initials}
            </div>
            <Link to="/post-ad"
              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Post
            </Link>
          </div>

          <h1 className="text-xl font-black text-gray-900">{currentUser?.name}</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {currentUser?.email || (currentUser?.phone ? `+91 ${currentUser.phone}` : '')}
          </p>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            {[
              { label: 'Total Posts',  value: counts.all,       color: 'text-gray-900' },
              { label: 'Under Review', value: counts.new + counts.pending, color: 'text-blue-600' },
              { label: 'Approved',     value: counts.completed,  color: 'text-emerald-600' },
              { label: 'Rejected',     value: counts.rejected,   color: 'text-red-500' },
            ].map(s => (
              <div key={s.label} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                <p className={`text-2xl font-black ${s.color}`}>{loading ? '—' : s.value}</p>
                <p className="text-gray-400 text-[10px] font-medium mt-0.5 leading-tight">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Posts section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">My Listings</h2>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { key: 'all',       label: 'All',          count: counts.all },
            { key: 'new',       label: 'Under Review', count: counts.new },
            { key: 'pending',   label: 'In Progress',  count: counts.pending },
            { key: 'completed', label: 'Approved',     count: counts.completed },
            { key: 'rejected',  label: 'Rejected',     count: counts.rejected },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                filter === tab.key
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`min-w-[18px] h-[18px] rounded-full text-[10px] font-bold flex items-center justify-center px-1 ${
                  filter === tab.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                }`}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse flex gap-4">
                <div className="w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
            <p className="text-red-600 text-sm font-medium">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="text-5xl mb-3">📦</div>
            <p className="text-gray-500 font-semibold text-sm">
              {filter === 'all' ? "You haven't posted anything yet." : `No ${filter} listings.`}
            </p>
            {filter === 'all' && (
              <Link to="/post-ad" className="inline-flex items-center gap-1.5 mt-4 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Post Your First Listing
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(req => <PostCard key={req._id} req={req} onDelete={handlePostDeleted} onEdit={handlePostEdited} />)}
          </div>
        )}
      </div>
    </div>
  );
}
