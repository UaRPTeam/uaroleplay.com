import { ArrowDown, ArrowRight, ArrowUp, BookOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import StoryHero from "../../components/StoryHero";
import StoryReveal from "../../components/StoryReveal";
import { publicPageMetadata } from "../../lib/site-metadata";
import { chapters } from "./chapters";
import styles from "./guide.module.css";

const title = "Путівник майстра";
const description = "Вісім порад для майстра текстової рольової гри — від центральної ідеї до ведення сцен і нотаток.";

export const metadata = publicPageMetadata({
  path: "/gm-guide",
  title: `${title} | UaRP`,
  description,
});

export default function GameMasterGuide() {
  return (
    <div className={`story-page ${styles.guide}`}>
      <StoryHero artwork="/images/gm-guide/hero-v2.webp" title={title} intro={description}>
        <a className="story-button" href="#guide-contents">
          <BookOpen aria-hidden="true" /> До змісту <ArrowDown aria-hidden="true" />
        </a>
      </StoryHero>

      <div className="story-frame">
        <nav id="guide-contents" aria-labelledby="guide-contents-title" className={styles.contents}>
          <h2 id="guide-contents-title" className="story-title">Зміст</h2>
          <ol>
            {chapters.map(({ id, shortTitle }, index) => (
              <li key={id}>
                <a href={`#${id}`}>
                  <span className={styles.contentsNumber} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{shortTitle}</span>
                  <ArrowRight className={styles.contentsArrow} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <StoryReveal className={styles.chapters}>
          {chapters.map(({ id, title, paragraphs }) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`} className={styles.chapter}>
              <div className={styles.copy}>
                <h2 className="story-title" id={`${id}-title`}>{title}</h2>
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <div className={styles.art} data-story-reveal="art">
                <Image src={`/images/gm-guide/${id}.webp`} width={600} height={600}
                  alt="" sizes="(max-width: 700px) 250px, (max-width: 980px) 40vw, 360px" />
              </div>
            </section>
          ))}
        </StoryReveal>

        <div className={styles.end}>
          <Link className="story-inline-link" href="/tips">Усі поради UaRP</Link>
          <a className="story-inline-link" href="#guide-contents">До змісту <ArrowUp aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  );
}
