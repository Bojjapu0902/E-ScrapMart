import React from 'react';
import HeroSectionNew      from '../components/home/HeroSectionNew';
import StatsBar            from '../components/home/StatsBar';
import TrendingRates       from '../components/home/TrendingRates';
import CategoryGrid        from '../components/home/CategoryGrid';
import WhyChooseUs         from '../components/home/WhyChooseUs';
import FeaturedListings    from '../components/home/FeaturedListings';
import HowItWorks          from '../components/home/HowItWorks';
import EnvironmentalImpact from '../components/home/EnvironmentalImpact';
import Testimonials        from '../components/home/Testimonials';
import CTABanner           from '../components/home/CTABanner';
import LoginNudgePopup     from '../components/home/LoginNudgePopup';
import OurServiceMap       from '../components/common/OurServiceMap';

export default function Homenew() {
  return (
    <div>
      {/* 1. Hero — split layout with search + live rate cards */}
      <HeroSectionNew />

      {/* 2. Stats bar — pulled from API */}
      <StatsBar />

      {/* 3. Trending scrap rates ticker */}
      <TrendingRates />

      <div className="page-container space-y-14">

        {/* 4. Browse by category */}
        <CategoryGrid />

        {/* 5. Why choose us — 6-feature grid inspired by CrapQ */}
        <WhyChooseUs />

        {/* 6. Top featured listings */}
        <FeaturedListings
          title="Featured Listings"
          subtitle="Top deals from verified sellers"
          params={{ featured: 'true', limit: 8 }}
          showViewAll={false}
        />

        {/* 7. How it works — 4-step process */}
        <HowItWorks />

        {/* 8. Environmental impact — inspired by TheKabadiwala */}
        <EnvironmentalImpact />

        {/* 9. Recently added listings */}
        <FeaturedListings
          title="Recently Added"
          subtitle="Fresh listings from across India"
          params={{ sort: 'recent', limit: 8 }}
          showViewAll={true}
        />

        {/* 10. Testimonials — social proof */}
        <Testimonials />

        {/* 11. CTA banner */}
        <CTABanner />

        {/* 12. Service coverage map — centered card */}
        <OurServiceMap />

      </div>

      {/* 13. Login nudge popup for guests */}
      <LoginNudgePopup />
    </div>
  );
}
