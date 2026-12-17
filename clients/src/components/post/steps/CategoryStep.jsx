import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';

/* ─────────────────────── SVG icon helper ─────────────────────── */
const Svg = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    className="w-7 h-7">
    {children}
  </svg>
);

/* ─────────────────────── Icons ─────────────────────────────── */
const ICONS = {
  computer: (
    <Svg>
      <rect x="2" y="3" width="20" height="13" rx="2" />
      <path d="M8 21h8M12 16v5" />
    </Svg>
  ),
  laptop: (
    <Svg>
      <path d="M20 16V6a2 2 0 00-2-2H6a2 2 0 00-2 2v10" />
      <path d="M1 16h22l-1 2H2l-1-2z" />
      <path d="M9 12h6" />
    </Svg>
  ),
  printer: (
    <Svg>
      <path d="M6 9V2h12v7" />
      <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </Svg>
  ),
  scanner: (
    <Svg>
      <rect x="2" y="8" width="20" height="10" rx="2" />
      <path d="M6 8V6a4 4 0 014-4h4a4 4 0 014 4v2" />
      <path d="M2 13h20" />
    </Svg>
  ),
  server: (
    <Svg>
      <rect x="2" y="2" width="20" height="8" rx="2" />
      <rect x="2" y="14" width="20" height="8" rx="2" />
      <path d="M6 6h.01M6 18h.01M10 6h4" />
    </Svg>
  ),
  'mobile-phone': (
    <Svg>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M9 7h6M12 17h.01" />
    </Svg>
  ),
  router: (
    <Svg>
      <path d="M1.42 9a16 16 0 0121.16 0M5 12.55a11 11 0 0114.08 0M8.53 16.11a6 6 0 016.95 0" />
      <path d="M12 20v.5" strokeWidth="2" />
    </Svg>
  ),
  modem: (
    <Svg>
      <rect x="2" y="12" width="20" height="8" rx="2" />
      <path d="M7 12V9M12 12V8M17 12V9" />
      <path d="M5 9a7 7 0 0114 0" />
      <path d="M6 16h.01M10 16h.01M14 16h.01" />
    </Svg>
  ),
  tv: (
    <Svg>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M8 3l4 4 4-4M9 14h6M9 17h4" />
    </Svg>
  ),
  'audio-system': (
    <Svg>
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <circle cx="12" cy="14" r="4" />
      <circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" />
      <path d="M12 6v.01" strokeWidth="2.5" />
    </Svg>
  ),
  camera: (
    <Svg>
      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
      <circle cx="12" cy="13" r="4" />
    </Svg>
  ),
  'dvd-player': (
    <Svg>
      <rect x="1" y="7" width="22" height="10" rx="2" />
      <circle cx="14" cy="12" r="3" />
      <path d="M5 10v4" />
    </Svg>
  ),
  'gaming-console': (
    <Svg>
      <path d="M6 12h4m-2-2v4M18 11h.01M16 13h.01" />
      <path d="M2 10.5A7.5 7.5 0 019.5 3h5A7.5 7.5 0 0122 10.5l.5 3A4 4 0 0119 18h-1l-2-3H8L6 18H5a4 4 0 01-3.5-4.5l.5-3z" />
    </Svg>
  ),
  refrigerator: (
    <Svg>
      <path d="M5 4a2 2 0 012-2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4z" />
      <path d="M5 10h14M9 6v4M9 15v4" />
    </Svg>
  ),
  'washing-machine': (
    <Svg>
      <rect x="2" y="2" width="20" height="20" rx="2" />
      <circle cx="12" cy="13" r="5" />
      <path d="M12 8a5 5 0 014 8M5 6h4" />
    </Svg>
  ),
  'air-conditioner': (
    <Svg>
      <rect x="1" y="4" width="22" height="10" rx="2" />
      <path d="M7 14v5M12 14v5M17 14v5M5 9h14M5 12h8" />
    </Svg>
  ),
  dishwasher: (
    <Svg>
      <rect x="2" y="2" width="20" height="20" rx="2" />
      <circle cx="12" cy="13" r="5" />
      <path d="M6 6h4M12 8a5 5 0 010 10" />
    </Svg>
  ),
  mixer: (
    <Svg>
      <path d="M8 3l8 4-8 4V3z" />
      <path d="M6 11h12M10 14h4l-1 5H11l-1-5z" />
      <path d="M11 19l-1 3h4l-1-3" />
    </Svg>
  ),
  toaster: (
    <Svg>
      <path d="M4 11h16v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7z" />
      <path d="M8 5v6M12 3v8M16 5v6" />
      <path d="M4 11a8 8 0 0116 0" />
    </Svg>
  ),
  'electric-iron': (
    <Svg>
      <path d="M2 16h16l4-9H6L2 16z" />
      <path d="M2 20h20M7 12h8" />
    </Svg>
  ),
  'vacuum-cleaner': (
    <Svg>
      <circle cx="17" cy="18" r="3" />
      <path d="M3 13h10a4 4 0 014 4v1H3v-5z" />
      <path d="M10 13V8a3 3 0 016 0v5" />
    </Svg>
  ),
  'hair-dryer': (
    <Svg>
      <path d="M5 3h10l-4 9H5V3z" />
      <path d="M5 12l3 9M18 5a4 4 0 010 8M15 5l4 1M15 11l4-1" />
    </Svg>
  ),
};

