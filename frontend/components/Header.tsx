"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { telegramChannel } from "../community";
import Brand from "./Brand";

const navigation = [
  { href: "/about", label: "Що таке ТРІ?" },
  { href: "/catalog", label: "Каталог" },
  { href: "/post", label: "Блог" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="site-shell site-header-inner">
        <Brand />
        <nav aria-label="Основна навігація" className="site-nav">
          {navigation.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={
                pathname === href ? "page" :
                pathname.startsWith(`${href}/`) ? "location" : undefined
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        <a className="site-telegram" href={telegramChannel}>
          Telegram <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
