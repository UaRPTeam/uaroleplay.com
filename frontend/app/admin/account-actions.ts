"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { endAdminSession, requireAdmin } from "../../lib/admin-auth";
import { writeAdminAccount } from "../../lib/admin-accounts";
import { adminRoles } from "../../lib/admin-permissions";
import { hashAdminPassword } from "../../lib/admin-password.mjs";
import type { ActionResult } from "./actions";

export async function saveAccount(id: string | null, _: ActionResult, form: FormData): Promise<ActionResult> {
  const admin = await requireAdmin("manageAccounts");

  if (id !== null && !z.uuid().safeParse(id).success) return { error: "Обліковий запис не знайдено." };
  const ownAccount = id === admin.id;
  const currentPassword = ownAccount ? form.get("currentPassword") : null;
  if (ownAccount && (typeof currentPassword !== "string" || !currentPassword || currentPassword.length > 512)) {
    return { error: "Введіть поточний пароль, щоб зберегти зміни." };
  }
  const rawEmail = form.get("email");
  const email = z.email().max(254).safeParse(typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : rawEmail);
  if (!email.success) return { error: "Введіть коректну адресу електронної пошти." };

  const role = z.enum(adminRoles).safeParse(ownAccount ? admin.role : form.get("role"));
  if (!role.success) return { error: "Оберіть роль зі списку." };
  const displayName = z.string().trim().max(80).safeParse(form.get("displayName"));
  if (!displayName.success) return { error: "Публічне ім’я має містити до 80 символів." };

  const password = form.get("password");
  if (typeof password !== "string" || password.length > 512 || ((id === null || password) && password.length < 14)) {
    return { error: "Пароль має містити від 14 до 512 символів." };
  }

  const active = ownAccount || form.get("active") === "yes";
  const passwordHash = password ? await hashAdminPassword(password) : null;

  try {
    if (!await writeAdminAccount(admin.id, id, {
      email: email.data, role: role.data, displayName: displayName.data || null, active, passwordHash,
      currentPassword: typeof currentPassword === "string" ? currentPassword : undefined,
    })) {
      return { error: ownAccount ? "Не вдалося підтвердити поточний пароль." : "Цей обліковий запис не можна змінити через панель." };
    }
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "23505") {
      return { error: "Обліковий запис із такою адресою вже існує." };
    }
    throw error;
  }

  if (ownAccount) {
    await endAdminSession();
    redirect("/admin/login?accountUpdated=1");
  }
  redirect("/admin/accounts?saved=1");
}
