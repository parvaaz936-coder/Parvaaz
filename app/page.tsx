import Hero from "@/components/home/Hero";
import FeaturedCategories from "@/components/home/FeaturedCategories";
import NewArrivals from "@/components/home/NewArrivals";
import OurStory from "@/components/home/OurStory";
import InstagramGrid from "@/components/home/InstagramGrid";

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      <Hero />
      <FeaturedCategories />
      <NewArrivals />
      <OurStory />
      <InstagramGrid />
    </div>
  );
}