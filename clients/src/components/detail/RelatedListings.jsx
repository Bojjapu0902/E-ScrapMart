import React, { useEffect, useState } from 'react';
import { listingsApi } from '../../services/api';
import ListingCard from '../common/ListingCard';

export default function RelatedListings({ currentId, category }) {
  const [related, setRelated] = useState([]);

  useEffect(() => {
    if (!category) return;
    listingsApi.getAll({ category, limit: 5 })
      .then(res => {
        const filtered = (res.listings || []).filter(l => l._id !== currentId).slice(0, 4);
        setRelated(filtered);
      })
      .catch(() => setRelated([]));
  }, [category, currentId]);

  if (!related.length) return null;

  return (
    <div className="mt-10">
      <h2 className="section-title mb-5">Similar Listings</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {related.map(l => <ListingCard key={l._id} listing={l} />)}
      </div>
    </div>
  );
}
