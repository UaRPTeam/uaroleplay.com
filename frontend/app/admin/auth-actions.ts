"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { endAdminSession, startAdminSession } from "../../lib/admin-auth";
import type { ActionResult } from "./actions";

export async function signIn(_: ActionResult, form: FormData): Promise<ActionResult> {
  const rawEmail = form.get("email");
  const email = z.email().max(254).safeParse(typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : rawEmail);
  const password = form.get("password");
  const invalidCredentials = { error: "Не вдалося увійти. Перевірте адресу й пароль або спробуйте пізніше." };
  if (!email.success || typeof password !== "string" || !password || password.length > 512) {
    return invalidCredentials;
  }

  try {
    if (!await startAdminSession(email.data, password)) return invalidCredentials;
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code;
    console.error("Admin sign-in failed", {
      code: typeof code === "string" && /^[A-Z0-9_]+$/.test(code) ? code : undefined,
      type: error instanceof Error ? error.name : "UnknownError",
    });
    return { error: "Вхід тимчасово недоступний. Спробуйте ще раз пізніше." };
  }

  redirect("/admin/overview");
}

export async function signOut() {
  await endAdminSession();
  redirect("/admin/login");
}
