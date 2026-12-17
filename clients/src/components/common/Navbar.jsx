import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { newsApi } from '../../services/api';
import LoginModal from '../auth/LoginModal';
import LocationModal from '../common/LocationModal';
import { motion, AnimatePresence } from 'framer-motion';

/* Telugu first, then all other Indian languages */
const LANGUAGES = [
  { code: 'te', label: 'తెలుగు',   native: 'Telugu'    },
  { code: 'en', label: 'English',   native: 'English'   },
  { code: 'hi', label: 'हिन्दी',    native: 'Hindi'     },
  { code: 'ta', label: 'தமிழ்',     native: 'Tamil'     },
  { code: 'ml', label: 'മലയാളം',   native: 'Malayalam' },
  { code: 'kn', label: 'ಕನ್ನಡ',    native: 'Kannada'   },
  { code: 'bn', label: 'বাংলা',    native: 'Bengali'   },
  { code: 'mr', label: 'मराठी',    native: 'Marathi'   },
  { code: 'gu', label: 'ગુજરાતી', native: 'Gujarati'  },
  { code: 'pa', label: 'ਪੰਜਾਬੀ',  native: 'Punjabi'   },
  { code: 'ur', label: 'اردو',      native: 'Urdu'      },
];


export default function Navbar() {
  const {
    savedListings, searchQuery, dispatch, isLoggedIn, currentUser,
    categories, logout, showLoginModal, openLoginModal, closeLoginModal,
  } = useApp();

  const [menuOpen,          setMenuOpen]          = useState(false);
  const [searchInput,       setSearchInput]       = useState(searchQuery);
  const [showSearch,        setShowSearch]        = useState(false);
  const [showUserMenu,      setShowUserMenu]      = useState(false);
  const [postAdIntent,      setPostAdIntent]      = useState(false);
  const [navLocation,       setNavLocation]       = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [newsItems,         setNewsItems]         = useState([]);

  const navigate    = useNavigate();
  const location    = useLocation();
  const inputRef    = useRef(null);
  const userMenuRef = useRef(null);
  const langMenuRef  = useRef(null);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');

  useEffect(() => { setMenuOpen(false); setShowUserMenu(false); }, [location.pathname]);
  useEffect(() => { setSearchInput(searchQuery); }, [searchQuery]);
  useEffect(() => {
    const saved = localStorage.getItem('sb_location');
    if (saved) setNavLocation(saved);
  }, []);

  useEffect(() => {
    newsApi.getActive()
      .then(d => { if (d.news?.length) setNewsItems(d.news.map(n => `${n.emoji} ${n.title}`)); })
      .catch(() => {}); // silently keep fallback on error
  }, []);

  useEffect(() => {
    const h = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target))
        setShowUserMenu(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => {
    const h = (e) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target))
        setShowLangMenu(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  /* Load Google Translate after mount so the #google_translate_element div exists */
  useEffect(() => {
    if (document.getElementById('google-translate-script')) return;
    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,hi,te,ta,ml,kn,bn,mr,gu,pa,ur',
          autoDisplay: false,
        },
        'google_translate_element'
      );
    };
    const script = document.createElement('script');
    script.id = 'google-translate-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch({ type: 'SET_SEARCH', payload: searchInput });
    navigate('/listings');
  };

  const handleCategoryClick = (catId) => {
    dispatch({ type: 'SET_CATEGORY', payload: catId });
    navigate('/listings');
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  const handleLocationSave = (text, coords) => {
    setNavLocation(text);
    if (coords) {
      const city = text.split(',')[0]?.trim();
      if (city) dispatch({ type: 'SET_CITY', payload: city });
    }
  };

  const handlePostAd = () => {
    if (isLoggedIn) {
      navigate('/post-ad');
    } else {
      setPostAdIntent(true);
      openLoginModal();
      setMenuOpen(false);
    }
  };

  const handleLoginSuccess = (user) => {
    closeLoginModal();
    if (postAdIntent) { setPostAdIntent(false); navigate('/post-ad'); return; }
    const role = user?.role;
    if (role === 'admin' || role === 'staff') navigate('/admin/dashboard');
  };

  const handleLoginClose = () => { closeLoginModal(); setPostAdIntent(false); };

  const triggerTranslate = (code) => {
    setSelectedLang(code);
    setShowLangMenu(false);
    const attempt = () => {
      const sel = document.querySelector('.goog-te-combo');
      if (!sel) { setTimeout(attempt, 300); return; }
      sel.value = code;
      sel.dispatchEvent(new Event('change'));
    };
    attempt();
  };

  const cityLabel = navLocation ? navLocation.split(',')[0].trim() : null;

  /* Duplicate news for seamless loop */
  const ticker = [...newsItems, ...newsItems];

  return (
    <>
      {/* ── Keyframe for ticker + Google Translate overrides ── */}
      <style>{`
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .ticker-track { animation: ticker 40s linear infinite; }
        .ticker-track:hover { animation-play-state: paused; }

        /* Hide the native Google Translate widget — we drive it programmatically */
        #google_translate_element { display: none !important; }

        /* Suppress Google's injected top banner entirely */
        .goog-te-banner-frame { display: none !important; }
        .skiptranslate > iframe { display: none !important; }
        body { top: 0 !important; }
      `}</style>

      {/* Hidden container for Google Translate to initialise into */}
      <div id="google_translate_element" aria-hidden="true" />

      {/* ── Custom language picker bar ── */}
      <div style={{ background: '#001215', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-end h-7">
          <div className="relative" ref={langMenuRef}>
            {/* Trigger button */}
            <button
              onClick={() => setShowLangMenu(s => !s)}
              className="flex items-center gap-1.5 hover:bg-white/10 text-white/45 hover:text-white/80 text-[10px] font-medium px-2 py-1 rounded-lg transition"
            >
              <svg className="w-3 h-3 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
              </svg>
              <span className="hidden sm:inline">
                {LANGUAGES.find(l => l.code === selectedLang)?.label ?? 'English'}
              </span>
              <svg
                className={`w-2 h-2 transition-transform duration-200 ${showLangMenu ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7"/>
              </svg>
            </button>

            {/* Dropdown */}
            <AnimatePresence>
            {showLangMenu && (
              <motion.div
                className="absolute right-0 top-full mt-1 w-52 rounded-xl shadow-2xl overflow-hidden z-50"
                style={{ background: '#001a1f',zIndex:"9999", border: '1px solid rgba(255,255,255,0.1)' }}
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.97 }}
                transition={{ duration: 0.15 }}
              >
                <div className="max-h-60 overflow-y-auto py-1">
                  {LANGUAGES.map((lang, i) => {
                    const active = selectedLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        onClick={() => triggerTranslate(lang.code)}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition ${
                          active ? 'bg-accent/10 text-accent' : 'text-white/60 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="flex-1 text-left">{lang.label}</span>
                        <span className="text-[10px] text-white/25 flex-shrink-0">{lang.native}</span>
                        {i === 0 && !active && (
                          <span className="text-[8px] bg-accent-yellow/20 text-accent-yellow font-bold px-1 py-0.5 rounded leading-none flex-shrink-0">TOP</span>
                        )}
                        {active && (
                          <svg className="w-3 h-3 text-accent flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
                {selectedLang !== 'en' && (
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} className="p-1">
                    <button
                      onClick={() => triggerTranslate('en')}
                      className="w-full text-center text-[11px] text-white/35 hover:text-white/65 hover:bg-white/5 py-1.5 rounded-lg transition"
                    >
                      Reset to English
                    </button>
                  </div>
                )}
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <header className="bg-primary sticky top-0 z-50 shadow-nav">

        {/* ══ Top bar ══ */}
        <div className="border-b border-white/10" style={{ background: 'rgba(0,0,0,0.25)' }}>
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-3 h-8">

            {/* LIVE badge */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span className="text-[10px] font-black tracking-widest text-white/60 uppercase">Live</span>
            </div>

            {/* Divider */}
            <div className="w-px h-3 bg-white/15 flex-shrink-0" />

            {/* Scrolling ticker */}
            <div className="flex-1 overflow-hidden min-w-0">
              <div className="ticker-track flex gap-0 whitespace-nowrap w-max">
                {ticker.map((item, i) => (
                  <span key={i} className="text-[11px] text-white/55 font-medium px-6">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Location button */}
            <button
              onClick={() => setShowLocationModal(true)}
              className="flex-shrink-0 flex items-center gap-1.5 hover:bg-white/10 text-white/65 hover:text-white text-[11px] font-medium px-2.5 py-1 rounded-lg transition"
            >
              <svg className="w-3 h-3 text-accent flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              <span className="max-w-[110px] truncate hidden sm:inline">
                {cityLabel || 'Set location'}
              </span>
              <svg className="w-2.5 h-2.5 text-white/30 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
          </div>
        </div>

        {/* ══ Main nav ══ */}
        <div className="max-w-7xl mx-auto px-4">

          {/* Main row */}
          <div className="flex items-center gap-3 h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
              <div className="w-8 h-8 bg-accent-yellow rounded-xl flex items-center justify-center font-black text-primary text-lg group-hover:scale-105 transition-transform">
                S
              </div>
              <div className="text-white leading-tight">
                <div className="font-black text-base leading-none">E-Scrap<span className="text-accent-yellow">Bazar</span></div>
                <div className="text-[9px] text-white/40 leading-none mt-0.5 tracking-wide uppercase font-semibold">Marketplace</div>
              </div>
            </Link>

            {/* Search – desktop */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg ml-auto">
              <div className="flex w-full bg-white/10 hover:bg-white/15 rounded-full overflow-hidden border border-white/15 focus-within:border-accent-yellow focus-within:bg-white transition-all">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search copper, paper, PET bottles..."
                  className="flex-1 px-4 py-2 text-sm text-white placeholder-white/40 outline-none bg-transparent"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  style={{ caretColor: '#23E5DB' }}
                />
                <button
                  type="submit"
                  className="bg-accent-yellow px-4 text-primary font-bold text-sm hover:brightness-95 transition flex items-center gap-1 rounded-full m-0.5"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </button>
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-1.5 ml-auto">

              {/* Mobile search toggle */}
              <button
                className="md:hidden w-9 h-9 rounded-full text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
                onClick={() => { setShowSearch(s => !s); setTimeout(() => inputRef.current?.focus(), 100); }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
              </button>

              {/* Saved */}
              <button
                onClick={() => isLoggedIn ? navigate('/saved') : openLoginModal()}
                className="relative w-9 h-9 rounded-full text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
                aria-label="Saved ads"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                </svg>
                {isLoggedIn && savedListings.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center leading-none">
                    {savedListings.length > 9 ? '9+' : savedListings.length}
                  </span>
                )}
              </button>

              {/* Sell CTA */}
              <button
                onClick={handlePostAd}
                className="flex items-center gap-1.5 bg-accent-yellow text-primary font-black text-sm px-4 py-2 rounded-full hover:brightness-105 hover:scale-[1.03] active:scale-[0.97] transition-all"
                style={{ boxShadow: '0 2px 12px rgba(255,205,30,0.4)' }}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
                </svg>
                <span className="hidden sm:inline">Sell Now</span>
                <span className="sm:hidden">Sell</span>
              </button>

              {/* User / Login */}
              {isLoggedIn && currentUser ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(s => !s)}
                    className="flex items-center gap-1.5 hover:bg-white/10 rounded-full py-1 pl-1 pr-2 transition"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-yellow to-amber-400 flex items-center justify-center text-primary font-black text-sm flex-shrink-0">
                      {currentUser.name[0].toUpperCase()}
                    </div>
                    <svg
                      className={`w-3.5 h-3.5 text-white/40 transition-transform hidden sm:block ${showUserMenu ? 'rotate-180' : ''}`}
                      fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>

                  <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      className="absolute right-0 top-full mt-2.5 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50"
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center gap-3 px-4 py-3.5 bg-gray-50 border-b border-gray-100">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-yellow to-amber-400 flex items-center justify-center text-primary font-black text-base flex-shrink-0">
                          {currentUser.name[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 text-sm truncate">{currentUser.name}</p>
                          <p className="text-xs text-gray-400 truncate">{currentUser.email || (currentUser.phone ? `+91 ${currentUser.phone}` : '')}</p>
                        </div>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        {(currentUser.role === 'admin' || currentUser.role === 'staff') && (
                          <Link to="/admin/dashboard" className="flex items-center gap-3 px-3 py-2 text-sm text-primary font-semibold hover:bg-primary/5 rounded-lg transition">
                            <span className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
                            </span>
                            Admin Panel
                          </Link>
                        )}
                        <Link to="/profile" className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition">
                          <span className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                          </span>
                          My Profile
                        </Link>
                        <Link to="/saved" className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition">
                          <span className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                          </span>
                          Saved Ads
                          {savedListings.length > 0 && (
                            <span className="ml-auto bg-red-100 text-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{savedListings.length}</span>
                          )}
                        </Link>
                        {currentUser.role !== 'admin' && currentUser.role !== 'staff' && (
                          <Link to="/post-ad" className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-yellow-50 rounded-lg transition">
                            <span className="w-7 h-7 rounded-lg bg-accent-yellow/20 flex items-center justify-center flex-shrink-0">
                              <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                            </span>
                            Sell Appliance
                          </Link>
                        )}
                      </div>
                      <div className="border-t border-gray-100 p-1.5">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition"
                        >
                          <span className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                            <svg className="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                          </span>
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              ) : (
                <button
                  onClick={openLoginModal}
                  className="flex items-center gap-1.5 border border-white/20 hover:border-white/40 hover:bg-white/10 text-white text-sm font-medium px-3.5 py-1.5 rounded-full transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                  <span className="hidden sm:inline">Login</span>
                </button>
              )}

              {/* Mobile hamburger */}
              <button
                className="md:hidden w-9 h-9 text-white/70 hover:text-white flex items-center justify-center hover:bg-white/10 rounded-full transition"
                onClick={() => setMenuOpen(o => !o)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}/>
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile search */}
          <AnimatePresence>
          {showSearch && (
            <motion.div
              className="md:hidden pb-3"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              <form onSubmit={handleSearch} className="flex bg-white/10 border border-white/15 rounded-xl overflow-hidden focus-within:border-accent-yellow transition">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search scrap materials..."
                  className="flex-1 px-4 py-2.5 text-sm text-white placeholder-white/40 outline-none bg-transparent"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                />
                <button type="submit" className="bg-accent-yellow px-4 text-primary font-bold text-sm">Go</button>
              </form>
            </motion.div>
          )}
          </AnimatePresence>

          {/* Category strip – desktop */}
          <div className="hidden md:flex items-center gap-0.5 border-t border-white/10 py-1 overflow-x-auto scroll-hide">
            <button
              onClick={() => { dispatch({ type: 'SET_CATEGORY', payload: 'all' }); navigate('/listings'); }}
              className="text-white/60 hover:text-white text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-white/10 transition whitespace-nowrap flex-shrink-0"
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.slug}
                onClick={() => handleCategoryClick(cat.slug)}
                className="flex items-center gap-1.5 text-white/60 hover:text-white text-xs px-3 py-1.5 rounded-full hover:bg-white/10 transition whitespace-nowrap flex-shrink-0"
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="md:hidden border-t border-white/10"
            style={{ background: '#001a1f' }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
          >
            <div className="px-4 pb-6 space-y-3">
              {/* Location */}
              <button
                onClick={() => { setMenuOpen(false); setShowLocationModal(true); }}
                className="w-full mt-4 flex items-center gap-3 border border-white/10 hover:border-white/20 hover:bg-white/5 text-white px-4 py-3 rounded-2xl text-sm transition"
              >
                <svg className="w-4 h-4 text-accent flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                <span className="flex-1 text-left truncate text-white/75">{navLocation || 'Set your location'}</span>
                <span className="text-white/35 text-xs font-medium flex-shrink-0">Change →</span>
              </button>

              {/* Sell */}
              <button
                onClick={handlePostAd}
                className="w-full bg-accent-yellow text-primary font-black py-3.5 rounded-2xl text-sm hover:brightness-105 transition"
                style={{ boxShadow: '0 4px 14px rgba(255,205,30,0.3)' }}
              >
                + Sell Scrap — It's Free
              </button>

              {/* Categories */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {categories.map(cat => (
                  <button
                    key={cat.slug}
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="flex flex-col items-center gap-1.5 border border-white/8 hover:border-white/20 hover:bg-white/5 rounded-2xl p-2.5 text-xs transition"
                  >
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="text-white/60 text-center leading-tight line-clamp-1">{cat.label}</span>
                  </button>
                ))}
              </div>

              {/* Links */}
              <div className="pt-1 border-t border-white/8 space-y-0.5">
                <Link to="/listings" className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/65 hover:text-white hover:bg-white/5 rounded-xl transition">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h7"/></svg>
                  Browse All Listings
                </Link>
                <button
                  onClick={() => { setMenuOpen(false); isLoggedIn ? navigate('/saved') : openLoginModal(); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-white/65 hover:text-white hover:bg-white/5 rounded-xl transition text-left"
                >
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                  Saved Ads
                  {isLoggedIn && savedListings.length > 0 && (
                    <span className="ml-auto bg-accent-yellow text-primary text-xs font-bold px-1.5 py-0.5 rounded-full">{savedListings.length}</span>
                  )}
                </button>
                {isLoggedIn ? (
                  <>
                    {(currentUser?.role === 'admin' || currentUser?.role === 'staff') && (
                      <Link to="/admin/dashboard" className="flex items-center gap-3 px-3 py-2.5 text-sm text-accent hover:text-white hover:bg-white/5 rounded-xl transition font-semibold">
                        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
                        Admin Panel
                      </Link>
                    )}
                    <Link to="/profile" className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/65 hover:text-white hover:bg-white/5 rounded-xl transition">
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                      My Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-xl transition text-left"
                    >
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                      Sign Out
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => { setMenuOpen(false); openLoginModal(); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-white/65 hover:text-white hover:bg-white/5 rounded-xl transition text-left"
                  >
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                    Login / Register
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </header>


      {showLoginModal && (
        <LoginModal
          onClose={handleLoginClose}
          onSuccess={handleLoginSuccess}
          hint={postAdIntent ? 'Login to sell your appliance' : null}
        />
      )}

      {showLocationModal && (
        <LocationModal
          onClose={() => setShowLocationModal(false)}
          onSave={handleLocationSave}
        />
      )}
    </>
  );
}
