import { ArrowDown, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import StoryHero, { storyArt } from "../../components/StoryHero";
import { telegramChannel } from "../../community";
import { ageLimits, genres, platforms, recruitmentLabels, searchGroups, type Group } from "./groups";
import styles from "./catalog.module.css";
import { publicPageMetadata } from "../../lib/site-metadata";

export const metadata = publicPageMetadata({
  path: "/catalog",
  title: "Каталог рольових груп | UaRP",
  description: "Знайди українськомовну текстову рольову групу за жанром, платформою та віковими обмеженнями.",
});

const plurals = new Intl.PluralRules("uk-UA");
const groupLabels = { one: "групу", few: "групи", many: "груп", other: "групи" } as const;

function GroupCard({ group }: { group: Group }) {
  const cover = group.cover;

  return (
    <article className={styles.card}>
      {cover?.url && cover.dimensions && (
        <div className={styles.cover}>
          <Image
            src={cover.url}
            alt={cover.alt ?? ""}
            width={cover.dimensions.width}
            height={cover.dimensions.height}
            sizes="(max-width: 640px) 90vw, 290px"
          />
        </div>
      )}
      <div className={styles.cardBody}>
        <ul className={styles.genres} aria-label="Жанри">
          {group.genres.map((genre) => <li key={genre}>{genres[genre]}</li>)}
        </ul>
        <h3>{group.name}</h3>
        <p className={styles.description}>{group.description}</p>
        <dl className={styles.details}>
          <div><dt>Платформа</dt><dd>{platforms[group.platform]}</dd></div>
          <div><dt>Вік</dt><dd>{ageLimits[group.ageLimit]}</dd></div>
        </dl>
        <p className={styles.recruitment}>{recruitmentLabels[group.recruitment]}</p>
        <div className={styles.actions}>
          <a href={group.communityUrl} className={styles.primary}>
            Спільнота в {platforms[group.platform]} <ArrowUpRight aria-hidden="true" />
            <span className="sr-only">, {group.name}</span>
          </a>
          <Link href={group.source} className={styles.textLink}>
            Про гру <ArrowRight aria-hidden="true" /><span className="sr-only">, {group.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function FilterSelect({ name, label, value, options }: {
  name: string;
  label: string;
  value: string;
  options: Record<string, string>;
}) {
  return (
    <label className={styles.field}>
      {label}
      <select name={name} defaultValue={value}>
        <option value="">Усі варіанти</option>
        {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>
  );
}

export default async function CatalogPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { q, genre, platform, age, matches, filtered } = searchGroups(await searchParams);
  const quantity = groupLabels[plurals.select(matches.length) as keyof typeof groupLabels];

  return (
    <div className="story-page">
      <StoryHero artwork={storyArt.atlas} title="Каталог рольових груп"
        intro="Знайди спільноту для текстової гри українською. Обирай за жанром, платформою та віком.">
        <a href="#catalog-results" className="story-button story-button--outline">До пошуку ігор <ArrowDown aria-hidden="true" /></a>
      </StoryHero>
      <div className="story-frame story-body">
        <section aria-labelledby="catalog-results-title" id="catalog-results" className={styles.directory}>
          <form action="/catalog" method="get" className={styles.filters} role="search" aria-label="Пошук рольових груп">
            <label className={styles.field}>
              Пошук
              <input type="search" name="q" defaultValue={q} maxLength={100} placeholder="Назва або опис гри" />
            </label>
            <FilterSelect name="genre" label="Жанр" value={genre} options={genres} />
            <FilterSelect name="platform" label="Платформа" value={platform} options={platforms} />
            <FilterSelect name="age" label="Вікове обмеження" value={age} options={ageLimits} />
            <button type="submit" className={styles.primary}><Search aria-hidden="true" /> Знайти групи</button>
          </form>

          <div className={styles.resultHeader}>
            <h2 id="catalog-results-title">Знайдено {matches.length} {quantity}</h2>
            {filtered && <Link href="/catalog" className={styles.textLink}>Скинути фільтри</Link>}
          </div>

          {matches.length ? (
            <ul className={styles.results} aria-labelledby="catalog-results-title">
              {matches.map((group) => <li key={group.id}><GroupCard group={group} /></li>)}
            </ul>
          ) : (
            <div className={styles.empty}>
              <h3>{filtered ? "За цими умовами груп не знайдено" : "Каталог ще порожній"}</h3>
              <p>{filtered ? "Спробуй інший запит або скинь фільтри." : "Оголошення про рольові ігри є в Telegram-каналі UaRP."}</p>
            </div>
          )}
        </section>

        <section className={styles.submit} aria-labelledby="catalog-submit-title">
          <div>
            <h2 id="catalog-submit-title">Організовуєш рольову гру?</h2>
            <p>Відкрий канал UaRP, прочитай правила в закріпленому дописі й подай анкету групи.</p>
          </div>
          <a href={telegramChannel} className={styles.primary}>Відкрити канал UaRP <ArrowUpRight aria-hidden="true" /></a>
        </section>
      </div>
    </div>
  );
}
