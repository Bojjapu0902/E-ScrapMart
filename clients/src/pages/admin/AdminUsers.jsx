import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../services/api';
import { useApp } from '../../context/AppContext';

const ROLES = ['buyer', 'seller', 'admin', 'staff'];

const PERMISSION_GROUPS = [
  {
    section: 'Listings', icon: '📋',
    perms: [
      { key: 'listings.edit',   label: 'Edit / Toggle Listings' },
      { key: 'listings.delete', label: 'Delete Listings'        },
    ],
  },
  {
    section: 'Users', icon: '👥',
    perms: [
      { key: 'users.view',   label: 'View Users List'   },
      { key: 'users.edit',   label: 'Edit User Details' },
      { key: 'users.delete', label: 'Delete Users'      },
    ],
  },
  {
    section: 'Categories', icon: '🏷️',
    perms: [
      { key: 'categories.manage', label: 'Create / Edit / Delete Categories' },
    ],
  },
  {
    section: 'Sell Requests', icon: '📦',
    perms: [
      { key: 'sell_requests.edit',   label: 'Update Sell Request Status' },
      { key: 'sell_requests.delete', label: 'Delete Sell Requests'       },
    ],
  },
  {
    section: 'Locations', icon: '📍',
    perms: [
      { key: 'locations.manage', label: 'Create / Edit / Delete Locations' },
    ],
  },
  {
    section: 'Service Areas', icon: '🗺️',
    perms: [
      { key: 'service_areas.manage', label: 'Create / Edit / Delete Service Areas' },
    ],
  },
  {
    section: 'News', icon: '📰',
    perms: [
      { key: 'news.manage', label: 'Create / Edit / Delete News' },
    ],
  },
];
const ROLE_STYLES = {
  admin:  'bg-purple-50 text-purple-700 border-purple-200',
  staff:  'bg-teal-50 text-teal-700 border-teal-200',
  seller: 'bg-blue-50 text-blue-700 border-blue-200',
  buyer:  'bg-gray-50 text-gray-600 border-gray-200',
};

