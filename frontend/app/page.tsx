import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Compass, Feather, MessagesSquare, Send, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import RoleplayScene from "../components/RoleplayScene";
import StoryHero, { storyArt } from "../components/StoryHero";
import StoryReveal from "../components/StoryReveal";
import { telegramChannel } from "../community";
import styles from "./home.module.css";

const destinations = [
  {
    href: "/catalog", image: storyArt.atlas, Icon: Compass,
    title: "Каталог рольових груп",
    description: "Обирай за жанром, платформою та віком. Знайди світ, у якому тобі захочеться грати.",
    action: "Переглянути групи",
  },
  {
    href: "/post", image: storyArt.journal, Icon: BookOpen,
    title: "Блог UaRP",
    description: "Читай про персонажів, ігрові формати й досвід українськомовних рольовиків.",
    action: "Читати блог",
  },
];

const steps = [
  { Icon: Users, title: "Знайди співгравців", description: "Обери групу в каталозі або пошукай співролів у Telegram." },
  { Icon: Feather, title: "Створи персонажа", description: "Вигадай, ким він є, чого хоче і що привело його в історію." },
  { Icon: MessagesSquare, title: "Напиши перший хід", description: "Опиши дію чи репліку персонажа й дай співавторам підхопити сцену." },
];

export default function Home() {
  return (
    <div className="story-page">
      <StoryHero
        artwork={storyArt.harbor}
        title="Історії, які пишемо разом"
        label="Текстові рольові ігри українською"
        intro="Вигадуй персонажів, розігруй сцени у чаті й знаходь людей, з якими захочеться написати наступний хід."
      >
        <Link href="/catalog" className="story-button"><Compass aria-hidden="true" /> Знайти рольову</Link>
        <a href="#try-roleplay" className="story-button story-button--outline">Спробувати хід <ArrowDown aria-hidden="true" /></a>
      </StoryHero>

      <StoryReveal className={`story-frame ${styles.sections}`}>
        <section className={styles.sceneSection} id="try-roleplay" aria-labelledby="play-title">
          <figure className={styles.sceneArt} data-story-reveal="art">
            <Image src={storyArt.bookshop} alt="Книгар-коториба передає Мірі запечатаний лист" fill
              sizes="(max-width: 760px) 92vw, 52vw" />
          </figure>
          <div className={styles.sceneCopy}>
            <h2 id="play-title" className="story-title" data-story-reveal="rise">Як грати словами?</h2>
            <p className="story-lead">Кожен пише за свого персонажа. Ти вирішуєш, що зробить Міра, а співавтор підхоплює сцену.</p>
            <RoleplayScene />
          </div>
        </section>

        <section aria-labelledby="destinations-title">
          <h2 id="destinations-title" className="story-title" data-story-reveal="rise">Знайди свою наступну історію</h2>
          <div className={styles.destinations}>
            {destinations.map(({ href, image, Icon, title, description, action }) => (
              <article key={href} className={styles.destination} data-story-reveal="art">
                <Image src={image} fill alt="" sizes="(max-width: 680px) 92vw, 50vw" />
                <div className={styles.destinationBody}>
                  <Icon className={styles.destinationIcon} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <Link href={href} className="story-inline-link">{action} <ArrowRight aria-hidden="true" /></Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="start-title">
          <div className={styles.stepsHeading}>
            <h2 id="start-title" className="story-title" data-story-reveal="rise">З чого почати</h2>
            <Link href="/about" className="story-inline-link">Докладніше про текстові рольові <ArrowRight aria-hidden="true" /></Link>
          </div>
          <ol className={styles.steps}>
            {steps.map(({ Icon, title, description }) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.community} aria-labelledby="community-title">
          <div>
            <h2 id="community-title" className="story-title" data-story-reveal="rise">Шукаєш співролів?</h2>
            <p>У Telegram UaRP можна подати анкету, знайти співгравців або запросити людей у свою рольову.</p>
          </div>
          <a className="story-button" href={telegramChannel}><Send aria-hidden="true" /> Відкрити канал UaRP <ArrowUpRight aria-hidden="true" /></a>
        </section>
      </StoryReveal>
    </div>
  );
}
