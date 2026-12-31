import { ArrowLeft, Compass } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./StatusScreen.module.css";

const screens = {
  missing: {
    code: "404",
    title: "Загубилися на мапі",
    description: "За цією адресою немає сторінки. Повернися на головну або знайди нову рольову в каталозі.",
    image: "/images/mascots/lost-cartographer.webp",
    back: { href: "/", label: "На головну" },
  },
  failure: {
    code: "500",
    title: "Щось пішло не так",
    description: "Під час завантаження цієї сторінки сталася помилка. Спробуй ще раз або повернися на головну.",
    image: "/images/mascots/lantern-keeper.webp",
    back: { href: "/", label: "На головну" },
  },
  editorial: {
    code: "Редакція UaRP",
    title: "Не вдалося відкрити редакцію",
    description: "Палітурник розплутує нитки. Спробуйте завантажити сторінку ще раз або поверніться до входу.",
    image: "/images/mascots/editorial-bookbinder.webp",
    back: { href: "/admin/login", label: "До сторінки входу" },
  },
};

export default function StatusScreen({ kind, action }: {
  kind: keyof typeof screens;
  action?: ReactNode;
}) {
  const screen = screens[kind];

  return (
    <section className={styles.screen} data-kind={kind} aria-labelledby="status-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.code}>{screen.code}</p>
          <h1 id="status-title">{screen.title}</h1>
          <p className={styles.description}>{screen.description}</p>
          <div className={styles.actions}>
            {action ?? (
              <Link className={styles.primary} href="/catalog">
                <Compass aria-hidden="true" /> До каталогу
              </Link>
            )}
            <Link className={styles.secondary} href={screen.back.href}>
              <ArrowLeft aria-hidden="true" /> {screen.back.label}
            </Link>
          </div>
        </div>
        <div className={styles.art}>
          <Image src={screen.image} alt="" width={800} height={800} loading="eager" unoptimized />
        </div>
      </div>
    </section>
  );
}
