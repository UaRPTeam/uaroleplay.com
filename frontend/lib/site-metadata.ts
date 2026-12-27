import type { Metadata } from "next";

const siteName = "UaRP";
const siteDescription = "Дізнайся, як грати в текстові рольові, і знайди співгравців у спільноті UaRP.";
const socialImage = {
  url: "/images/uarp-og.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Дві котириби пливуть у човні до світу, що відкривається зі сторінок книги.",
};

export function publicPageMetadata({
  path,
  title,
  description = siteDescription,
  type = "website",
}: {
  path: string;
  title: string;
  description?: string;
  type?: "website" | "article";
}): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: path,
      siteName,
      locale: "uk_UA",
      type,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}
