import React from 'react';
import { useApp } from '../../../context/AppContext';

export default function DetailsStep({ form, onChange }) {
  const { categories } = useApp();
  const cat = categories.find(c => c.slug === form.category);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-0.5">Listing Details</h2>
        <p className="text-ink-muted text-sm">Accurate details help our team give you the best price</p>
        {cat && (
          <div className={`${cat.color} inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold mt-2`}>
            {cat.icon} {cat.label}
          </div>
        )}
      </div>

      {/* Title */}
      <div>
        <label className="form-label">Ad Title *</label>
        <input
          type="text"
          className="form-input"
          placeholder="e.g. Samsung Double Door Refrigerator – 2018 Model"
          maxLength={80}
          value={form.title}
          onChange={e => onChange('title', e.target.value)}
        />
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-ink-subtle">Be specific – mention brand, model year, and condition</p>
          <span className={`text-xs ${form.title.length > 60 ? 'text-orange-500' : 'text-ink-subtle'}`}>{form.title.length}/80</span>
        </div>
      </div>

      {/* Subcategory */}
      {cat?.subcategories?.length > 0 && (
        <div>
          <label className="form-label">Sub-category</label>
          <select className="form-select" value={form.subcategory} onChange={e => onChange('subcategory', e.target.value)}>
            <option value="">Select type</option>
            {cat.subcategories.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}

      {/* Description */}
      <div>
        <label className="form-label">Description *</label>
        <textarea
          rows={4}
          className="form-input resize-none"
          placeholder="Describe the appliance — brand, age, working condition, any defects. More detail helps us give a better price."
          value={form.description}
          onChange={e => onChange('description', e.target.value)}
        />
      </div>

      {/* Condition */}
      <div>
        <label className="form-label">Condition</label>
        <div className="flex flex-wrap gap-2">
          {['Working', 'Minor Issue', 'Major Issue', 'Not Working', 'For Parts'].map(c => (
            <button
              key={c}
              type="button"
              onClick={() => onChange('condition', c)}
              className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition ${form.condition === c ? 'border-primary bg-primary/5 text-primary' : 'border-line text-gray-600 hover:border-primary/40'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
