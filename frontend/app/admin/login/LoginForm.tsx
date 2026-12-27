"use client";

import { FormButton, FormInput } from "../../../components/forms/controls";
import { useActionState } from "react";
import { signIn } from "../actions";
import styles from "../admin.module.css";

export default function LoginForm() {
  const [state, action, pending] = useActionState(signIn, { error: "" });
  return (
    <form action={action} noValidate className={styles.loginForm}>
      <label>
        Пароль редакції
        <FormInput type="password" name="password" autoComplete="current-password" required maxLength={512} />
      </label>
      {state.error && <p role="alert">{state.error}</p>}
      <FormButton tone="primary" type="submit" disabled={pending}>Увійти</FormButton>
    </form>
  );
}
