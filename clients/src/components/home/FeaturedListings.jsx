import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listingsApi } from '../../services/api';
import ListingCard from '../common/ListingCard';
import { StarIcon, ChevronRight } from '../common/Icons';
import { motion } from 'framer-motion';
import { fadeUp, staggerContainer, viewportOnce } from '../../utils/animations';

const cardVariant = {
  hidden:  { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function FeaturedListings({
  title      = 'Featured Listings',
  subtitle   = 'Top deals from verified sellers',
  params     = { featured: 'true', limit: 6 },
  showViewAll = true,
}) {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    listingsApi.getAll(params)
      .then(res => setListings(res.listings || []))
      .catch(() => setListings([]));
  }, []); // eslint-disable-line

  if (!listings.length) return null;

  return (
    <section>
      <motion.div
        className="flex items-end justify-between mb-5"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        <div>
          <h2 className="section-title flex items-center gap-2">
            <StarIcon className="w-5 h-5 text-accent-yellow" filled />
            {title}
          </h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>
        {showViewAll && (
          <motion.span whileHover={{ x: 3 }}>
            <Link to="/listings" className="text-primary font-semibold text-sm hover:underline flex items-center gap-1">
              See all <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.span>
        )}
      </motion.div>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        variants={staggerContainer(0.07, 0.15)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        {listings.map(listing => (
          <motion.div key={listing._id} variants={cardVariant}>
            <ListingCard listing={listing} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
