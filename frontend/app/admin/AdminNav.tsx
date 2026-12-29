"use client";

import { LayoutDashboard, Newspaper, Plus, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin.module.css";

const links = [
  { href: "/admin/overview", label: "Огляд", Icon: LayoutDashboard },
  { href: "/admin/posts", label: "Усі статті", Icon: Newspaper },
  { href: "/admin/posts/new", label: "Нова стаття", Icon: Plus },
  { href: "/admin/accounts", label: "Облікові записи", Icon: UsersRound },
];

export function AdminNav({ canManageAccounts }: { canManageAccounts: boolean }) {
  const pathname = usePathname();
  const visible = canManageAccounts ? links : links.slice(0, -1);
  const active = [...visible].reverse().find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.href;

  return (
    <nav aria-label="Розділи редакції" className={styles.navigation}>
      {visible.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={active === href ? "page" : undefined}>
          <Icon aria-hidden="true" /> {label}
        </Link>
      ))}
    </nav>
  );
}
