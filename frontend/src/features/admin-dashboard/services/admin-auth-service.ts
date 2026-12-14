import { backendFetch } from "@/lib/backend-api";
import { ApiError } from "@/lib/api";
import type {
  AdminSignInBody,
  AdminUser,
} from "@/features/admin-dashboard/services/admin-types";

export async function adminSignIn(body: AdminSignInBody) {
  const data = await backendFetch<{ admin: AdminUser }>("/admin/auth/sign-in", {
    method: "POST",
    body,
  });
  return data.admin;
}

export async function adminSignOut() {
  try {
    await backendFetch<unknown>("/admin/auth/sign-out", { method: "POST" });
  } catch (error) {
    // Treat already-signed-out as success.
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return;
    }
    throw error;
  }
}

export async function getAdminMe() {
  const data = await backendFetch<{ admin: AdminUser }>("/admin/auth/me");
  return data.admin;
}

export async function acceptAdminInvite(body: {
  token: string;
  password: string;
  name?: string;
}) {
  const data = await backendFetch<{ admin: AdminUser }>(
    "/admin/auth/accept-invite",
    { method: "POST", body },
  );
  return data.admin;
}
