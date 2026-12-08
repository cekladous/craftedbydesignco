import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import Hero from "@/components/home/Hero";
import FeaturedWork from "@/components/home/FeaturedWork";
import Specialties from "@/components/home/Specialties";
import Testimonials from "@/components/home/Testimonials";
import ProcessPreview from "@/components/home/ProcessPreview";
import CallToAction from "@/components/home/CallToAction";
import PortfolioModal from "@/components/portfolio/PortfolioModal";
import SEOHead from "@/components/SEOHead";

export default function Home() {
  const [selectedItem, setSelectedItem] = useState(null);

  const { data: featuredItems = [] } = useQuery({
    queryKey: ["featured-portfolio"],
    queryFn: () => base44.entities.PortfolioItem.filter({ featured: true, visible: true }, "display_order", 6),
  });

  return (
    <div>
      <SEOHead
        title="Custom Laser-Cut & Engraved Gifts & Signs | Crafted By Design Co."
        description="Custom laser-cut and engraved wedding signage, personalized gifts, and corporate pieces, handcrafted in New Jersey. Request a free quote today."
        keywords="custom laser cut gifts, laser engraved wedding signs, corporate gifts New Jersey, personalized laser cut decor"
        image="https://i.etsystatic.com/18495120/r/il/9faf88/8318495520/il_1588xN.8318495520_1mhq.jpg"
        url="https://craftedbydesign.co/"
      />
      <Hero />
      <FeaturedWork items={featuredItems} onItemClick={setSelectedItem} />
      <Specialties />
      <Testimonials />
      <ProcessPreview />
      <CallToAction />
      
      <PortfolioModal
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}