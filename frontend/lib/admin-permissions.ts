export const adminRoles = ["superadmin", "admin", "moderator", "blogger"] as const;

export type AdminRole = typeof adminRoles[number];
export type AdminPermission = "viewOverview" | "writePosts" | "publishPosts" | "manageCatalog" | "manageAccounts";

const permissions: Record<AdminPermission, readonly AdminRole[]> = {
  viewOverview: adminRoles,
  writePosts: ["superadmin", "admin", "blogger"],
  publishPosts: ["superadmin", "admin"],
  manageCatalog: ["superadmin", "admin", "moderator"],
  manageAccounts: ["superadmin"],
};

export function hasAdminPermission(role: AdminRole, permission: AdminPermission) {
  return permissions[permission].includes(role);
}
