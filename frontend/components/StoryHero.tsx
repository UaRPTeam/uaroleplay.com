import Image from "next/image";
import type { ReactNode } from "react";

export const storyArt = {
  harbor: "/images/story/moonlit-harbor.webp",
  bookshop: "/images/story/midnight-bookshop.webp",
  grotto: "/images/story/storytelling-grotto.webp",
  atlas: "/images/story/living-atlas.webp",
  journal: "/images/story/candlelit-journal.webp",
} as const;

export default function StoryHero({
  artwork, artworkAlt = "", title, intro, label, details, children, animate = true,
}: {
  artwork: string;
  artworkAlt?: string;
  title: string;
  intro?: string;
  label?: string;
  details?: ReactNode;
  children?: ReactNode;
  animate?: boolean;
}) {
  return (
    <header className="story-hero" data-story-entrance={animate ? "" : undefined}>
      <div className="story-hero__backdrop">
        <Image src={artwork} fill sizes="100vw" alt={artworkAlt} preload className="story-hero__art" />
      </div>
      <div className="story-frame story-hero__inner">
        <div className="story-hero__copy">
          {label && <p className="story-hero__label">{label}</p>}
          <h1>{title}</h1>
          {intro && <p className="story-hero__intro">{intro}</p>}
          {details}
          {children && <div className="story-actions">{children}</div>}
        </div>
      </div>
    </header>
  );
}
