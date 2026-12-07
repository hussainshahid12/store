import Slider from "@/components/slider/Slider";
import ProductCategories from "@/components/productCategories/ProductCategories";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FlashSaleBanner from "@/components/flashSaleBanner/FlashSaleBanner";
import FeaturesBar from "@/components/featuresBar/FeaturesBar";
import NewArrivals from "@/components/newArrivals/NewArrivals";
import PromoBanners from "@/components/home/PromoBanners";
import FlashDeals from "@/components/home/FlashDeals";
import BestSellers from "@/components/home/BestSellers";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import Newsletter from "@/components/home/Newsletter";

export default function HomePage() {
  return (
    <>
      <FlashSaleBanner />
      <Navbar hasBanner />
      {/* Hero: slider + promo tiles */}
      <Slider />
      <FeaturesBar />
      <ProductCategories />
      <FlashDeals />
      <NewArrivals />
      <PromoBanners />
      <BestSellers />
      <FeaturedProducts />
      <Newsletter />
      <Footer />
    </>
  );
}
