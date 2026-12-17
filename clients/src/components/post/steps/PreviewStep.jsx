import React from 'react';
import { useApp } from '../../../context/AppContext';
import { CameraIcon, MapPinIcon, ScaleIcon, PackageIcon, TagIcon, TruckIcon } from '../../common/Icons';

export default function PreviewStep({ form }) {
  const { categories } = useApp();
  const cat = categories.find(c => c.slug === form.category);

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-1">Preview Your Ad</h2>
      <p className="text-ink-muted text-sm mb-5">This is exactly how buyers will see your listing</p>

      <div className="bg-white border-2 border-line rounded-2xl overflow-hidden">
        {/* Cover image */}
        {form.images.length > 0 ? (
          <img src={form.images[0]} alt="Cover" className="w-full h-52 object-cover" />
        ) : (
          <div className="w-full h-52 bg-surface-page flex flex-col items-center justify-center text-ink-subtle">
            <CameraIcon className="w-12 h-12 mb-2 opacity-30" />
            <span className="text-sm">No photo added</span>
          </div>
        )}

        {/* Content */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 text-lg line-clamp-2">{form.title || '(Ad Title)'}</h3>
              {cat && (
                <span className={`badge ${cat.color} mt-1`}>{cat.icon} {cat.label}</span>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-2xl font-black text-primary">₹{form.price || '–'}</div>
              <div className="text-xs text-ink-muted">per {form.unit}</div>
            </div>
          </div>

          <p className="text-gray-600 text-sm line-clamp-3 mb-4">{form.description || '(Description will appear here)'}</p>

          <div className="flex flex-wrap gap-3 text-xs text-ink-muted mb-4">
            {form.city && (
              <span className="flex items-center gap-1">
                <MapPinIcon className="w-3.5 h-3.5 flex-shrink-0" />
                {form.area ? `${form.area}, ` : ''}{form.city}
              </span>
            )}
            {form.weight && (
              <span className="flex items-center gap-1">
                <ScaleIcon className="w-3.5 h-3.5 flex-shrink-0" />
                {form.weight}
              </span>
            )}
            {form.minOrder && (
              <span className="flex items-center gap-1">
                <PackageIcon className="w-3.5 h-3.5 flex-shrink-0" />
                Min: {form.minOrder}
              </span>
            )}
            {form.condition && (
              <span className="flex items-center gap-1">
                <TagIcon className="w-3.5 h-3.5 flex-shrink-0" />
                {form.condition}
              </span>
            )}
            {form.pickup && (
              <span className="flex items-center gap-1">
                <TruckIcon className="w-3.5 h-3.5 flex-shrink-0" />
                {form.pickup}
              </span>
            )}
          </div>

          {form.images.length > 1 && (
            <div className="flex gap-2 mb-4">
              {form.images.slice(1).map((img, i) => (
                <img key={i} src={img} alt="" className="w-12 h-12 object-cover rounded-lg" />
              ))}
            </div>
          )}

          <div className="border-t border-line pt-3 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {form.name ? form.name[0].toUpperCase() : '?'}
            </div>
            <div>
              <div className="text-sm font-semibold text-ink">{form.name || 'Your Name'}</div>
              <div className="text-xs text-ink-subtle">Posted just now · {form.city || 'Location'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-700 flex items-start gap-2">
        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        <span><strong>Ready to publish!</strong> Your ad will be reviewed and go live within 15 minutes. You'll receive an SMS confirmation once approved.</span>
      </div>
    </div>
  );
}
