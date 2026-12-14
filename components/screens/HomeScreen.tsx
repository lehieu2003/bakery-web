import BestSellersSection from '@/components/screens/BestSellersSection';
import RecentlyViewedSection from '@/components/screens/RecentlyViewedSection';
import FaqSection from '@/components/screens/FaqSection';
import HomeBannerSection from '@/components/screens/HomeBannerSection';
import HomeMotion from '@/components/screens/HomeMotion';
import PersonalizedSuggestionsSection from '@/components/screens/PersonalizedSuggestionsSection';
import PricingComparisonSection from '@/components/screens/PricingComparisonSection';
import TestimonialsSection from '@/components/screens/TestimonialsSection';
import CategoriesSection from './CategoriesSection';
import HomeScrollStory from './home/HomeScrollStory';
import HomeExplorationHook from './home/HomeExplorationHook';
import HomeAboutSection from './home/HomeAboutSection';
import HomeStatsBanner from './home/HomeStatsBanner';
import HomeTrustBadges from './home/HomeTrustBadges';

export default function HomeScreen() {
  return (
    <HomeMotion>
      <div className='bg-background'>
        {/* Banner Carousel - full width, breaks out of parent padding */}
        <h1 className='sr-only'>
          Phương Loan Bakery – Tiệm bánh kem và bánh ngọt thủ công tại Quảng Ngãi
        </h1>
        <HomeBannerSection />

        <HomeScrollStory />

        <HomeExplorationHook />

        {/* ── Best Sellers ── */}
        <BestSellersSection />

        {/* ── Recently Viewed ── */}
        <RecentlyViewedSection />

        {/* ── Personalized Suggestions ── */}
        <div data-home-reveal>
          <PersonalizedSuggestionsSection />
        </div>

        {/* ── Categories ── */}
        <CategoriesSection />

        <HomeAboutSection />

        <HomeStatsBanner />

        <HomeTrustBadges />

        {/* ── Testimonials Masonry ── */}
        <TestimonialsSection />

        {/* ── Membership Pricing Comparison ── */}
        <div data-home-reveal>
          <PricingComparisonSection />
        </div>

        {/* ── FAQ Accordion ── */}
        <div data-home-reveal>
          <FaqSection />
        </div>
      </div>
    </HomeMotion>
  );
}
