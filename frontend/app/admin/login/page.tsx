import { redirect } from "next/navigation";
import EditorialPortrait from "../../../components/EditorialPortrait";
import { adminConfigured, getAdminSession } from "../../../lib/admin-auth";
import { adminRoles } from "../../../lib/admin-permissions";
import { editorialRoles } from "../../../lib/editorial-roles";
import LoginForm from "./LoginForm";
import adminStyles from "../admin.module.css";
import styles from "./login.module.css";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ accountUpdated?: string }> }) {
  if (await getAdminSession()) redirect("/admin/overview");
  const { accountUpdated } = await searchParams;

  return (
    <div className={styles.entry}>
      <div className={styles.layout}>
        <section aria-labelledby="editorial-login" className={`${adminStyles.login} ${styles.door}`}>
          <h1 id="editorial-login">Вхід до редакції</h1>
          {accountUpdated === "1" && <p role="status">Обліковий запис оновлено. Увійдіть із збереженими даними.</p>}
          {adminConfigured() ? <LoginForm /> : <p>Вхід редакції ще не налаштовано.</p>}
        </section>

        <section aria-labelledby="editorial-team" className={styles.roster}>
          <h2 id="editorial-team">Котириби редакції</h2>
          <ul className={styles.team}>
            {adminRoles.map((role) => (
              <li key={role} className={styles.character}>
                <div className={styles.portrait}>
                  <EditorialPortrait role={role} size={384} sizes="(max-width: 480px) 120px, 176px" />
                </div>
                <div className={styles.caption}>
                  <h3>{editorialRoles[role].title}</h3>
                  <p>{editorialRoles[role].description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
