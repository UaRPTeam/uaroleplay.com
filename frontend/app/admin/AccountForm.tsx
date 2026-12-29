"use client";

import { useActionState } from "react";
import { FormButton, FormCheckbox, FormInput } from "../../components/forms/controls";
import { saveEditor } from "./account-actions";
import styles from "./admin.module.css";

export function AccountForm({ account }: { account?: { id: string; email: string; active: boolean } }) {
  const [state, action, pending] = useActionState(saveEditor.bind(null, account?.id ?? null), { error: "" });
  return (
    <form action={action} className={`${styles.panel} ${styles.accountForm}`}>
      <label>
        Електронна пошта
        <FormInput name="email" type="email" autoComplete="off" defaultValue={account?.email} required maxLength={254} />
      </label>
      <label>
        {account ? "Новий пароль" : "Пароль"}
        <FormInput name="password" type="password" autoComplete="new-password" minLength={14} maxLength={512}
          required={!account} aria-describedby="account-password-note" />
      </label>
      <p id="account-password-note" className={styles.hint}>
        {account ? "Залиште поле порожнім, щоб зберегти поточний пароль." : "Щонайменше 14 символів."}
      </p>
      <FormCheckbox name="active" value="yes" defaultChecked={account?.active ?? true}>Активний обліковий запис</FormCheckbox>
      {state.error && <p role="alert">{state.error}</p>}
      <FormButton type="submit" tone="primary" disabled={pending}>{account ? "Зберегти" : "Створити редактора"}</FormButton>
    </form>
  );
}
