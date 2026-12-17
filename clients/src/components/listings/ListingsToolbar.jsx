import React from 'react';
import { useApp } from '../../context/AppContext';

export default function ListingsToolbar({ count, total, sort, setSort, view, setView, onFilterToggle, activeCategory, setActiveCategory }) {
  const { categories } = useApp();

  return (
    <div className="space-y-3 mb-4">
      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto scroll-hide pb-1">
        <button
          onClick={() => setActiveCategory('all')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${activeCategory === 'all' ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-line hover:border-primary hover:text-primary'}`}
        >
          All
        </button>
        {categories.map(c => (
          <button
            key={c.slug}
            onClick={() => setActiveCategory(c.slug)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition whitespace-nowrap ${activeCategory === c.slug ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-line hover:border-primary hover:text-primary'}`}
          >
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      {/* Sort + View toggle */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={onFilterToggle}
            className="lg:hidden flex items-center gap-1.5 text-sm border border-line px-3 py-1.5 rounded-lg hover:bg-surface-hover transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" /></svg>
            Filters
          </button>
          <p className="text-sm text-ink-muted">
            Showing <span className="font-semibold text-primary">{count}</span> of <span className="font-semibold">{total}</span> listings
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            className="border border-line rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-primary"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="recent">Most Recent</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
          </select>

          <div className="flex border border-line rounded-lg overflow-hidden">
            <button
              onClick={() => setView('grid')}
              title="Grid view"
              className={`p-2 transition ${view === 'grid' ? 'bg-primary text-white' : 'text-ink-subtle hover:bg-surface-hover'}`}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setView('list')}
              title="List view"
              className={`p-2 transition ${view === 'list' ? 'bg-primary text-white' : 'text-ink-subtle hover:bg-surface-hover'}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
