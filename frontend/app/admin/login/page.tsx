import { redirect } from "next/navigation";
import { adminConfigured, hasAdminSession } from "../../../lib/admin-auth";
import LoginForm from "./LoginForm";
import styles from "../admin.module.css";

export default async function LoginPage() {
  if (await hasAdminSession()) redirect("/admin/posts");

  return (
    <section className={styles.login}>
      <h1>Вхід до редакції</h1>
      {adminConfigured() ? <LoginForm /> : <p>Вхід редакції ще не налаштовано.</p>}
    </section>
  );
}
