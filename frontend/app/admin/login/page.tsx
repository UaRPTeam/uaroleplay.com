import { redirect } from "next/navigation";
import { adminConfigured, getAdminSession } from "../../../lib/admin-auth";
import LoginForm from "./LoginForm";
import styles from "../admin.module.css";

export default async function LoginPage() {
  if (await getAdminSession()) redirect("/admin/overview");

  return (
    <section className={styles.login}>
      <h1>Вхід до редакції</h1>
      {adminConfigured() ? <LoginForm /> : <p>Вхід редакції ще не налаштовано.</p>}
    </section>
  );
}
