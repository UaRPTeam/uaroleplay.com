"use client";

import Link from "next/link";
import { FormButton } from "../../components/forms/controls";
import styles from "./admin.module.css";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <section className={styles.login} role="alert">
      <h1>Не вдалося відкрити редакцію</h1>
      <p>Спробуйте ще раз або поверніться до сторінки входу.</p>
      <FormButton type="button" tone="primary" onClick={reset}>Спробувати ще раз</FormButton>
      <Link className={styles.textLink} href="/admin/login">До сторінки входу</Link>
    </section>
  );
}
