import { GuaranteeLine } from "./hero-section/guarantee-line";
import { HeroSlider } from "./hero-section/hero-slider";
import { MarkSlider } from "./hero-section/mark-slider";
import { Slide } from "../lib/site";

export default function HeroSection({ slides }: { slides: Slide[] }) {
    return (
        <div>
            <MarkSlider/>
            <HeroSlider slides={slides}/>
            <GuaranteeLine/>
        </div>
    )
}