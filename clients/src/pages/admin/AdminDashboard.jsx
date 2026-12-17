import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';

const STAT_CONFIG = [
  { key: 'totalListings',    label: 'Total Listings',    icon: '📋', bg: 'bg-blue-50',    text: 'text-blue-600',    border: 'border-blue-100'   },
  { key: 'activeListings',   label: 'Active',            icon: '✅', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
  { key: 'inactiveListings', label: 'Inactive',          icon: '⏸️', bg: 'bg-gray-50',    text: 'text-gray-500',    border: 'border-gray-100'   },
  { key: 'featuredListings', label: 'Featured',          icon: '⭐', bg: 'bg-yellow-50',  text: 'text-yellow-600',  border: 'border-yellow-100'  },
  { key: 'totalUsers',       label: 'Total Users',       icon: '👥', bg: 'bg-purple-50',  text: 'text-purple-600',  border: 'border-purple-100'  },
  { key: 'totalCategories',  label: 'Categories',        icon: '🏷️', bg: 'bg-teal-50',    text: 'text-teal-600',    border: 'border-teal-100'    },
];

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 bg-gray-100 rounded-xl" />
        <div className="w-16 h-4 bg-gray-100 rounded" />
      </div>
      <div className="w-14 h-7 bg-gray-100 rounded mb-1" />
      <div className="w-24 h-3 bg-gray-100 rounded" />
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {[...Array(6)].map((_, i) => (
        <td key={i} className="px-5 py-3.5">
          <div className="h-3.5 bg-gray-100 rounded w-3/4" />
        </td>
      ))}
    </tr>
  );
}

export default function AdminDashboard() {
  const [overview,        setOverview]        = useState(null);
  const [recentListings,  setRecentListings]  = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [error,           setError]           = useState('');

  useEffect(() => {
    adminApi.getOverview()
      .then(data => { setOverview(data.overview); setRecentListings(data.recentListings); })
      .catch(err  => setError(err.message))
      .finally(()  => setLoading(false));
  }, []);

  if (error) return (
    <div className="p-8 text-center">
      <div className="inline-flex items-center gap-2 text-red-500 bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-sm">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
        {error}
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">

      {/* Page title */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Welcome back — here's what's happening.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {loading
          ? [...Array(6)].map((_, i) => <SkeletonCard key={i} />)
          : STAT_CONFIG.map(cfg => (
            <div key={cfg.key} className={`bg-white rounded-2xl p-5 border ${cfg.border} hover:shadow-card transition-shadow`}>
              <div className={`w-10 h-10 ${cfg.bg} rounded-xl flex items-center justify-center text-xl mb-3`}>
                {cfg.icon}
              </div>
              <div className={`text-2xl font-black ${cfg.text} leading-none mb-1`}>
                {overview?.[cfg.key] ?? 0}
              </div>
              <div className="text-xs text-gray-500 font-medium">{cfg.label}</div>
            </div>
          ))
        }
      </div>

      {/* Recent listings */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 text-sm">Recent Listings</h2>
          <a href="/admin/listings" className="text-xs text-primary hover:underline font-medium">View all →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-50 bg-gray-50/60">
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Title</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Seller</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider">City</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? [...Array(5)].map((_, i) => <SkeletonRow key={i} />)
                : recentListings.length === 0
                  ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-gray-400 text-sm">No listings yet.</td>
                    </tr>
                  )
                  : recentListings.map(l => (
                    <tr key={l._id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-gray-900 max-w-[180px] truncate">{l.title}</td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600 capitalize">{l.category}</span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{l.seller?.name || '—'}</td>
                      <td className="px-5 py-3.5 text-gray-600">{l.city}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          l.active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${l.active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          {l.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">{new Date(l.postedDate || l.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
