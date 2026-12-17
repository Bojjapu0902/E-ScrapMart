import React from 'react';
import HeroSection      from '../components/home/HeroSection';
import ContinueBanner   from '../components/home/ContinueBanner';
import CategoryGrid     from '../components/home/CategoryGrid';
import TrendingRates    from '../components/home/TrendingRates';
import StatsBar         from '../components/home/StatsBar';
import FeaturedListings from '../components/home/FeaturedListings';
import HowItWorks       from '../components/home/HowItWorks';
import CTABanner        from '../components/home/CTABanner';
import LoginNudgePopup  from '../components/home/LoginNudgePopup';

export default function HomePage() {
  return (
    <div className="bg-surface-page">
      {/* Hero with location bar */}
      <HeroSection />

      {/* Continue where you left off — logged-in users with pending requests */}
      <ContinueBanner />

      {/* What do you want to sell? */}
      <CategoryGrid />

      {/* Trending scrap rates */}
      <TrendingRates />

      {/* Stats */}
      <StatsBar />

      <div className="page-container space-y-14 py-10">
        <FeaturedListings
          title="Featured Listings"
          subtitle="Top deals from verified sellers"
          params={{ featured: 'true', limit: 8 }}
          showViewAll={true}
        />
        <HowItWorks />
        <FeaturedListings
          title="Recently Added"
          subtitle="Fresh listings from across India"
          params={{ limit: 8 }}
          showViewAll={true}
        />
        <CTABanner />
      </div>

      <LoginNudgePopup />
    </div>
  );
}
