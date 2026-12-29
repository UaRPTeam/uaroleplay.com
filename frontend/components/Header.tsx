"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { telegramChannel } from "../community";
import Brand from "./Brand";
import MobileMenu from "./MobileMenu";

const navigation = [
  { href: "/about", label: "Що таке ТРІ?" },
  { href: "/catalog", label: "Каталог" },
  { href: "/post", label: "Блог" },
  { href: "/gm-guide", label: "Путівник майстра" },
];

export default function Header() {
  const pathname = usePathname();

  function current(href: string): "page" | "location" | undefined {
    if (pathname === href) return "page";
    if (pathname.startsWith(`${href}/`)) return "location";
  }

  const mobileLinks = [
    { href: "/", label: "Головна" },
    ...navigation,
    { href: "/join", label: "Приєднатись" },
    { href: "/contacts", label: "Контакти" },
  ].map((link) => ({ ...link, current: current(link.href) }));

  return (
    <header className="site-header">
      <div className="site-shell site-header-inner">
        <Brand />
        <nav aria-label="Основна навігація" className="site-nav">
          {navigation.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <a className="site-telegram" href={telegramChannel}>
          Telegram <ArrowUpRight aria-hidden="true" />
        </a>
        <MobileMenu links={mobileLinks} />
      </div>
    </header>
  );
}
