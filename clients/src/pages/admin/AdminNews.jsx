import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useApp } from '../../context/AppContext';

const BLANK = { title: '', emoji: '📰', sortOrder: 0 };
const inputCls = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition placeholder-gray-300";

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

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
      active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-400'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-gray-300'}`} />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

function FormModal({ open, editId, form, errors, saving, onClose, onChange, onSave }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-base">
            {editId ? 'Edit News Item' : 'New News Item'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Preview */}
          {form.title && (
            <div className="flex items-center gap-2 p-3 bg-primary/5 border border-primary/10 rounded-xl text-sm">
              <span className="text-lg">{form.emoji || '📰'}</span>
              <span className="text-gray-700 line-clamp-1">{form.title}</span>
            </div>
          )}

          <div className="grid grid-cols-4 gap-3">
            <Field label="Emoji">
              <input
                value={form.emoji}
                onChange={e => onChange('emoji', e.target.value)}
                placeholder="📰"
                className={inputCls}
              />
            </Field>
            <div className="col-span-3">
              <Field label="Sort Order" hint="Lower = appears first">
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={e => onChange('sortOrder', e.target.value)}
                  className={inputCls}
                />
              </Field>
            </div>
          </div>

          <Field label="Ticker Text" required hint="This text scrolls in the navbar ticker">
            <input
              value={form.title}
              onChange={e => onChange('title', e.target.value)}
              placeholder="e.g. Iron scrap prices up 3% this week · ₹25/kg"
              className={inputCls}
            />
            {errors.title && <p className="text-red-500 text-[11px] mt-1">{errors.title}</p>}
          </Field>

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button onClick={onSave} disabled={saving} className="flex-1 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
              {saving ? 'Saving…' : editId ? 'Save Changes' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ item, loading, onConfirm, onCancel }) {
  if (!item) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
        <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4 text-2xl">
          {item.emoji || '🗑️'}
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">Delete this news item?</h3>
        <p className="text-gray-500 text-sm text-center mb-6 line-clamp-2">"{item.title}"</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? (
              <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : 'Delete permanently'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminNews() {
  const { dispatch, currentUser } = useApp();
  const canManage = currentUser?.role === 'admin' || !!currentUser?.permissions?.includes('news.manage');

  const [items,      setItems]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [toggling,   setToggling]   = useState({});
  const [modal,      setModal]      = useState(false);
  const [form,       setForm]       = useState(BLANK);
  const [editId,     setEditId]     = useState(null);
  const [errors,     setErrors]     = useState({});
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting,   setDeleting]   = useState(false);

  const notify = (type, message) => dispatch({ type: 'ADD_NOTIFICATION', payload: { type, message } });

  const load = () => {
    setLoading(true);
    adminApi.getNews()
      .then(d => setItems(d.news))
      .catch(e => notify('error', e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const openCreate = () => { setForm(BLANK); setErrors({}); setEditId(null); setModal(true); };
  const openEdit   = (item) => {
    setForm({ title: item.title, emoji: item.emoji || '📰', sortOrder: item.sortOrder ?? 0 });
    setErrors({});
    setEditId(item._id);
    setModal(true);
  };

  const handleChange = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };

  const save = async () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Ticker text is required';
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      if (editId) {
        const res = await adminApi.updateNews(editId, form);
        setItems(prev => prev.map(i => i._id === editId ? res.news : i));
        notify('success', 'News item updated.');
      } else {
        const res = await adminApi.createNews(form);
        setItems(prev => [res.news, ...prev]);
        notify('success', 'News item created.');
      }
      setModal(false);
    } catch (err) {
      notify('error', err.message);
    } finally { setSaving(false); }
  };

  const toggleActive = async (item) => {
    setToggling(t => ({ ...t, [item._id]: true }));
    try {
      const res = await adminApi.updateNews(item._id, { isActive: !item.isActive });
      setItems(prev => prev.map(i => i._id === item._id ? res.news : i));
      notify('success', item.isActive ? 'Hidden from ticker.' : 'Shown in ticker.');
    } catch (err) {
      notify('error', err.message);
    } finally { setToggling(t => { const n = { ...t }; delete n[item._id]; return n; }); }
  };

  const doDelete = async () => {
    if (!deleteItem) return;
    setDeleting(true);
    try {
      await adminApi.deleteNews(deleteItem._id);
      setItems(prev => prev.filter(i => i._id !== deleteItem._id));
      setDeleteItem(null);
      notify('success', 'News item deleted.');
    } catch (err) {
      notify('error', err.message);
    } finally { setDeleting(false); }
  };

  const activeCount = items.filter(i => i.isActive).length;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">News Ticker</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {items.length} total · <span className="text-emerald-600 font-medium">{activeCount} showing in navbar</span>
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-primary text-white font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-primary/90 transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add News
          </button>
        )}
      </div>

      {/* Ticker preview */}
      {activeCount > 0 && (
        <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4">
          <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest mb-2">Navbar ticker preview</p>
          <div className="flex flex-wrap gap-x-6 gap-y-1.5">
            {items.filter(i => i.isActive).sort((a, b) => a.sortOrder - b.sortOrder).map(i => (
              <span key={i._id} className="text-[12px] text-gray-600">
                {i.emoji} {i.title}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                {['Emoji', 'Ticker Text', 'Order', 'Status', 'Actions'].map(h => (
                  <th key={h} className={`px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-5 py-3.5"><div className="h-3 bg-gray-100 rounded w-3/4" /></td>
                    ))}
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="text-4xl mb-3">📰</div>
                    <p className="text-gray-500 text-sm font-medium">No news items yet</p>
                    <button onClick={openCreate} className="mt-3 text-primary text-sm font-semibold hover:underline">
                      Add the first one →
                    </button>
                  </td>
                </tr>
              ) : (
                items.map(item => (
                  <tr key={item._id} className={`hover:bg-gray-50/60 transition-colors ${!item.isActive ? 'opacity-50' : ''}`}>
                    <td className="px-5 py-3.5 text-xl">{item.emoji}</td>
                    <td className="px-5 py-3.5 text-gray-800 max-w-md">
                      <span className="line-clamp-1">{item.title}</span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">{item.sortOrder}</td>
                    <td className="px-5 py-3.5"><StatusBadge active={item.isActive} /></td>
                    <td className="px-5 py-3.5">
                      {canManage ? (
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => openEdit(item)} title="Edit"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary/5 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => toggleActive(item)}
                            disabled={!!toggling[item._id]}
                            title={item.isActive ? 'Hide from ticker' : 'Show in ticker'}
                            className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                              item.isActive
                                ? 'text-gray-400 hover:text-orange-500 hover:bg-orange-50'
                                : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            {toggling[item._id] ? (
                              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                            ) : item.isActive ? (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                              </svg>
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            )}
                          </button>
                          <button onClick={() => setDeleteItem(item)} title="Delete"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      ) : <span className="text-[11px] text-gray-300 block text-right">—</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <FormModal
        open={modal}
        editId={editId}
        form={form}
        errors={errors}
        saving={saving}
        onClose={() => setModal(false)}
        onChange={handleChange}
        onSave={save}
      />

      <DeleteModal
        item={deleteItem}
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setDeleteItem(null)}
      />
    </div>
  );
}