function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', confirmClass = 'bg-red-500 hover:bg-red-600', onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-modal p-6 w-full max-w-sm">
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">{title}</h3>
        <p className="text-gray-500 text-sm text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className={`flex-1 py-2.5 ${confirmClass} text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60`}>
            {loading ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditUserModal({ user, onSave, onCancel, loading }) {
  const [form, setForm] = useState({
    name:  user?.name  || '',
    email: user?.email || '',
    phone: user?.phone || '',
    city:  user?.city  || '',
    role:  user?.role  || 'buyer',
  });

  if (!user) return null;

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-modal p-6 w-full max-w-md">
        <h3 className="text-base font-bold text-gray-900 mb-4">Edit User</h3>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
            <input value={form.name} onChange={e => set('name', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-800 outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
            <input value={form.email} onChange={e => set('email', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-800 outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Phone</label>
            <input value={form.phone} onChange={e => set('phone', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-800 outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">City</label>
            <input value={form.city} onChange={e => set('city', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-800 outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Role</label>
            <select value={form.role} onChange={e => set('role', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-800 outline-none focus:border-primary transition-colors bg-white">
              {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={() => onSave(form)} disabled={loading}
            className="flex-1 py-2.5 bg-primary hover:bg-primary-light text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
            {loading ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

function PermissionsModal({ user, onSave, onCancel, loading }) {
  const allKeys = PERMISSION_GROUPS.flatMap(g => g.perms.map(p => p.key));
  const [selected, setSelected] = React.useState(() => new Set(user?.permissions || []));

  if (!user) return null;

  const toggle = (key) => setSelected(prev => {
    const next = new Set(prev);
    next.has(key) ? next.delete(key) : next.add(key);
    return next;
  });

  const toggleSection = (perms) => {
    const keys = perms.map(p => p.key);
    const allOn = keys.every(k => selected.has(k));
    setSelected(prev => {
      const next = new Set(prev);
      allOn ? keys.forEach(k => next.delete(k)) : keys.forEach(k => next.add(k));
      return next;
    });
  };

  const allOn = allKeys.every(k => selected.has(k));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="font-bold text-gray-900 text-base">Staff Permissions</h2>
            <p className="text-gray-400 text-xs mt-0.5">{user.name}</p>
          </div>
          <button onClick={onCancel} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-3 flex-1">
          {/* Select all row */}
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              {selected.size} of {allKeys.length} permissions enabled
            </span>
            <button
              onClick={() => setSelected(allOn ? new Set() : new Set(allKeys))}
              className="text-xs text-primary font-semibold hover:underline"
            >
              {allOn ? 'Clear All' : 'Select All'}
            </button>
          </div>

          {PERMISSION_GROUPS.map(group => {
            const groupAllOn = group.perms.every(p => selected.has(p.key));
            return (
              <div key={group.section} className="bg-gray-50 rounded-xl p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">{group.icon}</span>
                    <span className="text-xs font-bold text-gray-700">{group.section}</span>
                  </div>
                  <button
                    onClick={() => toggleSection(group.perms)}
                    className="text-[10px] text-primary font-semibold hover:underline"
                  >
                    {groupAllOn ? 'Clear' : 'All'}
                  </button>
                </div>
                <div className="space-y-2">
                  {group.perms.map(perm => (
                    <label
                      key={perm.key}
                      onClick={() => toggle(perm.key)}
                      className="flex items-center gap-2.5 cursor-pointer group"
                    >
                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                        selected.has(perm.key)
                          ? 'bg-primary border-primary'
                          : 'border-gray-300 group-hover:border-primary/50'
                      }`}>
                        {selected.has(perm.key) && (
                          <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                      <span className="text-xs text-gray-700 group-hover:text-gray-900 transition-colors select-none">
                        {perm.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100 flex-shrink-0">
          <button onClick={onCancel}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={() => onSave(Array.from(selected))} disabled={loading}
            className="flex-1 py-2.5 bg-primary hover:bg-primary-light text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60">
            {loading ? 'Saving…' : 'Save Permissions'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SkeletonRows() {
  return [...Array(8)].map((_, i) => (
    <tr key={i} className="animate-pulse border-b border-gray-50">
      {[...Array(8)].map((_, j) => (
        <td key={j} className="px-4 py-3.5"><div className="h-3 bg-gray-100 rounded w-3/4" /></td>
      ))}
    </tr>
  ));
}

export default function AdminUsers() {
  const { dispatch, currentUser } = useApp();
  const isAdmin        = currentUser?.role === 'admin';
  const canEditUsers   = isAdmin || !!currentUser?.permissions?.includes('users.edit');
  const canDeleteUsers = isAdmin || !!currentUser?.permissions?.includes('users.delete');
  const [users,       setUsers]       = useState([]);
  const [total,       setTotal]       = useState(0);
  const [pages,       setPages]       = useState(1);
  const [page,        setPage]        = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [search,      setSearch]      = useState('');
  const [roleFilter,  setRoleFilter]  = useState('');
  const [confirm,     setConfirm]     = useState(null); // { type: 'delete'|'role'|'suspend', user, extra }
  const [editUser,    setEditUser]    = useState(null);
  const [permUser,    setPermUser]    = useState(null);
  const [actionLoad,  setActionLoad]  = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 20 };
    if (search)     params.search = search;
    if (roleFilter) params.role   = roleFilter;
    adminApi.getUsers(params)
      .then(d => { setUsers(d.users); setTotal(d.total); setPages(d.pages); })
      .catch(e => dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } }))
      .finally(() => setLoading(false));
  }, [page, search, roleFilter, dispatch]);

  useEffect(() => { load(); }, [load]);

  const applySearch = () => { setPage(1); setSearch(searchInput); };

  const handleSavePermissions = async (permissions) => {
    await applyUpdate(permUser._id, { permissions }, 'Permissions updated.');
    setPermUser(null);
  };

  const applyUpdate = async (id, body, successMsg) => {
    setActionLoad(true);
    try {
      const res = await adminApi.updateUser(id, body);
      setUsers(prev => prev.map(u => u._id === id ? res.user : u));
      setConfirm(null);
      setEditUser(null);
      if (successMsg) dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: successMsg } });
    } catch (e) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } });
    } finally { setActionLoad(false); }
  };

  const handleDeleteConfirm = async () => {
    if (!confirm || confirm.type !== 'delete') return;
    setActionLoad(true);
    try {
      await adminApi.deleteUser(confirm.user._id);
      setUsers(prev => prev.filter(u => u._id !== confirm.user._id));
      setTotal(t => t - 1);
      setConfirm(null);
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: 'User deleted.' } });
    } catch (e) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'error', message: e.message } });
    } finally { setActionLoad(false); }
  };

  const handleConfirm = () => {
    if (!confirm) return;
    if (confirm.type === 'delete')  return handleDeleteConfirm();
    if (confirm.type === 'role')    return applyUpdate(confirm.user._id, { role: confirm.extra }, `Role changed to ${confirm.extra}`);
    if (confirm.type === 'suspend') return applyUpdate(confirm.user._id, { isActive: !confirm.user.isActive }, confirm.user.isActive ? 'User suspended' : 'User restored');
  };

  const confirmDetails = () => {
    if (!confirm) return {};
    if (confirm.type === 'delete') return {
      title: 'Delete User',
      message: `Permanently delete ${confirm.user.name}? This cannot be undone.`,
      confirmLabel: 'Delete',
      confirmClass: 'bg-red-500 hover:bg-red-600',
    };
    if (confirm.type === 'role') return {
      title: 'Change Role',
      message: `Change ${confirm.user.name}'s role to "${confirm.extra}"?`,
      confirmLabel: 'Change Role',
      confirmClass: 'bg-primary hover:bg-primary-light',
    };
    if (confirm.type === 'suspend') return {
      title: confirm.user.isActive ? 'Suspend User' : 'Restore User',
      message: confirm.user.isActive
        ? `Suspend ${confirm.user.name}? They will lose access to the platform.`
        : `Restore ${confirm.user.name}? They will regain access.`,
      confirmLabel: confirm.user.isActive ? 'Suspend' : 'Restore',
      confirmClass: confirm.user.isActive ? 'bg-orange-500 hover:bg-orange-600' : 'bg-emerald-500 hover:bg-emerald-600',
    };
    return {};
  };

  return (
    <div className="p-6 space-y-5">

      <div>
        <h1 className="text-xl font-bold text-gray-900">Users</h1>
        <p className="text-gray-500 text-sm mt-0.5">{loading ? '…' : `${total} registered users`}</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1 min-w-[180px] max-w-xs">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input value={searchInput} onChange={e => setSearchInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && applySearch()}
              placeholder="Search name, email, phone…"
              className="bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400 flex-1 min-w-0" />
            {searchInput && (
              <button onClick={() => { setSearchInput(''); setSearch(''); setPage(1); }}>
                <svg className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
          </div>

          <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
            className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none">
            <option value="">All Roles</option>
            {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>

          <button onClick={applySearch} className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-primary-light transition-colors">Search</button>

          {(search || roleFilter) && (
            <button onClick={() => { setSearchInput(''); setSearch(''); setRoleFilter(''); setPage(1); }}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              Clear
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
                {['User','Contact','City','Role','Status','Listings','Joined','Actions'].map(h => (
                  <th key={h} className={`px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider ${h === 'Actions' ? 'text-center' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? <SkeletonRows /> : users.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-16 text-center">
                  <div className="text-4xl mb-3">👥</div>
                  <p className="text-gray-500 font-medium text-sm">No users found</p>
                </td></tr>
              ) : users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50/60 transition-colors">
                  {/* User */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                        {u.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 text-[13px] max-w-[120px] truncate">{u.name}</div>
                        {u.verified && <span className="text-[10px] text-teal-600 font-medium">✓ Verified</span>}
                      </div>
                    </div>
                  </td>
                  {/* Contact */}
                  <td className="px-4 py-3.5 text-gray-500 text-[12px]">
                    <div className="max-w-[150px]">
                      {u.email && <div className="truncate">{u.email}</div>}
                      {u.phone && <div className="text-gray-400">{u.phone}</div>}
                    </div>
                  </td>
                  {/* City */}
                  <td className="px-4 py-3.5 text-gray-500 text-[13px]">{u.city || '—'}</td>
                  {/* Role */}
                  <td className="px-4 py-3.5">
                    {isAdmin ? (
                      <select
                        value={u.role}
                        onChange={e => setConfirm({ type: 'role', user: u, extra: e.target.value })}
                        className={`text-[11px] font-semibold border rounded-full px-2 py-0.5 outline-none cursor-pointer ${ROLE_STYLES[u.role] || 'bg-gray-50 text-gray-600 border-gray-200'}`}
                      >
                        {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                      </select>
                    ) : (
                      <span className={`text-[11px] font-semibold border rounded-full px-2 py-0.5 ${ROLE_STYLES[u.role] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                        {u.role?.charAt(0).toUpperCase() + u.role?.slice(1)}
                      </span>
                    )}
                  </td>
                  {/* Status */}
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      u.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.isActive !== false ? 'bg-emerald-500' : 'bg-red-400'}`} />
                      {u.isActive !== false ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  {/* Listings */}
                  <td className="px-4 py-3.5 text-gray-600 text-[13px]">{u.totalListings ?? 0}</td>
                  {/* Joined */}
                  <td className="px-4 py-3.5 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  {/* Actions */}
                  <td className="px-4 py-3.5">
                    {(canEditUsers || canDeleteUsers) ? (
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        {canEditUsers && (
                          <button
                            onClick={() => setConfirm({ type: 'suspend', user: u })}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                              u.isActive !== false
                                ? 'bg-orange-50 text-orange-600 hover:bg-orange-100 border border-orange-200'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            }`}
                          >
                            {u.isActive !== false ? 'Suspend' : 'Restore'}
                          </button>
                        )}
                        {canEditUsers && (
                          <button
                            onClick={() => setEditUser(u)}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition-colors"
                          >
                            Edit
                          </button>
                        )}
                        {isAdmin && u.role === 'staff' && (
                          <button
                            onClick={() => setPermUser(u)}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-teal-50 text-teal-600 hover:bg-teal-100 border border-teal-200 transition-colors"
                          >
                            Perms
                          </button>
                        )}
                        {canDeleteUsers && (
                          <button
                            onClick={() => setConfirm({ type: 'delete', user: u })}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-colors"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-gray-300 block text-center">—</span>
                    )}
                  </td>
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

      <ConfirmModal
        open={!!confirm}
        {...confirmDetails()}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
        loading={actionLoad}
      />

      <EditUserModal
        user={editUser}
        onSave={form => applyUpdate(editUser._id, form, 'User updated.')}
        onCancel={() => setEditUser(null)}
        loading={actionLoad}
      />

      <PermissionsModal
        user={permUser}
        onSave={handleSavePermissions}
        onCancel={() => setPermUser(null)}
        loading={actionLoad}
      />
    </div>
  );
}
