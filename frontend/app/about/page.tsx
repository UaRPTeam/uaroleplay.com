import { Disclosure } from "../../components/forms/controls";
import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import MascotArt from "../../components/MascotArt";
import RoleplayScene from "../../components/RoleplayScene";
import StoryHero, { storyArt } from "../../components/StoryHero";
import StoryReveal from "../../components/StoryReveal";
import styles from "../community-pages.module.css";
import { publicPageMetadata } from "../../lib/site-metadata";

export const metadata = publicPageMetadata({
  path: "/about",
  title: "Що таке текстові рольові ігри? | UaRP",
  description: "Як працюють текстові рольові ігри, що таке хід і як почати грати українською.",
});

const fundamentals = [
  { mascot: "character", title: "Твій персонаж", copy: "Вигадай героя й вирішуй, як він говорить, чого прагне та як реагує на події." },
  { mascot: "quill", title: "Твій хід", copy: "Опиши репліку, дію чи думку персонажа. Одного короткого абзацу може бути достатньо." },
  { mascot: "friends", title: "Спільна сцена", copy: "Співгравці відповідають за своїх персонажів. Наступні ходи разом змінюють перебіг історії." },
] as const;

const questions = [
  { question: "Чи потрібен досвід?", answer: "Можна почати з короткої сцени. Запитай співгравців, якого темпу й обсягу ходів вони очікують." },
  { question: "Де грають?", answer: "Грати можна в приватному чаті зі співролом або в групі зі своїм світом і правилами." },
  { question: "Про що домовитися перед грою?", answer: "Узгодьте жанр, темп відповідей і теми, яких варто уникати. Залишайте одне одному можливість вирішувати, що роблять ваші персонажі." },
];

export default function AboutPage() {
  return (
    <div className="story-page">
      <StoryHero artwork={storyArt.grotto} title="Що таке текстова рольова?"
        intro="Це спільна історія, яку ви пишете від імені своїх персонажів, хід за ходом.">
        <a className="story-button story-button--outline" href="#roleplay-example">
          Побачити приклад <ArrowDown aria-hidden="true" />
        </a>
      </StoryHero>
      <StoryReveal className="story-frame story-body">
        <section aria-labelledby="fundamentals">
          <h2 className="story-title" id="fundamentals" data-story-reveal="rise">Як це працює</h2>
          <div className={styles.fundamentals}>
            {fundamentals.map(({ mascot, title, copy }) => (
              <section key={title} data-story-reveal="art">
                <MascotArt name={mascot} variant="tile" />
                <h3>{title}</h3>
                <p>{copy}</p>
              </section>
            ))}
          </div>
        </section>

        <section className={styles.example} id="roleplay-example" aria-labelledby="example-title">
          <div>
            <div className="story-illustrated-heading">
              <h2 className="story-title" id="example-title" data-story-reveal="rise">Одна сцена.<br />Два співавтори.</h2>
              <MascotArt name="letter" />
            </div>
            <p className="story-lead">У книгарні Міра отримує дивного листа. Зроби хід за неї та подивись, як книгар відповість.</p>
          </div>
          <RoleplayScene />
        </section>

        <section className={styles.example} aria-labelledby="questions-title">
          <div className="story-illustrated-heading">
            <h2 className="story-title" id="questions-title" data-story-reveal="rise">Перед першою грою</h2>
            <MascotArt name="questions" />
          </div>
          <div className={styles.questions}>
            {questions.map(({ question, answer }) => (
              <Disclosure key={question} title={question}>
                <p>{answer}</p>
              </Disclosure>
            ))}
            <Link href="/catalog" className="story-inline-link">Знайти рольову групу <ArrowRight aria-hidden="true" /></Link>
          </div>
        </section>
      </StoryReveal>
    </div>
  );
}
