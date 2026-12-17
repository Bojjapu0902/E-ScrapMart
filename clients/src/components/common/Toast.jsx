import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';

const CONFIG = {
  success: {
    wrapper: 'bg-emerald-50 border-emerald-200',
    icon: (
      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      </div>
    ),
    text: 'text-emerald-800',
  },
  error: {
    wrapper: 'bg-red-50 border-red-200',
    icon: (
      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
    ),
    text: 'text-red-800',
  },
  warning: {
    wrapper: 'bg-amber-50 border-amber-200',
    icon: (
      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
      </div>
    ),
    text: 'text-amber-800',
  },
  info: {
    wrapper: 'bg-blue-50 border-blue-200',
    icon: (
      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" />
        </svg>
      </div>
    ),
    text: 'text-blue-800',
  },
};

export default function Toast() {
  const { notifications, dispatch } = useApp();
  const latest = notifications[0];

  useEffect(() => {
    if (!latest) return;
    const t = setTimeout(() => dispatch({ type: 'CLEAR_NOTIFICATIONS' }), 4000);
    return () => clearTimeout(t);
  }, [latest, dispatch]);

  const cfg = CONFIG[latest?.type] || CONFIG.success;

  return (
    <AnimatePresence>
      {latest && (
        <motion.div
          key={latest.id || latest.message}
          className="fixed bottom-24 left-1/2 z-[200] pointer-events-none"
          style={{ x: '-50%' }}
          initial={{ opacity: 0, y: 32, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 340, damping: 26 }}
        >
          <div className={`flex items-center gap-3 border rounded-2xl shadow-xl px-4 py-3.5 min-w-[260px] max-w-sm pointer-events-auto ${cfg.wrapper}`}>
            {cfg.icon}
            <p className={`text-sm font-medium flex-1 ${cfg.text}`}>{latest.message}</p>
            <button
              onClick={() => dispatch({ type: 'CLEAR_NOTIFICATIONS' })}
              className={`${cfg.text} opacity-50 hover:opacity-100 transition flex-shrink-0 ml-1`}
              aria-label="Dismiss"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
