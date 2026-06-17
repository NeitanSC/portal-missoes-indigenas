import type { UserRole } from "@/types/database";

export function canAccessDashboard(role: UserRole): boolean {
  return role === "admin" || role === "missionario";
}

export function isAdmin(role: UserRole): boolean {
  return role === "admin";
}

export function canManagePosts(role: UserRole): boolean {
  return role === "admin" || role === "missionario";
}

export function canManageMissionaries(role: UserRole): boolean {
  return role === "admin";
}

export function canManageUsers(role: UserRole): boolean {
  return role === "admin";
}
