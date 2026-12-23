import { ArticleSlider } from "./components/article-slider";
import { ArticlesDivider } from "./components/articles-divider";
import { BestSellingSlider } from "./components/best-selling-slider";
import { CheapestSlider } from "./components/cheapest-slider";
import { DiscountSlider } from "./components/discount-slider";
import HeroSection from "./components/hero-section";
import { HexSection } from "./components/hex-section";
import { SetSlider } from "./components/set-slider";
import { SuggestedSlider } from "./components/suggested-slider";
import { TrendSlider } from "./components/trend-slider";
import { getSiteContent } from "./service/site-server";

export default async function Home() {
  const { slides } = await getSiteContent();
  return (
    <div>
      <HeroSection slides={slides}/>
      <DiscountSlider/>
      <HexSection/>
      <SuggestedSlider/>
      <BestSellingSlider/>
      <SetSlider/>
      <TrendSlider/>
      <CheapestSlider/>
      <ArticleSlider title="جدیدترین مقالات" intro={<ArticlesDivider/>}/>
      <ArticleSlider title="راهنمای خرید" tag="راهنمای خرید"/>
    </div>
  )
}