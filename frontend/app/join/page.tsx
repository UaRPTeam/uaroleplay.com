import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PortableText, type PortableTextBlock } from "@portabletext/react";
import { Disclosure } from "../../components/forms/controls";
import MascotArt from "../../components/MascotArt";
import StoryHero, { storyArt } from "../../components/StoryHero";
import { telegramChannel } from "../../community";
import faq from "../../data/community-faq.json";
import { publicPageMetadata } from "../../lib/site-metadata";
import styles from "../community-pages.module.css";

export const metadata = publicPageMetadata({
  path: "/join",
  title: "Приєднатись | UaRP",
  description: "Правила спільноти й анкети для пошуку співролів та учасників.",
});

export default function JoinPage() {
  return (
    <div className="story-page">
      <StoryHero artwork={storyArt.harbor} title="Приєднуйся до UaRP"
        intro="Знайди співролів, подай анкету або запроси людей до своєї гри.">
        <a className="story-button" href={telegramChannel}>
          Канал UaRP <ArrowUpRight aria-hidden="true" />
        </a>
        <a className="story-button story-button--outline" href="https://telegram.me/ukrroleplay_chat">
          Чат спільноти <ArrowUpRight aria-hidden="true" />
        </a>
      </StoryHero>
      <section className={`story-frame story-body ${styles.questions}`} aria-labelledby="join-faq">
        <div className="story-illustrated-heading">
          <h2 id="join-faq" className="story-title">Правила й анкети</h2>
          <MascotArt name="questions" />
        </div>
        <div>
          {faq.items.map((item) => (
            <Disclosure key={item._key} title={item.question}>
              <PortableText value={item.answer as PortableTextBlock[]} />
            </Disclosure>
          ))}
          <Link className="story-inline-link" href="/tips">Поради для старту</Link>
        </div>
      </section>
    </div>
  );
}
