import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshIcon } from '../components/common/Icons';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center animate-fadeIn">
        <div className="w-24 h-24 bg-primary/5 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <RefreshIcon className="w-12 h-12 text-primary/40" />
        </div>
        <h1 className="text-6xl font-black text-primary mb-3">404</h1>
        <h2 className="text-xl font-bold text-gray-700 mb-2">Page Not Found</h2>
        <p className="text-ink-muted text-sm mb-8">This page seems to have been recycled. Let's get you back on track.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/"         className="btn-primary  justify-center">Go Home</Link>
          <Link to="/listings" className="btn-secondary justify-center">Browse Listings</Link>
        </div>
      </div>
    </div>
  );
}
