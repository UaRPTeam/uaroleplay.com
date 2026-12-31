"use client";

import { LayoutDashboard, Map, Newspaper, Plus, UsersRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { hasAdminPermission, type AdminPermission, type AdminRole } from "../../lib/admin-permissions";
import styles from "./admin.module.css";

const links = [
  { href: "/admin/overview", label: "Огляд", Icon: LayoutDashboard, permission: "viewOverview" },
  { href: "/admin/posts", label: "Усі статті", Icon: Newspaper, permission: "writePosts" },
  { href: "/admin/posts/new", label: "Нова стаття", Icon: Plus, permission: "writePosts" },
  { href: "/admin/catalog", label: "Каталог", Icon: Map, permission: "manageCatalog" },
  { href: "/admin/accounts", label: "Облікові записи", Icon: UsersRound, permission: "manageAccounts" },
] satisfies { href: string; label: string; Icon: LucideIcon; permission: AdminPermission }[];

export function AdminNav({ role }: { role: AdminRole }) {
  const pathname = usePathname();
  const visible = links.filter(({ permission }) => hasAdminPermission(role, permission));
  const active = [...visible].reverse().find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.href;

  return (
    <nav aria-label="Розділи редакції" className={styles.navigation}>
      {visible.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={active === href ? "page" : undefined}>
          <Icon aria-hidden="true" /> {href === "/admin/posts" && role === "blogger" ? "Мої статті" : label}
        </Link>
      ))}
    </nav>
  );
}
