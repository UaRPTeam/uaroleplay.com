import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";
import { listAdminAccounts, type AdminAccount } from "../../../../lib/admin-accounts";
import { editorialRoles } from "../../../../lib/editorial-roles";
import { formatDate } from "../../../post/posts";
import { DataTable } from "../../DataTable";
import styles from "../../admin.module.css";

const columns = [
  {
    id: "email",
    label: "Електронна пошта",
    isRowHeader: true,
    render: (row: AdminAccount) => (
      <Link className={styles.textLink} href={`/admin/accounts/${row.id}`}>{row.email}</Link>
    ),
  },
  { id: "role", label: "Роль", render: (row: AdminAccount) => editorialRoles[row.role].title },
  {
    id: "active",
    label: "Статус",
    render: (row: AdminAccount) => (
      <span className={styles.badge} data-state={row.active ? "published" : "changed"}>
        {row.active ? "Активний" : "Вимкнений"}
      </span>
    ),
  },
  { id: "lastLogin", label: "Останній вхід", render: (row: AdminAccount) => row.last_login_at ? formatDate(row.last_login_at.toISOString()) : "—" },
];

export default async function AdminAccounts({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const admin = await requireAdmin("manageAccounts");
  const [rows, { saved }] = await Promise.all([listAdminAccounts(), searchParams]);

  return (
    <section className={styles.workspace}>
      <header className={styles.pageHeader}>
        <h1>Облікові записи</h1>
        <Link className={styles.primary} href="/admin/accounts/new">Створити користувача</Link>
      </header>
      {saved === "1" && <p role="status">Обліковий запис збережено.</p>}
      <DataTable caption="Облікові записи редакції" columns={[...columns, {
        id: "actions", label: "Дії",
        render: (row: AdminAccount) => (
          <div className={styles.accountActions}>
            <Link className={styles.textLink} href={`/admin/accounts/${row.id}`}>Редагувати</Link>
            {row.id !== admin.id && (
              <Link className={styles.textLink} href={`/admin/accounts/${row.id}#account-password`}>Скинути пароль</Link>
            )}
          </div>
        ),
      }]} rows={rows} emptyText="Облікових записів ще немає." />
    </section>
  );
}
