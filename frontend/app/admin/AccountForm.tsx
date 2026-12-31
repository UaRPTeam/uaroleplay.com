"use client";

import { useActionState, useState } from "react";
import { FormButton, FormCheckbox, FormInput } from "../../components/forms/controls";
import { adminRoles, type AdminRole } from "../../lib/admin-permissions";
import { editorialRoles } from "../../lib/editorial-roles";
import { saveAccount } from "./account-actions";
import styles from "./admin.module.css";

export function AccountForm({ account, ownAccount = false }: {
  account?: { id: string; email: string; display_name: string | null; role: AdminRole; active: boolean };
  ownAccount?: boolean;
}) {
  const [state, action, pending] = useActionState(saveAccount.bind(null, account?.id ?? null), { error: "" });
  const [email, setEmail] = useState(account?.email ?? "");
  const [displayName, setDisplayName] = useState(account?.display_name ?? "");
  const [role, setRole] = useState<string>(account?.role ?? "blogger");
  const [active, setActive] = useState(account?.active ?? true);
  return (
    <form action={action} className={`${styles.panel} ${styles.accountForm}`}>
      <label>
        Електронна пошта
        <FormInput name="email" type="email" autoComplete="off" value={email} required maxLength={254}
          onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        Публічне ім’я
        <FormInput name="displayName" value={displayName} maxLength={80}
          onChange={(event) => setDisplayName(event.target.value)} aria-describedby="account-display-note" />
      </label>
      <p id="account-display-note" className={styles.hint}>Необов’язкове. З’являється біля ролі в нових матеріалах.</p>
      <label className={styles.formField}>
        Роль
        <select name="role" value={role} disabled={ownAccount} onChange={(event) => setRole(event.target.value)}>
          {adminRoles.map((option) => <option value={option} key={option}>{editorialRoles[option].title}</option>)}
        </select>
      </label>
      <label>
        {account ? "Новий пароль" : "Пароль"}
        <FormInput id="account-password" name="password" type="password" autoComplete="new-password" minLength={14} maxLength={512}
          required={!account} aria-describedby="account-password-note" />
      </label>
      <p id="account-password-note" className={styles.hint}>
        {account ? "Залиште поле порожнім, щоб зберегти пароль. Після збереження потрібно буде увійти знову." : "Щонайменше 14 символів."}
      </p>
      {ownAccount ? (
        <label>
          Поточний пароль
          <FormInput name="currentPassword" type="password" autoComplete="current-password" required maxLength={512} />
        </label>
      ) : (
        <FormCheckbox name="active" value="yes" checked={active} onChange={(event) => setActive(event.target.checked)}>
          Активний обліковий запис
        </FormCheckbox>
      )}
      {state.error && <p role="alert">{state.error}</p>}
      <FormButton type="submit" tone="primary" disabled={pending}>{account ? "Зберегти" : "Створити користувача"}</FormButton>
    </form>
  );
}
