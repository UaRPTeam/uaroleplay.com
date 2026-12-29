"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../../lib/admin-auth";
import { createEditor, updateEditor } from "../../lib/admin-accounts";
import { hashAdminPassword } from "../../lib/admin-password.mjs";
import type { ActionResult } from "./actions";

export async function saveEditor(id: string | null, _: ActionResult, form: FormData): Promise<ActionResult> {
  await requireAdmin("manageAccounts");

  if (id !== null && !z.uuid().safeParse(id).success) return { error: "Обліковий запис не знайдено." };
  const rawEmail = form.get("email");
  const email = z.email().max(254).safeParse(typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : rawEmail);
  if (!email.success) return { error: "Введіть коректну адресу електронної пошти." };

  const password = form.get("password");
  if (typeof password !== "string" || password.length > 512 || ((id === null || password) && password.length < 14)) {
    return { error: "Пароль має містити від 14 до 512 символів." };
  }

  const active = form.get("active") === "yes";
  const passwordHash = password ? await hashAdminPassword(password) : null;

  try {
    if (id === null) {
      if (passwordHash === null) return { error: "Введіть пароль редактора." };
      await createEditor(email.data, passwordHash, active);
    } else if (!await updateEditor(id, email.data, passwordHash, active)) {
      return { error: "Цей обліковий запис не можна змінити через панель." };
    }
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "23505") {
      return { error: "Обліковий запис із такою адресою вже існує." };
    }
    throw error;
  }

  redirect("/admin/accounts?saved=1");
}
