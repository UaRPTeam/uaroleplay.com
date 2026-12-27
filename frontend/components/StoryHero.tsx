import Image from "next/image";
import type { ReactNode } from "react";

export const storyArt = {
  harbor: "/images/story/moonlit-harbor.webp",
  bookshop: "/images/story/midnight-bookshop.webp",
  grotto: "/images/story/storytelling-grotto.webp",
  atlas: "/images/story/living-atlas.webp",
  journal: "/images/story/candlelit-journal.webp",
} as const;

export default function StoryHero({ artwork, title, intro, label, children, expansive = false }: {
  artwork: string;
  title: string;
  intro: string;
  label?: string;
  children?: ReactNode;
  expansive?: boolean;
}) {
  return (
    <header className={`story-hero${expansive ? " story-hero--expansive" : ""}`}>
      <div className="story-hero__backdrop">
        <Image src={artwork} fill sizes="100vw" alt="" preload className="story-hero__art" />
      </div>
      <div className="story-frame story-hero__inner">
        <div className="story-hero__copy">
          {label && <p className="story-hero__label">{label}</p>}
          <h1>{title}</h1>
          <p className="story-hero__intro">{intro}</p>
          {children && <div className="story-actions">{children}</div>}
        </div>
      </div>
    </header>
  );
}
