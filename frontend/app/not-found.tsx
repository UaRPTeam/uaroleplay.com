import { ArrowRight } from "lucide-react";
import Link from "next/link";
import StoryHero, { storyArt } from "../components/StoryHero";

export default function NotFound() {
  return (
    <div className="story-page">
      <StoryHero artwork={storyArt.atlas} title="Сторінку не знайдено"
        intro="Схоже, цієї сторінки вже немає або в адресі закралася помилка.">
        <Link href="/" className="story-button">На головну <ArrowRight aria-hidden="true" /></Link>
      </StoryHero>
    </div>
  );
}
