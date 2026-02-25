import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import TemplatesPreview from "@/components/TemplatesPreview";
import FeaturesSection from "@/components/FeaturesSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";

const Index = () => (
  <div className="min-h-screen">
    <Navbar />
    <HeroSection />
    <TemplatesPreview />
    <FeaturesSection />
    <TestimonialsSection />
    <Footer />
  </div>
);

export default Index;
