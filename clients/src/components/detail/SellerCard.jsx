import React, { useState } from 'react';
import StarRating from '../common/StarRating';

export default function SellerCard({ seller }) {
  const [showPhone, setShowPhone] = useState(false);
  if (!seller) return null;

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
      <h3 className="font-bold text-ink mb-4">Seller Information</h3>

      {/* Avatar + info */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-white text-2xl font-black flex-shrink-0">
          {seller.name?.[0] || '?'}
        </div>
        <div>
          <div className="font-semibold text-ink flex items-center gap-1.5">
            {seller.name}
            {seller.verified && (
              <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-semibold flex items-center gap-0.5">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Verified
              </span>
            )}
          </div>
          <StarRating rating={seller.rating || 0} size="sm" showCount count={seller.reviews || 0} />
        </div>
      </div>

      {/* Meta grid */}
      <div className="grid grid-cols-2 gap-2 mb-5 text-center">
        {[
          { label: 'Listings',     value: seller.totalListings ?? '—' },
          { label: 'Deals Done',   value: seller.soldCount     ?? '—' },
          { label: 'Member Since', value: seller.since         ?? '—' },
          { label: 'City',         value: seller.city          ?? '—' },
        ].map(m => (
          <div key={m.label} className="bg-surface-page rounded-xl p-2.5">
            <div className="font-bold text-primary text-sm">{m.value}</div>
            <div className="text-xs text-ink-muted">{m.label}</div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="space-y-2.5">
        <button
          onClick={() => setShowPhone(s => !s)}
          className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-light transition flex items-center justify-center gap-2 text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          {showPhone ? `+91 ${seller.phone}` : 'Show Phone Number'}
        </button>

        <button className="w-full bg-accent-yellow text-primary font-bold py-3 rounded-xl hover:brightness-95 transition flex items-center justify-center gap-2 text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          Chat with Seller
        </button>
      </div>
    </div>
  );
}
