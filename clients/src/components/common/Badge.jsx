import React from 'react';

const variants = {
  featured:  'bg-yellow-100 text-yellow-800',
  verified:  'bg-green-100 text-green-700',
  new:       'bg-blue-100 text-blue-700',
  hot:       'bg-red-100 text-red-600',
  sold:      'bg-gray-200 text-gray-600',
  scrap:     'bg-orange-100 text-orange-700',
  default:   'bg-gray-100 text-gray-600',
};

export default function Badge({ type = 'default', children, className = '' }) {
  return (
    <span className={`badge ${variants[type] || variants.default} ${className}`}>
      {children}
    </span>
  );
}
