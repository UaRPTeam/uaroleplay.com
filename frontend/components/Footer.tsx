import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Brand from "./Brand";
import { telegramChannel } from "../community";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-shell site-footer-inner">
        <Brand />
        <p>Спільнота українськомовних текстових рольових ігор</p>
        <nav aria-label="Посилання спільноти">
          <Link href="/catalog">Каталог</Link>
          <Link href="/post">Блог</Link>
          <Link href="/gm-guide">Путівник майстра</Link>
          <Link href="/join">Приєднатись</Link>
          <Link href="/contacts">Контакти</Link>
          <a href={telegramChannel}>Telegram <ArrowUpRight aria-hidden="true" /></a>
        </nav>
      </div>
    </footer>
  );
}
