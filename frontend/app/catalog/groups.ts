import type { PostImage } from "../../lib/blog-types";
import type { EditorialCredit } from "../../lib/editorial-roles";

export const genres = {
  fantasy: "Фентезі",
  "science-fiction": "Наукова фантастика",
  contemporary: "Сучасність",
  historical: "Історичний",
  horror: "Горор",
} as const;

export const platforms = {
  telegram: "Telegram",
  discord: "Discord",
  forum: "Форум",
} as const;

export const ageLimits = {
  "all-ages": "Без обмежень",
  "13-plus": "13+",
  "16-plus": "16+",
  "18-plus": "18+",
  unknown: "Не вказано",
} as const;

type Genre = keyof typeof genres;
type Platform = keyof typeof platforms;
type AgeLimit = keyof typeof ageLimits;

export type GroupDetails = {
  credit?: EditorialCredit;
  name: string;
  description: string;
  genres: Genre[];
  platform: Platform;
  ageLimit: AgeLimit;
  recruitment: "open" | "closed" | "unknown";
  cover: PostImage | null;
  source: string | null;
  communityUrl: string;
};

export type Group = GroupDetails & { id: string };

export const recruitmentLabels: Record<GroupDetails["recruitment"], string> = {
  open: "Набір відкрито",
  closed: "Набір закрито",
  unknown: "Статус набору уточнюйте в спільноті",
};

export const fallbackGroups: Group[] = [
  {
    id: "veloriya",
    name: "Велорія",
    description: "Фентезійна рольова у світі двох материків. Тут магічні королівства сусідять з імперією, що зробила ставку на технології.",
    genres: ["fantasy"],
    platform: "telegram",
    ageLimit: "unknown",
    recruitment: "unknown",
    cover: {
      url: "/images/posts/e36fe10bd48b9787a47d080e605b12de29228991-1024x1024.jpg",
      alt: null,
      dimensions: { width: 1024, height: 1024 },
    },
    source: "/post/veloriya",
    communityUrl: "https://t.me/rpveloria",
  },
];

type SearchParams = Record<string, string | string[] | undefined>;

function option<Key extends string>(value: SearchParams[string], options: Record<Key, string>): Key | "" {
  return typeof value === "string" && Object.hasOwn(options, value) ? value as Key : "";
}

function searchText(value: string) {
  return value.normalize("NFC").toLocaleLowerCase("uk-UA").replace(/[’ʼ`]/gu, "'");
}

export function searchGroups(groups: Group[], params: SearchParams) {
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const genre = option(params.genre, genres);
  const platform = option(params.platform, platforms);
  const age = option(params.age, ageLimits);
  const words = searchText(q).split(/\s+/u).filter(Boolean);

  const matches = groups.filter((group) => {
    if (genre && !group.genres.includes(genre)) return false;
    if (platform && group.platform !== platform) return false;
    if (age && group.ageLimit !== age) return false;

    const text = searchText(`${group.name} ${group.description} ${group.genres.map((key) => genres[key]).join(" ")} ${platforms[group.platform]}`);
    return words.every((word) => text.includes(word));
  });

  return { q, genre, platform, age, matches, filtered: Boolean(q || genre || platform || age) };
}
