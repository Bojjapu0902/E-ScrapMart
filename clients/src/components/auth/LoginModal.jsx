import React, { useState, useEffect } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useApp } from '../../context/AppContext';
import { authApi } from '../../services/api';
import PhoneFlow from './PhoneFlow';
import EmailFlow from './EmailFlow';
import { CloseIcon } from '../common/Icons';

/* ── Google Icon ─────────────────────────────────────────────── */
const GoogleIcon = () => (
  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

/* ── Brand-aligned slide illustrations ───────────────────────── */
const Slide1Illustration = () => (
  <svg viewBox="0 0 180 140" className="w-40 h-32 mx-auto" fill="none">
    <circle cx="90" cy="70" r="58" fill="rgba(35,229,219,0.08)"/>
    {/* Recycling arrows */}
    <path d="M90 22 L104 46 H96 V58 H84 V46 H76 Z" fill="#23E5DB" opacity="0.95"/>
    <path d="M112 46 L130 78 H118 L113 68 L106 73 L110 52 Z" fill="#FFCD1E" opacity="0.9"/>
    <path d="M68 46 L50 78 H62 L67 68 L74 73 L70 52 Z" fill="#23E5DB" opacity="0.75"/>
    {/* Rupee badge */}
    <rect x="68" y="90" width="44" height="32" rx="8" fill="#FFCD1E"/>
    <text x="90" y="112" textAnchor="middle" fontSize="17" fontWeight="bold" fill="#002F34">₹</text>
    {/* Sparkles */}
    <circle cx="38" cy="40" r="4" fill="#FFCD1E" opacity="0.7"/>
    <circle cx="146" cy="48" r="3.5" fill="#23E5DB" opacity="0.8"/>
    <circle cx="34" cy="105" r="3" fill="#23E5DB" opacity="0.55"/>
    <circle cx="148" cy="105" r="4" fill="#FFCD1E" opacity="0.6"/>
    {/* Small boxes */}
    <rect x="28" y="60" width="16" height="16" rx="4" fill="rgba(255,205,30,0.25)" stroke="#FFCD1E" strokeWidth="1.5"/>
    <rect x="136" y="60" width="16" height="16" rx="4" fill="rgba(35,229,219,0.25)" stroke="#23E5DB" strokeWidth="1.5"/>
  </svg>
);

const Slide2Illustration = () => (
  <svg viewBox="0 0 180 140" className="w-40 h-32 mx-auto" fill="none">
    <circle cx="90" cy="70" r="58" fill="rgba(35,229,219,0.08)"/>
    {/* Shield */}
    <path d="M90 20 L124 38 L124 76 Q124 105 90 120 Q56 105 56 76 L56 38 Z" fill="rgba(35,229,219,0.18)" stroke="#23E5DB" strokeWidth="2"/>
    <path d="M90 28 L116 44 L116 75 Q116 100 90 113 Q64 100 64 75 L64 44 Z" fill="rgba(255,255,255,0.07)"/>
    {/* Checkmark */}
    <path d="M75 72 L86 83 L108 61" stroke="#23E5DB" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
    {/* Lock icon below */}
    <rect x="78" y="96" width="24" height="20" rx="4" fill="rgba(255,205,30,0.3)" stroke="#FFCD1E" strokeWidth="1.5"/>
    <path d="M82 96 Q82 88 90 88 Q98 88 98 96" stroke="#FFCD1E" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    {/* Stars */}
    <circle cx="36" cy="38" r="5" fill="#FFCD1E" opacity="0.8"/>
    <circle cx="148" cy="52" r="4" fill="#FFCD1E" opacity="0.7"/>
    <circle cx="150" cy="108" r="3" fill="#23E5DB" opacity="0.55"/>
    <circle cx="34" cy="110" r="4" fill="#23E5DB" opacity="0.5"/>
  </svg>
);

const Slide3Illustration = () => (
  <svg viewBox="0 0 180 140" className="w-40 h-32 mx-auto" fill="none">
    <circle cx="90" cy="70" r="58" fill="rgba(255,205,30,0.07)"/>
    {/* Phone body */}
    <rect x="58" y="18" width="48" height="86" rx="10" fill="rgba(0,47,52,0.85)" stroke="rgba(35,229,219,0.4)" strokeWidth="1.5"/>
    <rect x="64" y="28" width="36" height="56" rx="4" fill="rgba(35,229,219,0.13)"/>
    <circle cx="82" cy="96" r="4" fill="rgba(35,229,219,0.5)"/>
    {/* Notification badge */}
    <circle cx="100" cy="28" r="14" fill="#FFCD1E"/>
    <text x="100" y="33" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#002F34">3</text>
    {/* Chat bubbles */}
    <rect x="68" y="36" width="22" height="8" rx="4" fill="rgba(255,255,255,0.5)"/>
    <rect x="72" y="49" width="24" height="8" rx="4" fill="rgba(35,229,219,0.6)"/>
    <rect x="68" y="62" width="18" height="8" rx="4" fill="rgba(255,255,255,0.38)"/>
    {/* Floating elements */}
    <circle cx="36" cy="52" r="5" fill="#23E5DB" opacity="0.6"/>
    <circle cx="150" cy="65" r="4" fill="#FFCD1E" opacity="0.7"/>
    <circle cx="38" cy="108" r="3" fill="#FFCD1E" opacity="0.5"/>
    <circle cx="152" cy="105" r="5" fill="#23E5DB" opacity="0.4"/>
    {/* Signal dots */}
    <circle cx="138" cy="40" r="2.5" fill="#23E5DB" opacity="0.7"/>
    <circle cx="145" cy="34" r="2" fill="#FFCD1E" opacity="0.6"/>
    <circle cx="140" cy="28" r="1.5" fill="white" opacity="0.5"/>
  </svg>
);

/* ── Slide data ──────────────────────────────────────────────── */
const SLIDES = [
  {
    Illustration: Slide1Illustration,
    badge: "India's Scrap Marketplace",
    title: 'Turn your scrap into cash',
    subtitle: 'Connect with verified buyers & sellers near you',
  },
  {
    Illustration: Slide2Illustration,
    badge: 'Safe & Trusted',
    title: 'Your data stays private',
    subtitle: 'Top-level encryption protects every transaction',
  },
  {
    Illustration: Slide3Illustration,
    badge: 'Smart Alerts',
    title: 'Best deals, instantly',
    subtitle: 'Real-time alerts for your saved searches',
  },
];

const STEP = { ONBOARDING: 'onboarding', PHONE: 'phone', EMAIL: 'email' };
const GOOGLE_CONFIGURED = !!process.env.REACT_APP_GOOGLE_CLIENT_ID;

/* ── Google login — active ───────────────────────────────────── */
function GoogleLoginButton({ onLogin }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setError('');
      try {
        const res = await authApi.googleAuth({ accessToken: tokenResponse.access_token });
        onLogin(res.user, res.token);
      } catch (e) {
        setError(e.message || 'Google sign-in failed. Please try again.');
        setLoading(false);
      }
    },
    onError: () => {
      setError('Google sign-in was cancelled.');
      setLoading(false);
    },
  });

  return (
    <div className="space-y-1.5">
      <button
        onClick={() => { setError(''); triggerGoogleLogin(); }}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 bg-white border border-[#dadce0] text-[#3c4043] font-medium py-3 rounded-xl hover:bg-gray-50 hover:shadow-md active:bg-gray-100 transition-all duration-150 text-sm disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
      >
        {loading
          ? <span className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
          : <GoogleIcon />
        }
        <span className="font-medium">{loading ? 'Signing in…' : 'Continue with Google'}</span>
      </button>
      {error && (
        <p className="text-red-500 text-xs text-center animate-fadeIn">{error}</p>
      )}
    </div>
  );
}

