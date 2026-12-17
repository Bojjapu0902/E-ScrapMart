import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { sellRequestsApi } from '../../services/api';

export default function ContinueBanner() {
  const { isLoggedIn } = useApp();
  const navigate = useNavigate();
  const [pending, setPending] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;
    sellRequestsApi.getMy()
      .then(data => {
        const requests = data.requests || data.data || [];
        const incomplete = requests.find(r => r.status === 'new' || r.status === 'pending');
        setPending(incomplete || null);
      })
      .catch(() => setPending(null));
  }, [isLoggedIn]);

  if (!isLoggedIn || !pending || dismissed) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 pt-4">
      <button
        onClick={() => navigate('/post-ad')}
        className="w-full flex items-center gap-4 bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl px-5 py-4 text-white hover:from-violet-700 hover:to-purple-700 transition-all shadow-md group relative overflow-hidden"
      >
        {/* Play icon */}
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-white/30 transition">
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>

        {/* Text */}
        <div className="flex-1 text-left">
          <p className="font-bold text-sm leading-tight">Continue where you left off?</p>
          <p className="text-white/75 text-xs mt-0.5 truncate">
            "{pending.title}" — request is {pending.status}
          </p>
        </div>

        {/* Arrow */}
        <svg className="w-5 h-5 text-white/60 flex-shrink-0 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>

        {/* Dismiss */}
        <button
          onClick={e => { e.stopPropagation(); setDismissed(true); }}
          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition"
          aria-label="Dismiss"
        >
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </button>
    </div>
  );
}
