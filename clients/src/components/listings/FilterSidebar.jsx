import React from 'react';
import { useApp } from '../../context/AppContext';
import { CloseIcon, CheckIcon } from '../common/Icons';

export default function FilterSidebar({ filters, setFilters, onReset, isMobile = false, onClose }) {
  const { categories, cities: citiesData } = useApp();
  const cityList = citiesData?.cities || [];
  const { category, city, minPrice, maxPrice, condition, verified } = filters;

  const update = (key, val) => setFilters(f => ({ ...f, [key]: val }));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-6">
      {isMobile && (
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-ink text-lg">Filters</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-surface-hover flex items-center justify-center text-ink-muted"><CloseIcon className="w-4 h-4" /></button>
        </div>
      )}

      {!isMobile && (
        <h3 className="font-bold text-ink flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" /></svg>
          Filters
        </h3>
      )}

      {/* Category */}
      <div>
        <p className="form-label">Category</p>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="cat" className="accent-primary" checked={category === 'all'} onChange={() => update('category', 'all')} />
            <span className="text-sm text-gray-600">All Categories</span>
          </label>
          {categories.map(c => (
            <label key={c.slug} className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-2">
                <input type="radio" name="cat" className="accent-primary" checked={category === c.slug} onChange={() => update('category', c.slug)} />
                <span className="text-sm text-gray-600 group-hover:text-primary">{c.icon} {c.label}</span>
              </div>
              <span className="text-xs text-ink-subtle">{c.count?.toLocaleString()}</span>
            </label>
          ))}
        </div>
      </div>

      {/* City */}
      <div>
        <p className="form-label">City</p>
        <select className="form-select" value={city} onChange={e => update('city', e.target.value)}>
          <option value="all">All Cities</option>
          {cityList.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Price range */}
      <div>
        <p className="form-label">Price Range (₹ per unit)</p>
        <div className="flex gap-2">
          <input type="number" placeholder="Min" className="form-input w-1/2 px-3 py-2" value={minPrice} onChange={e => update('minPrice', e.target.value)} />
          <input type="number" placeholder="Max" className="form-input w-1/2 px-3 py-2" value={maxPrice} onChange={e => update('maxPrice', e.target.value)} />
        </div>
      </div>

      {/* Condition */}
      <div>
        <p className="form-label">Condition</p>
        <div className="flex flex-wrap gap-2">
          {['All', 'Used', 'Scrap', 'Broken', 'Like New'].map(c => (
            <button
              key={c}
              onClick={() => update('condition', c === 'All' ? '' : c)}
              className={`text-xs px-3 py-1.5 rounded-full border transition ${(condition === c || (c === 'All' && !condition)) ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-line hover:border-primary'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Verified only */}
      <div>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input type="checkbox" className="w-4 h-4 accent-primary rounded" checked={verified} onChange={e => update('verified', e.target.checked)} />
          <span className="text-sm text-gray-700 font-medium flex items-center gap-1">Verified Sellers Only <CheckIcon className="w-3.5 h-3.5 text-green-500" /></span>
        </label>
      </div>

      <button
        onClick={onReset}
        className="w-full text-sm text-primary border border-primary rounded-xl py-2.5 hover:bg-primary hover:text-white transition font-medium"
      >
        Reset All Filters
      </button>
    </div>
  );
}
