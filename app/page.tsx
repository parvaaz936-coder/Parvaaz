"use client";

import Hero from "@/components/home/Hero";
import FeaturedCategories from "@/components/home/FeaturedCategories";
import NewArrivals from "@/components/home/NewArrivals";
import OurStory from "@/components/home/OurStory";
import InstagramGrid from "@/components/home/InstagramGrid";
import { useThemeConfig } from "@/components/ThemeProvider";

export default function Home() {
  const { sections } = useThemeConfig();

  return (
    <div className="flex flex-col w-full">
      <Hero />
      {sections.categories && <FeaturedCategories />}
      {sections.newArrivals && <NewArrivals />}
      {sections.story && <OurStory />}
      {sections.instagram && <InstagramGrid />}
    </div>
  );
}