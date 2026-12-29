import { redirect } from "next/navigation";
import { getAdminSession } from "../../lib/admin-auth";

export default async function AdminPage() {
  const admin = await getAdminSession();
  redirect(admin ? "/admin/overview" : "/admin/login");
}
