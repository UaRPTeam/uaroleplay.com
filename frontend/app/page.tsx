import Image from "next/image";
import Link from "next/link";
import RoleplayScene from "../components/RoleplayScene";
import { telegramChannel } from "../community";
import styles from "./home.module.css";

export default function Home() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.intro}>
          <p className={styles.kicker}>Текстові рольові ігри українською</p>
          <h1 id="home-title">Історії, які пишемо разом.</h1>
          <p className={styles.lead}>
            Вигадуй персонажів, розігруй сцени в чаті та знаходь людей,
            з якими захочеться написати наступний хід.
          </p>
          <div className={styles.actions}>
            <a className={styles.primary} href={telegramChannel}>
              Знайти співролів <span aria-hidden="true">↗</span>
            </a>
            <a className={styles.secondary} href="#try-roleplay">
              Спробувати хід <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <div className={styles.art}>
          <Image
            src="/images/hero.jpeg"
            alt="Котик і жабка на сторінці зошита"
            fill
            preload
            sizes="(max-width: 760px) 94vw, (max-width: 1200px) 50vw, 610px"
            className={styles.heroImage}
          />
        </div>
      </section>

      <section className={styles.play} id="try-roleplay" aria-labelledby="play-title">
        <div className={styles.explainer}>
          <h2 id="play-title">Як грати словами?</h2>
          <p>
            У текстовій рольовій кожен пише за свого персонажа. Ти описуєш його
            дії й репліки, а співгравці підхоплюють сцену своїми ходами.
          </p>
          <p>У цій сцені ти граєш за Міру. Обери, що вона зробить.</p>
          <Link href="/about" className={styles.textLink}>
            Докладніше про текстові рольові <span aria-hidden="true">→</span>
          </Link>
        </div>
        <RoleplayScene />
      </section>

      <section className={styles.next} aria-labelledby="next-title">
        <div>
          <h2 id="next-title">Готові зіграти разом?</h2>
          <p>У Telegram можна знайти співгравців і рольові групи. Правила подачі анкети є в закріпленому дописі каналу.</p>
          <a className={styles.textLink} href={telegramChannel}>
            Відкрити канал UaRP <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div>
          <h2>Поради для гравців</h2>
          <p>Зазирни в блог UaRP за матеріалами про текстові рольові ігри.</p>
          <Link className={styles.textLink} href="/post">
            Читати блог <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
