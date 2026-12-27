"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { telegramChannel } from "../community";
import Brand from "./Brand";
import styles from "./MobileMenu.module.css";

function MenuIcon() {
  return <span className={styles.icon} aria-hidden="true"><span /><span /><span /></span>;
}

export default function MobileMenu({ links }: {
  links: { href: string; label: string; current?: "page" | "location" }[];
}) {
  const [open, setOpen] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const desktop = window.matchMedia("(width > 760px)");
    const close = () => setOpen(false);
    const checkBreakpoint = () => {
      if (desktop.matches) close();
    };

    checkBreakpoint();
    desktop.addEventListener("change", checkBreakpoint);
    window.addEventListener("popstate", close);
    return () => {
      desktop.removeEventListener("change", checkBreakpoint);
      window.removeEventListener("popstate", close);
    };
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className={`${styles.button} ${styles.trigger}`} aria-label="Відкрити меню">
        <MenuIcon />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          className={styles.menu}
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            closeButton.current?.focus({ preventScroll: true });
          }}
        >
          <Dialog.Title className="sr-only">Меню сайту</Dialog.Title>
          <div className={`site-shell ${styles.top}`}>
            <Brand onNavigate={() => setOpen(false)} />
            <Dialog.Close ref={closeButton} className={`${styles.button} ${styles.close}`} aria-label="Закрити меню">
              <MenuIcon />
            </Dialog.Close>
          </div>
          <nav className={`site-shell ${styles.navigation}`} aria-label="Мобільна навігація">
            <ul>
              {links.map(({ href, label, current }, index) => (
                <li key={href} style={{ "--menu-index": index } as CSSProperties}>
                  <Link href={href} aria-current={current} onNavigate={() => setOpen(false)}>
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <a href={telegramChannel} className={styles.telegram} onClick={() => setOpen(false)}>
              Telegram <ArrowUpRight aria-hidden="true" size={17} />
            </a>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
