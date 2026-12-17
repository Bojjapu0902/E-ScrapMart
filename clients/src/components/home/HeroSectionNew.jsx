import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const QUICK_TAGS = ['Refrigerator', 'Washing Machine', 'Air Conditioner', 'Microwave', 'Mixer', 'Electric Iron', 'Vacuum Cleaner', 'Hair Dryer'];

const RATE_CARDS = [
  { emoji: '🧊', name: 'Refrigerator',    price: '₹1,500–5,000', color: 'bg-blue-50 border-blue-200'   },
  { emoji: '🫧', name: 'Washing Machine', price: '₹800–3,000',   color: 'bg-cyan-50 border-cyan-200'   },
  { emoji: '❄️', name: 'Air Conditioner', price: '₹2,000–8,000', color: 'bg-sky-50 border-sky-200'     },
  { emoji: '🥤', name: 'Mixer / Grinder', price: '₹200–800',     color: 'bg-yellow-50 border-yellow-200' },
];

export default function HeroSectionNew() {
  const { dispatch, cities: citiesData } = useApp();
  const cityList = citiesData?.cities || [];
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [city, setCity]   = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch({ type: 'SET_SEARCH', payload: query });
    if (city) dispatch({ type: 'SET_CITY', payload: city });
    navigate('/listings');
  };

  const handleTag = (tag) => {
    dispatch({ type: 'SET_SEARCH', payload: tag });
    navigate('/listings');
  };

  return (
    <section className="hero-gradient overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">

        {/* Left — headline, search, CTAs */}
        <div className="text-white">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-5 backdrop-blur-sm">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span>Serving Kakinada &amp; 40 km radius — Free Doorstep Pickup</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black leading-tight mb-4">
            Sell Your Old Appliances<br />
            <span className="text-accent-yellow">Get Paid Instantly</span>
          </h1>
          <p className="text-white/70 text-lg mb-8 leading-relaxed">
            Kakinada's trusted platform to sell old home appliances.<br />
            We pick up from your doorstep — no hassle, instant payment.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="bg-white rounded-2xl p-2 shadow-2xl mb-5">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex items-center gap-2 px-3 sm:border-r border-gray-200 min-w-fit">
                <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <select
                  className="text-gray-600 text-sm border-0 p-0 bg-transparent outline-none py-2"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                >
                  <option value="">All India</option>
                  {cityList.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <input
                type="text"
                placeholder="Search — refrigerator, AC, washing machine..."
                className="flex-1 px-4 py-2.5 text-sm text-gray-700 outline-none"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <button
                type="submit"
                className="bg-primary text-white font-bold px-7 py-2.5 rounded-xl hover:bg-primary-light transition"
              >
                Search
              </button>
            </div>
          </form>

          {/* Quick tags */}
          <div className="flex flex-wrap gap-2 mb-8">
            <span className="text-white/50 text-sm self-center">Popular:</span>
            {QUICK_TAGS.map(tag => (
              <button
                key={tag}
                onClick={() => handleTag(tag)}
                className="bg-white/15 hover:bg-white/25 text-white text-xs px-3 py-1.5 rounded-full border border-white/20 transition"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap gap-3 mb-8">
            <Link
              to="/post-ad"
              className="bg-accent-yellow text-primary font-bold px-7 py-3 rounded-xl hover:bg-yellow-300 transition shadow-lg"
            >
              + Sell Now
            </Link>
            <Link
              to="/listings"
              className="bg-white/15 border border-white/30 text-white font-bold px-7 py-3 rounded-xl hover:bg-white/25 transition backdrop-blur-sm"
            >
              Browse Listings
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-6">
            {['Free Listing', 'Free Doorstep Pickup', 'Instant Payment'].map(badge => (
              <div key={badge} className="flex items-center gap-1.5 text-white/70 text-sm">
                <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                {badge}
              </div>
            ))}
          </div>
        </div>

        {/* Right — floating rate cards (desktop only) */}
        <div className="hidden md:grid grid-cols-2 gap-4">
          {RATE_CARDS.map((card, i) => (
            <div
              key={card.name}
              className={`${card.color} border-2 rounded-2xl p-5 flex flex-col items-center gap-2 shadow-lg hover:-translate-y-1 transition-transform duration-300 ${i % 2 === 1 ? 'mt-8' : ''}`}
            >
              <span className="text-4xl">{card.emoji}</span>
              <span className="font-bold text-gray-800 text-sm text-center">{card.name}</span>
              <span className="text-primary font-black text-lg">{card.price}</span>
              <span className="text-xs text-gray-400">Est. market rate</span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
