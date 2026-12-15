"use client";

import { create } from "zustand";
import {
  adminSignIn,
  adminSignOut,
  getAdminMe,
} from "@/features/admin-dashboard/services/admin-auth-service";
import type {
  AdminSignInBody,
  AdminUser,
} from "@/features/admin-dashboard/services/admin-types";
import { ApiError } from "@/lib/api";

type AdminSessionState = {
  admin: AdminUser | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
  error: string | null;
  bootstrap: () => Promise<void>;
  signIn: (body: AdminSignInBody) => Promise<AdminUser>;
  signOut: () => Promise<void>;
};

export const useAdminSession = create<AdminSessionState>((set) => ({
  admin: null,
  status: "idle",
  error: null,
  async bootstrap() {
    set({ status: "loading", error: null });
    try {
      const admin = await getAdminMe();
      set({ admin, status: "authenticated", error: null });
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        set({ admin: null, status: "unauthenticated", error: null });
        return;
      }
      set({
        admin: null,
        status: "unauthenticated",
        error:
          error instanceof Error
            ? error.message
            : "Could not verify admin session.",
      });
    }
  },
  async signIn(body) {
    const admin = await adminSignIn(body);
    set({ admin, status: "authenticated", error: null });
    return admin;
  },
  async signOut() {
    await adminSignOut();
    set({ admin: null, status: "unauthenticated", error: null });
  },
}));
