import { ArrowUpRight, Mail, Send } from "lucide-react";
import StoryHero, { storyArt } from "../../components/StoryHero";
import { telegramChannel } from "../../community";
import styles from "../community-pages.module.css";
import { publicPageMetadata } from "../../lib/site-metadata";

export const metadata = publicPageMetadata({
  path: "/contacts",
  title: "Контакти | UaRP",
  description: "Де знайти спільноту UaRP та як зв’язатися з редакцією.",
});

export default function ContactsPage() {
  return (
    <div className="story-page">
      <StoryHero artwork={storyArt.journal} title="Зв’язок із UaRP"
        intro="Шукаєш співролів, хочеш подати групу або маєш запитання про сайт? Ось де нас знайти." />
      <div className={`story-frame story-body ${styles.contacts}`}>
        <section>
          <Send aria-hidden="true" />
          <h2>Спільнота в Telegram</h2>
          <p>У каналі UaRP є анкети гравців і груп. Правила подачі шукай у закріпленому дописі.</p>
          <a href={telegramChannel} className="story-inline-link">Відкрити канал <ArrowUpRight aria-hidden="true" /></a>
        </section>
        <section>
          <Mail aria-hidden="true" />
          <h2>Лист до редакції</h2>
          <p>Для запитань щодо сайту, блогу чи співпраці.</p>
          <a href="mailto:info@uarp.blog" className="story-inline-link">info@uarp.blog</a>
        </section>
      </div>
    </div>
  );
}
