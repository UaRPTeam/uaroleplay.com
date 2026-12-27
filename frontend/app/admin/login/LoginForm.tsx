"use client";

import { useActionState } from "react";
import { signIn } from "../actions";
import styles from "../admin.module.css";

export default function LoginForm() {
  const [state, action, pending] = useActionState(signIn, { error: "" });
  return (
    <form action={action} className={styles.loginForm}>
      <label>
        Пароль редакції
        <input type="password" name="password" autoComplete="current-password" required maxLength={512} />
      </label>
      {state.error && <p role="alert">{state.error}</p>}
      <button className={styles.primary} type="submit" disabled={pending}>Увійти</button>
    </form>
  );
}
