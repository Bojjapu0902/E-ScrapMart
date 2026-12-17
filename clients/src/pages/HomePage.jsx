import React from 'react';
import HeroSection      from '../components/home/HeroSection';
import StatsBar         from '../components/home/StatsBar';
import TrendingRates    from '../components/home/TrendingRates';
import WhyChooseUs      from '../components/home/WhyChooseUs';
import FeaturedListings from '../components/home/FeaturedListings';
import HowItWorks       from '../components/home/HowItWorks';
import CTABanner        from '../components/home/CTABanner';
import OurServiceMap    from '../components/common/OurServiceMap';
import RecentProjects   from '../components/home/RecentProjects';
import LoginNudgePopup  from '../components/home/LoginNudgePopup';

export default function HomePage() {
  return (
    <div className="bg-gray-50/40">

      {/* ── Hero + Stats (dark brand section) ── */}
      <HeroSection />
      <StatsBar />

      {/* ── Main content sections ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">

        {/* 1. Estimated pickup price grid — dark card */}
        <TrendingRates />

        {/* 2. Why choose us — white cards with hover glow */}
        <WhyChooseUs />

        {/* 3. Featured listings from verified sellers */}
        <FeaturedListings
          title="Featured Listings"
          subtitle="Top deals from verified sellers"
          params={{ featured: 'true', limit: 8 }}
          showViewAll={false}
        />

        {/* 4. How it works — dark 4-step timeline */}
        <HowItWorks />

        {/* 5. Recently added projects (admin-curated from completed pickups) */}
        <RecentProjects />

        {/* 6. CTA banner — dark primary + yellow card */}
        <CTABanner />

        {/* 7. Live coverage map */}
        <OurServiceMap />

      </div>

      <LoginNudgePopup />
    </div>
  );
}