/* ─────────────────────── Group config ──────────────────────── */
const GROUP_ORDER = [
  'Computers & IT',
  'Mobile & Networking',
  'Entertainment',
  'Large Appliances',
  'Small Appliances',
];

const GROUP_DOTS = {
  'Computers & IT':      'bg-blue-500',
  'Mobile & Networking': 'bg-violet-500',
  'Entertainment':       'bg-amber-500',
  'Large Appliances':    'bg-teal-500',
  'Small Appliances':    'bg-rose-500',
};

/* ─────────────────────── Component ─────────────────────────── */
export default function CategoryStep({ form, onChange }) {
  const { categories } = useApp();

  const groups = GROUP_ORDER.filter(g => categories.some(c => c.group === g));

  const [activeGroup, setActiveGroup] = useState('');

  useEffect(() => {
    if (!categories.length) return;
    if (form.category) {
      const cat = categories.find(c => c.slug === form.category);
      if (cat?.group) { setActiveGroup(cat.group); return; }
    }
    if (!activeGroup && groups.length) setActiveGroup(groups[0]);
  }, [categories.length]); // eslint-disable-line

  const effectiveGroup = activeGroup || groups[0] || '';
  const groupItems = categories.filter(c => c.group === effectiveGroup);
  const selectedCat = categories.find(c => c.slug === form.category) ?? null;

  const handleGroupChange = (group) => {
    setActiveGroup(group);
    const inGroup = categories.some(c => c.group === group && c.slug === form.category);
    if (!inGroup) {
      onChange('category',    '');
      onChange('subcategory', '');
    }
  };

  const handleItemSelect = (slug) => {
    onChange('category',    slug);
    onChange('subcategory', '');
  };

  if (!categories.length) {
    return (
      <div className="flex items-center justify-center py-12 text-gray-400 text-sm">
        Loading categories…
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-0.5">Select Appliance</h2>
      <p className="text-ink-muted text-sm mb-5">Choose the type of device you want to sell</p>

      {/* ── Group tabs ── */}
      <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {groups.map(g => (
          <button
            key={g}
            type="button"
            onClick={() => handleGroupChange(g)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
              effectiveGroup === g
                ? 'bg-primary text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${GROUP_DOTS[g] || 'bg-gray-400'}`} />
            {g}
          </button>
        ))}
      </div>

      {/* ── Item cards ── */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {groupItems.map(item => {
          const isSelected = form.category === item.slug;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => handleItemSelect(item.slug)}
              className={`group flex flex-col items-center gap-2.5 p-3 sm:p-4 rounded-2xl border-2 transition-all duration-200 ${
                isSelected
                  ? 'border-primary bg-primary/5 shadow-md scale-[1.04]'
                  : 'border-gray-100 bg-gray-50 hover:border-primary/30 hover:bg-white hover:-translate-y-0.5 hover:shadow-sm'
              }`}
            >
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${
                isSelected
                  ? 'bg-primary/10 text-primary'
                  : 'bg-white text-gray-400 group-hover:text-gray-600'
              } shadow-sm`}>
                {ICONS[item.slug] || (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
                    strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
                    <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 9h6M9 13h4" />
                  </svg>
                )}
              </div>

              {/* Label */}
              <span className={`text-[11px] sm:text-xs font-semibold leading-tight text-center transition-colors duration-200 ${
                isSelected ? 'text-primary' : 'text-gray-600 group-hover:text-gray-800'
              }`}>
                {item.label}
              </span>

              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>

      {/* ── Model dropdown — appears after item is chosen ── */}
      {selectedCat && selectedCat.subcategories?.length > 0 && (
        <div className="mt-5 p-4 bg-gray-50 border border-gray-100 rounded-2xl animate-fadeIn">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-5 h-5 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
            <label className="text-sm font-semibold text-gray-800">
              Select {selectedCat.label} type
              <span className="text-red-400 ml-0.5">*</span>
            </label>
          </div>

          <div className="relative">
            <select
              className="form-select pr-10 appearance-none cursor-pointer"
              value={form.subcategory}
              onChange={e => onChange('subcategory', e.target.value)}
            >
              <option value="">— Choose a type —</option>
              {selectedCat.subcategories.map(m => (
                <option key={m} value={m}>{m}</option>
              ))} 
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          {form.subcategory && (
            <p className="mt-2 text-xs text-green-600 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {form.subcategory} selected
            </p>
          )}
        </div>
      )}

      {!form.category && (
        <p className="text-xs text-red-400 mt-4 text-center">Please select an appliance to continue</p>
      )}
    </div>
  );
}
