import HeroBanner from "./sections/HeroBanner";
import Occasions from "./sections/Occasions";
import FeaturedProducts from "./sections/FeaturedProducts";
import WhyUs from "./sections/WhyUs";
import Testimonials from "./sections/Testimonials";
import Newsletter from "./sections/Newsletter";


export default function HomePage() {
  return (
    <div className="min-h-screen font-dm-sans text-[#1c1b1b]">
    
      <HeroBanner />
      <Occasions />
      <FeaturedProducts />
      <WhyUs />
      <Testimonials />
      <Newsletter />
    </div>
  );
}
