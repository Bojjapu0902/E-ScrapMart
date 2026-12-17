import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import LoginModal from '../auth/LoginModal';

export default function LoginNudgePopup() {
  const { isLoggedIn, categories } = useApp();
  const [visible, setVisible]       = useState(false);
  const [dismissed, setDismissed]   = useState(false);
  const [showLogin, setShowLogin]   = useState(false);

  /* Fire after 2 s if user is a guest */
  useEffect(() => {
    if (isLoggedIn || dismissed) return;
    const t = setTimeout(() => setVisible(true), 2000);
    return () => clearTimeout(t);
  }, [isLoggedIn, dismissed]);

  if (!visible || isLoggedIn || dismissed) return null;

  /* Duplicate categories for seamless infinite scroll */
  const track = [...categories, ...categories];

  const dismiss = () => setDismissed(true);

  /* When the login modal is open, render only that — no double backdrop */
  if (showLogin) {
    return (
      <LoginModal
        onClose={() => { setShowLogin(false); dismiss(); }}
        onSuccess={() => { setShowLogin(false); dismiss(); }}
      />
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={dismiss}
      />

      {/* Popup card */}
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none">
        <div className="relative bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden pointer-events-auto nudge-popup-enter">

          {/* Close button */}
          <button
            onClick={dismiss}
            aria-label="Close"
            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/80 hover:bg-surface-hover flex items-center justify-center text-ink-muted hover:text-ink transition shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>

          {/* ── Header gradient ── */}
          <div className="bg-gradient-to-br from-primary via-primary/90 to-primary-light px-6 pt-8 pb-5 text-center text-white">
            <div className="w-14 h-14 rounded-2xl bg-accent-yellow flex items-center justify-center text-primary text-2xl font-black mx-auto mb-3 shadow-lg">
              S
            </div>
            <h3 className="text-xl font-black leading-tight">Unlock the full marketplace</h3>
            <p className="text-white/70 text-sm mt-1">Sell old appliances — free doorstep pickup in Kakinada</p>
          </div>

          {/* ── Category carousel ── */}
          {categories.length > 0 && (
            <div className="py-4 border-b border-gray-100 overflow-hidden bg-surface-page">
              <p className="text-[10px] uppercase tracking-widest font-bold text-ink-subtle text-center mb-3">
                Browse categories
              </p>
              <div className="relative overflow-hidden">
                {/* Fade masks */}
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-gray-50 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-gray-50 to-transparent z-10 pointer-events-none" />

                {/* Scrolling track — duplicated for seamless loop */}
                <div className="nudge-carousel-track flex gap-3 px-4">
                  {track.map((cat, i) => (
                    <div
                      key={`${cat.slug}-${i}`}
                      className={`${cat.color} rounded-2xl p-3 text-center flex flex-col items-center gap-1.5 flex-shrink-0 w-[72px] border-2 border-transparent`}
                    >
                      <span className="text-2xl leading-none">{cat.icon}</span>
                      <span className="text-[10px] font-bold leading-tight text-center">{cat.label}</span>
                      {cat.count > 0 && (
                        <span className="text-[9px] opacity-50">{cat.count.toLocaleString()}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── CTA body ── */}
          <div className="px-6 py-5">
            <p className="text-gray-600 text-sm text-center leading-relaxed mb-5">
              Join <span className="font-bold text-primary">- ScrapConnect</span> — Kakinada's trusted platform to sell old home appliances with free doorstep pickup &amp; instant payment.
            </p>

            <button
              onClick={() => setShowLogin(true)}
              className="w-full bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-primary/90 active:scale-[0.98] transition-all text-sm shadow-md flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
              Sign In / Register — It's Free
            </button>

            <button
              onClick={dismiss}
              className="mt-3 w-full text-xs text-ink-subtle hover:text-gray-600 transition py-1"
            >
              Maybe later
            </button>
          </div>

          {/* Bottom safe-area spacer on mobile */}
          <div className="h-safe-bottom sm:hidden" />
        </div>
      </div>

    </>
  );
}
