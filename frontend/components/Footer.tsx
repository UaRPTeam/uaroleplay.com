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
          <Link href="/post">Блог</Link>
          <a href={telegramChannel}>Telegram <span aria-hidden="true">↗</span></a>
        </nav>
      </div>
    </footer>
  );
}