/* ── Google login — not yet configured ───────────────────────── */
function GoogleLoginUnconfigured() {
  const [showTip, setShowTip] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setShowTip(t => !t)}
        className="w-full flex items-center justify-center gap-3 bg-white border border-[#dadce0] text-[#3c4043]/60 font-medium py-3 rounded-xl text-sm shadow-sm cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
        <svg className="w-3.5 h-3.5 text-gray-400 ml-auto mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </button>
      {showTip && (
        <div className="mt-2 bg-amber-50 border border-amber-200 rounded-xl p-3 animate-fadeIn">
          <p className="text-xs font-semibold text-amber-800">Google sign-in not configured</p>
          <p className="text-xs text-amber-700 mt-0.5">
            Add <code className="bg-amber-100 px-1 rounded font-mono">REACT_APP_GOOGLE_CLIENT_ID</code> to your <code className="bg-amber-100 px-1 rounded font-mono">.env</code> file to enable Google login.
          </p>
        </div>
      )}
    </div>
  );
}

/* ── Main modal ──────────────────────────────────────────────── */
export default function LoginModal({ onClose, onSuccess, hint = null }) {
  const useApp_ctx = useApp();
  const [slide, setSlide] = useState(0);
  const [step, setStep] = useState(STEP.ONBOARDING);
  const [animDir, setAnimDir] = useState('');

  /* Auto-advance slides */
  useEffect(() => {
    if (step !== STEP.ONBOARDING) return;
    const t = setInterval(() => goSlide((slide + 1) % SLIDES.length, 'left'), 4500);
    return () => clearInterval(t);
  }, [slide, step]);

  /* Escape key */
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const goSlide = (idx, dir = 'left') => {
    setAnimDir(dir);
    setSlide(idx);
    setTimeout(() => setAnimDir(''), 300);
  };

  const handleLogin = (user, token, isNew = false, event = '') => {
    useApp_ctx.login(user, token);
    if (isNew) {
      useApp_ctx.dispatch({
        type: 'ADD_NOTIFICATION',
        payload: { type: 'success', message: `Welcome to - ScrapConnect, ${user.name}! Your account is ready.` },
      });
    } else if (event === 'reset') {
      useApp_ctx.dispatch({
        type: 'ADD_NOTIFICATION',
        payload: { type: 'success', message: 'Password reset successfully. Welcome back!' },
      });
    }
    onSuccess?.(user);
    onClose();
  };

  const { Illustration } = SLIDES[slide];

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative bg-white rounded-3xl shadow-modal w-full max-w-sm mx-auto overflow-hidden animate-fadeIn"
        onClick={e => e.stopPropagation()}
      >

        {/* ── ONBOARDING ── */}
        {step === STEP.ONBOARDING && (
          <>
            {/* ── Gradient slide header ── */}
            <div className="relative overflow-hidden" style={{ background: 'linear-gradient(145deg, #002F34 0%, #004D54 55%, #006B73 100%)' }}>

              {/* Decorative background circles */}
              <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-accent/8 pointer-events-none" />
              <div className="absolute -bottom-6 -left-8 w-32 h-32 rounded-full bg-accent-yellow/8 pointer-events-none" />
              <div className="absolute top-1/2 -translate-y-1/2 right-1/4 w-20 h-20 rounded-full bg-white/3 pointer-events-none" />

              {/* Close button (on gradient bg) */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition"
                aria-label="Close"
              >
                <CloseIcon className="w-4 h-4" />
              </button>

              {/* Prev arrow */}
              <button
                onClick={() => goSlide((slide - 1 + SLIDES.length) % SLIDES.length, 'right')}
                className="absolute left-3 top-1/2 -translate-y-4 w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white/70 hover:text-white transition z-10"
                aria-label="Previous"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7"/>
                </svg>
              </button>

              {/* Slide content */}
              <div
                className={`px-10 pt-7 pb-5 text-center transition-all duration-300 ${
                  animDir === 'left'  ? 'opacity-0 translate-x-4'
                  : animDir === 'right' ? 'opacity-0 -translate-x-4'
                  : 'opacity-100 translate-x-0'
                }`}
              >
                {/* Badge pill */}
                <div className="inline-flex items-center gap-1.5 bg-accent/15 border border-accent/25 text-accent text-xs font-semibold px-3 py-1 rounded-full mb-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                  {SLIDES[slide].badge}
                </div>

                {/* Illustration */}
                <div className="flex justify-center mb-2">
                  <Illustration />
                </div>

                {/* Text */}
                <h2 className="text-white font-bold text-lg leading-snug">
                  {SLIDES[slide].title}
                </h2>
                <p className="text-white/65 text-sm mt-1 leading-relaxed">
                  {SLIDES[slide].subtitle}
                </p>
              </div>

              {/* Next arrow */}
              <button
                onClick={() => goSlide((slide + 1) % SLIDES.length, 'left')}
                className="absolute right-3 top-1/2 -translate-y-4 w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white/70 hover:text-white transition z-10"
                aria-label="Next"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7"/>
                </svg>
              </button>

              {/* Slide dots */}
              <div className="flex items-center justify-center gap-1.5 pb-5">
                {SLIDES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goSlide(i)}
                    className={`rounded-full transition-all duration-300 ${
                      i === slide ? 'w-5 h-2 bg-accent' : 'w-2 h-2 bg-white/30 hover:bg-white/50'
                    }`}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* ── Auth section ── */}
            <div className="px-6 pt-5 pb-6">

              {/* Heading */}
              <div className="text-center mb-5">
                <h3 className="font-bold text-gray-900 text-base">Join - ScrapConnect</h3>
                <p className="text-xs text-ink-subtle mt-0.5">Buy &amp; sell scrap across India</p>
              </div>

              {/* Email CTA — primary */}
              <button
                onClick={() => setStep(STEP.EMAIL)}
                className="w-full flex items-center justify-center gap-2.5 bg-primary text-white font-semibold py-3 rounded-xl hover:bg-primary-light active:bg-primary-dark transition-colors text-sm"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                </svg>
                Continue with Email
              </button>

              {/* OR divider */}
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-line" />
                <span className="text-xs text-ink-subtle font-semibold tracking-wide">OR</span>
                <div className="flex-1 h-px bg-line" />
              </div>

              {/* Phone — secondary */}
              <div className="text-center">
                <button
                  onClick={() => setStep(STEP.PHONE)}
                  className="text-xs text-ink-muted hover:text-primary transition font-medium inline-flex items-center gap-1"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                  </svg>
                  Use phone number instead
                </button>
              </div>

              {/* Terms */}
              <p className="text-[11px] text-ink-subtle text-center mt-4 leading-relaxed">
                By continuing, you agree to our{' '}
                <a href="#" className="text-primary underline underline-offset-1 hover:no-underline">Terms</a>
                {' '}and{' '}
                <a href="#" className="text-primary underline underline-offset-1 hover:no-underline">Privacy Policy</a>
              </p>
            </div>
          </>
        )}

        {/* ── PHONE step ── */}
        {step === STEP.PHONE && (
          <PhoneFlow onBack={() => setStep(STEP.ONBOARDING)} onSuccess={handleLogin} />
        )}

        {/* ── EMAIL step ── */}
        {step === STEP.EMAIL && (
          <EmailFlow onBack={() => setStep(STEP.ONBOARDING)} onSuccess={handleLogin} />
        )}
      </div>
    </div>
  );
}
