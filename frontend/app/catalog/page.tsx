import { FormButton, FormInput } from "../../components/forms/controls";
import FormSelect from "../../components/forms/FormSelect";
import { ArrowDown, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import EditorialByline from "../../components/EditorialByline";
import MascotArt from "../../components/MascotArt";
import StoryHero, { storyArt } from "../../components/StoryHero";
import StoryReveal from "../../components/StoryReveal";
import { telegramChannel } from "../../community";
import { ageLimits, genres, platforms, recruitmentLabels, searchGroups, type Group } from "./groups";
import styles from "./catalog.module.css";
import { listPublicGroups } from "../../lib/catalog-data";
import { publicPageMetadata } from "../../lib/site-metadata";

export const dynamic = "force-dynamic";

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
        {group.credit && <p className={styles.attribution}><EditorialByline credit={group.credit} /></p>}
        <div className={styles.actions}>
          <a href={group.communityUrl} className={styles.primary}>
            Спільнота в {platforms[group.platform]} <ArrowUpRight aria-hidden="true" />
            <span className="sr-only">, {group.name}</span>
          </a>
          {group.source && (
            <Link href={group.source} className={styles.textLink}>
              Про гру <ArrowRight aria-hidden="true" /><span className="sr-only">, {group.name}</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default async function CatalogPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [groups, params] = await Promise.all([listPublicGroups(), searchParams]);
  const { q, genre, platform, age, matches, filtered } = searchGroups(groups, params);
  const quantity = groupLabels[plurals.select(matches.length) as keyof typeof groupLabels];

  return (
    <div className="story-page">
      <StoryHero animate={!filtered} artwork={storyArt.atlas} title="Каталог рольових груп"
        intro="Знайди спільноту для текстової гри українською. Обирай за жанром, платформою та віком.">
        <a href="#catalog-results" className="story-button story-button--outline">До пошуку ігор <ArrowDown aria-hidden="true" /></a>
      </StoryHero>
      <StoryReveal className="story-frame story-body">
        <section aria-labelledby="catalog-results-title" id="catalog-results" className={styles.directory}>
          <div className="story-illustrated-heading">
            <h2 className="story-title" id="catalog-results-title">Пошук рольових груп</h2>
            <MascotArt name="map" />
          </div>
          <form key={JSON.stringify([q, genre, platform, age])} action="/catalog" method="get"
            className={styles.filters} role="search" aria-label="Пошук рольових груп">
            <label className={styles.field}>
              Пошук
              <FormInput type="search" name="q" defaultValue={q} maxLength={100} placeholder="Назва або опис гри" />
            </label>
            <FormSelect name="genre" label="Жанр" initialValue={genre} options={genres} />
            <FormSelect name="platform" label="Платформа" initialValue={platform} options={platforms} />
            <FormSelect name="age" label="Вікове обмеження" initialValue={age} options={ageLimits} />
            <FormButton type="submit" tone="primary"><Search aria-hidden="true" /> Знайти групи</FormButton>
          </form>

          <div className={styles.resultHeader}>
            <p>Знайдено {matches.length} {quantity}</p>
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

        <section className={`story-illustrated-callout ${styles.submit}`} aria-labelledby="catalog-submit-title">
          <div>
            <h2 id="catalog-submit-title" data-story-reveal="rise">Організовуєш рольову гру?</h2>
            <p>Відкрий канал UaRP, прочитай правила в закріпленому дописі й подай анкету групи.</p>
            <a href={telegramChannel} className={styles.primary}>Відкрити канал UaRP <ArrowUpRight aria-hidden="true" /></a>
          </div>
          <MascotArt name="lantern" variant="banner" />
        </section>
      </StoryReveal>
    </div>
  );
}
