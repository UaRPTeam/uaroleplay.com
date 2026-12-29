export type AdminRole = "superadmin" | "editor";
export type AdminPermission = "viewOverview" | "managePosts" | "manageAccounts";

const permissions: Record<AdminPermission, readonly AdminRole[]> = {
  viewOverview: ["superadmin", "editor"],
  managePosts: ["superadmin", "editor"],
  manageAccounts: ["superadmin"],
};

export const adminRoleLabels: Record<AdminRole, string> = {
  superadmin: "Суперадмін",
  editor: "Редактор",
};

export function hasAdminPermission(role: AdminRole, permission: AdminPermission) {
  return permissions[permission].includes(role);
}
