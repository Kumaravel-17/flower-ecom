import HeroBanner from "./sections/HeroBanner";
import AtelierStory from "./sections/AtelierStory";
import Occasions from "./sections/Occasions";
import FeaturedProducts from "./sections/FeaturedProducts";
import WhyUs from "./sections/WhyUs";
import Testimonials from "./sections/Testimonials";
import FaqSection from "./sections/FaqSection";


export default function HomePage() {
  return (
    <div className="min-h-screen font-dm-sans text-[#1c1b1b]">
      <HeroBanner />
      <AtelierStory />
      <Occasions />
      <FeaturedProducts />
      <WhyUs />
      <Testimonials />
      <FaqSection />
    </div>
  );
}
