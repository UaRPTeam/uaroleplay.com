import type { AdminRole } from "./admin-permissions";

export type EditorialCredit = {
  role: AdminRole;
  name: string | null;
};

export const editorialRoles = {
  superadmin: { title: "Суперадмін", description: "Видає доступи. Ключ від усього завеликий для кишені." },
  admin: { title: "Адмін", description: "Тримає каталог у порядку. Шухляду «Різне» чіпати заборонено." },
  moderator: { title: "Модератор", description: "Гасить суперечки до того, як вони стануть сюжетною аркою." },
  blogger: { title: "Блогер", description: "Пише статті. На кожну готову має ще сім чернеток." },
} satisfies Record<AdminRole, { title: string; description: string }>;
