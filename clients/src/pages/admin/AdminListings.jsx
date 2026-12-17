import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../services/api';
import { useApp } from '../../context/AppContext';

const CATEGORIES = ['metal','plastic','paper','ewaste','glass','wood','rubber','textiles'];
const CAT_COLORS = {
  metal:'bg-gray-100 text-gray-700', plastic:'bg-blue-50 text-blue-700',
  paper:'bg-yellow-50 text-yellow-700', ewaste:'bg-purple-50 text-purple-700',
  glass:'bg-cyan-50 text-cyan-700', wood:'bg-amber-50 text-amber-700',
  rubber:'bg-red-50 text-red-700', textiles:'bg-pink-50 text-pink-700',
};

function ConfirmModal({ open, title, message, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-modal p-6 w-full max-w-sm animate-fadeIn">
        <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">{title}</h3>
        <p className="text-gray-500 text-sm text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Toggle({ value, onChange, loading }) {
  return (
    <button
      onClick={onChange}
      disabled={loading}
      className={`relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0 disabled:opacity-50 ${value ? 'bg-emerald-500' : 'bg-gray-200'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${value ? 'translate-x-4' : ''}`} />
    </button>
  );
}

function SkeletonRows() {
  return [...Array(8)].map((_, i) => (
    <tr key={i} className="animate-pulse border-b border-gray-50">
      {[...Array(9)].map((_, j) => (
        <td key={j} className="px-4 py-3.5"><div className="h-3 bg-gray-100 rounded w-3/4" /></td>
      ))}
    </tr>
  ));
}

export default function AdminListings() {
  const { dispatch, currentUser } = useApp();
  const isAdmin   = currentUser?.role === 'admin';
  const canEdit   = isAdmin || !!currentUser?.permissions?.includes('listings.edit');
  const canDelete = isAdmin || !!currentUser?.permissions?.includes('listings.delete');
  const [listings,    setListings]    = useState([]);
  const [total,       setTotal]       = useState(0);
  const [pages,       setPages]       = useState(1);
  const [page,        setPage]        = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [toggling,    setToggling]    = useState({});
  const [searchInput, setSearchInput] = useState('');
  const [search,      setSearch]      = useState('');
  const [category,    setCategory]    = useState('');
  const [status,      setStatus]      = useState('');
  const [selected,    setSelected]    = useState([]);
  const [deleting,    setDeleting]    = useState(null);
  const [bulkDel,     setBulkDel]     = useState(false);
  const [actionLoad,  setActionLoad]  = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setSelected([]);
    const params = { page, limit: 20 };
    if (search)   params.search   = search;
    if (category) params.category = category;
    if (status === 'active')   params.active = true;
    if (status === 'inactive') params.active = false;
    adminApi.getListings(params)
      .then(d => { setListings(d.listings); setTotal(d.total); setPages(d.pages); })
      .catch(e => dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } }))
      .finally(() => setLoading(false));
  }, [page, search, category, status, dispatch]);

  useEffect(() => { load(); }, [load]);

  const applySearch = () => { setPage(1); setSearch(searchInput); };

  const toggle = async (id, field, val) => {
    const key = `${id}_${field}`;
    setToggling(t => ({ ...t, [key]: true }));
    try {
      const res = await adminApi.updateListing(id, { [field]: !val });
      setListings(prev => prev.map(l => l._id === id ? { ...l, ...res.listing } : l));
      const msg = field === 'active'
        ? (!val ? 'Listing activated' : 'Listing deactivated')
        : (!val ? 'Marked as featured' : 'Removed from featured');
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: msg } });
    } catch (e) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } });
    } finally {
      setToggling(t => { const n = { ...t }; delete n[key]; return n; });
    }
  };

  const doDelete = async () => {
    setActionLoad(true);
    try {
      await adminApi.deleteListing(deleting);
      setDeleting(null);
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: 'Listing deleted.' } });
      load();
    } catch (e) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } });
    } finally { setActionLoad(false); }
  };

  const doBulkDelete = async () => {
    const count = selected.length;
    setActionLoad(true);
    try {
      await Promise.all(selected.map(id => adminApi.deleteListing(id)));
      setBulkDel(false);
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: `${count} listing${count !== 1 ? 's' : ''} deleted.` } });
      setSelected([]);
      load();
    } catch (e) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } });
    } finally { setActionLoad(false); }
  };

  const allSel   = listings.length > 0 && listings.every(l => selected.includes(l._id));
  const toggleAll = () => setSelected(allSel ? [] : listings.map(l => l._id));
  const toggleOne = id => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  return (
    <div className="p-6 space-y-5">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Listings</h1>
          <p className="text-gray-500 text-sm mt-0.5">{loading ? '…' : `${total} total listings`}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1 min-w-[180px] max-w-xs">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applySearch()}
              placeholder="Search listings…"
              className="bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400 flex-1 min-w-0"
            />
            {searchInput && (
              <button onClick={() => { setSearchInput(''); setSearch(''); setPage(1); }}>
                <svg className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
          </div>

          <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
            className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none">
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>

          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
            className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button onClick={applySearch} className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-primary-light transition-colors">
            Search
          </button>

          {(search || category || status) && (
            <button onClick={() => { setSearchInput(''); setSearch(''); setCategory(''); setStatus(''); setPage(1); }}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              Clear
            </button>
          )}

          {canDelete && selected.length > 0 && (
            <button onClick={() => setBulkDel(true)}
              className="ml-auto flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold px-4 py-2 rounded-xl border border-red-200 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              Delete {selected.length}
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                {canDelete && (
                  <th className="w-10 px-4 py-3">
                    <input type="checkbox" checked={allSel} onChange={toggleAll} className="rounded border-gray-300" />
                  </th>
                )}
                {['Title','Category','Price','Seller','City','Active','Featured'].map(h => (
                  <th key={h} className={`px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider ${['Active','Featured'].includes(h) ? 'text-center' : 'text-left'}`}>{h}</th>
                ))}
                {canDelete && <th className="px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-center">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? <SkeletonRows /> : listings.length === 0 ? (
                <tr><td colSpan={9} className="px-6 py-16 text-center">
                  <div className="text-4xl mb-3">📋</div>
                  <p className="text-gray-500 font-medium text-sm">No listings found</p>
                  <p className="text-gray-400 text-xs mt-1">Try adjusting your filters</p>
                </td></tr>
              ) : listings.map(l => (
                <tr key={l._id} className={`hover:bg-gray-50/60 transition-colors ${selected.includes(l._id) ? 'bg-primary/[0.03]' : ''}`}>
                  {canDelete && (
                    <td className="px-4 py-3.5 text-center">
                      <input type="checkbox" checked={selected.includes(l._id)} onChange={() => toggleOne(l._id)} className="rounded border-gray-300" />
                    </td>
                  )}
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-gray-900 max-w-[160px] truncate text-[13px]">{l.title}</div>
                    {l.verified && <span className="text-[10px] text-teal-600 font-medium">✓ Verified</span>}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${CAT_COLORS[l.category] || 'bg-gray-100 text-gray-600'}`}>{l.category}</span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-gray-800 text-[13px]">
                    ₹{l.price?.toLocaleString('en-IN')}<span className="text-gray-400 font-normal text-xs">/{l.unit}</span>
                  </td>
                  <td className="px-4 py-3.5 text-gray-600 text-[13px] max-w-[100px] truncate">{l.seller?.name || '—'}</td>
                  <td className="px-4 py-3.5 text-gray-500 text-[13px]">{l.city}</td>
                  <td className="px-4 py-3.5 text-center">
                    <Toggle value={l.active}   onChange={() => canEdit && toggle(l._id, 'active',   l.active)}   loading={!!toggling[`${l._id}_active`]}   />
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <Toggle value={l.featured} onChange={() => canEdit && toggle(l._id, 'featured', l.featured)} loading={!!toggling[`${l._id}_featured`]} />
                  </td>
                  {canDelete && (
                    <td className="px-4 py-3.5 text-center">
                      <button onClick={() => setDeleting(l._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="Delete">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && pages > 1 && (
          <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">Page {page} of {pages} · {total} results</p>
            <div className="flex items-center gap-1.5">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">← Prev</button>
              {[...Array(Math.min(5, pages))].map((_, i) => {
                const pg = Math.max(1, Math.min(page - 2, pages - 4)) + i;
                return (
                  <button key={pg} onClick={() => setPage(pg)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${pg === page ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}>{pg}</button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">Next →</button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal open={!!deleting && !bulkDel} title="Delete Listing"
        message="This listing will be permanently removed. This cannot be undone."
        onConfirm={doDelete} onCancel={() => setDeleting(null)} loading={actionLoad} />

      <ConfirmModal open={bulkDel} title={`Delete ${selected.length} Listings`}
        message={`Permanently delete ${selected.length} selected listings? This cannot be undone.`}
        onConfirm={doBulkDelete} onCancel={() => setBulkDel(false)} loading={actionLoad} />
    </div>
  );
}
