"use client";

import { Info, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import {
  EditAdminModal,
  InviteAdminModal,
} from "@/features/admin-dashboard/components/team-modals";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminTableBodySkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import {
  adminTeamRoleStyles,
  adminTeamStatusStyles,
  type AdminTeamMember,
  type AdminTeamRole,
} from "@/features/admin-dashboard/data/team-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import { useAdminSession } from "@/features/admin-dashboard/hooks/use-admin-session";
import { asArray } from "@/features/admin-dashboard/services/admin-mappers";
import {
  getAdminTeam,
  inviteAdmin,
  resendAdminInvite,
  updateAdminTeamMember,
} from "@/features/admin-dashboard/services/admin-misc-service";
import { mapTeamRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import { ApiError } from "@/lib/api";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function errorText(err: unknown) {
  return err instanceof ApiError || err instanceof Error
    ? err.message
    : "Something went wrong.";
}

/** The admin API only knows `admin` and `super_admin`. */
function toApiRole(role: AdminTeamRole): "admin" | "super_admin" {
  return role === "super_admin" ? "super_admin" : "admin";
}

export function AdminTeamView() {
  const currentAdmin = useAdminSession((state) => state.admin);
  const { data, error, loading, reload } = useAdminQuery(async () => {
    const result = await getAdminTeam();
    return asArray(result.team);
  }, []);
  const members: AdminTeamMember[] = useMemo(
    () =>
      (data ?? []).map((row) =>
        mapTeamRow(row, currentAdmin?.id, currentAdmin?.email),
      ),
    [data, currentAdmin],
  );
  const [query, setQuery] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const editMember = members.find((item) => item.id === editId) ?? null;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        adminTeamRoleStyles[item.role].label.toLowerCase().includes(q),
    );
  }, [members, query]);

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <AdminTopbar
          title="Team members"
          subtitle="Everyone who can use the admin dashboard"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex h-11 min-w-0 flex-1 items-center rounded-full border border-[#D7E0EA] bg-white px-4 shadow-sm sm:max-w-md">
            <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search admins."
              className="min-w-0 flex-1 bg-transparent px-3 text-sm text-navy outline-none placeholder:text-navy/40"
            />
          </div>
          <Button onClick={() => setInviteOpen(true)} className="rounded-full">
            Invite admin
          </Button>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
          {error ? (
            <div className="border-b border-[#E8EEF5] px-5 py-3">
              <AdminInlineError message={error} onRetry={reload} />
            </div>
          ) : null}
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-[0.6875rem] tracking-wide text-navy/45 uppercase">
                <tr>
                  <th className="px-5 py-3 font-semibold">Admin</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Last active</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => {
                  const role = adminTeamRoleStyles[item.role as AdminTeamRole];
                  const status = adminTeamStatusStyles[item.status];
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-[#EEF2F7] text-navy/80"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                            {item.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-navy">{item.name}</p>
                            <p className="text-xs text-navy/45">{item.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                            role.className,
                          )}
                        >
                          {role.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-navy/55">
                        {item.lastActiveLabel}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 text-sm font-medium",
                            status.className,
                          )}
                        >
                          <span
                            className={cn("size-1.5 rounded-full", status.dot)}
                          />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {item.isYou ? (
                          <span className="text-sm font-medium text-navy/40">
                            You
                          </span>
                        ) : item.status === "invited" ? (
                          <button
                            type="button"
                            onClick={() => {
                              void resendAdminInvite(item.id)
                                .then(() => {
                                  appToast.success(
                                    `Invite resent to ${item.email}`,
                                  );
                                  reload();
                                })
                                .catch((err: unknown) =>
                                  appToast.error(errorText(err)),
                                );
                            }}
                            className="text-sm font-semibold text-brand-blue hover:underline"
                          >
                            Resend
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setEditId(item.id)}
                            className="text-sm font-semibold text-brand-blue hover:underline"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 ? (
                  loading ? (
                    <AdminTableBodySkeleton
                      columns={5}
                      rows={6}
                      withAvatar={true}
                    />
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-sm text-navy/45"
                      >
                        {error
                          ? "No admins to show."
                          : "No admins match this search."}
                      </td>
                    </tr>
                  )
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-2.5 border-t border-[#E8EEF5] bg-[#F8FAFC] px-4 py-3.5 text-sm text-navy/60 sm:px-5">
            <Info
              className="mt-0.5 size-4 shrink-0 text-brand-blue"
              aria-hidden
            />
            <p>Every admin must use 2-step verification.</p>
          </div>
        </section>
      </div>

      <InviteAdminModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={({ email, role }) => {
          void (async () => {
            try {
              await inviteAdmin({ email, role: toApiRole(role) });
              setInviteOpen(false);
              appToast.success(`Invite sent to ${email}`);
              reload();
            } catch (err) {
              appToast.error(errorText(err));
            }
          })();
        }}
      />

      <EditAdminModal
        open={Boolean(editMember)}
        member={editMember}
        onClose={() => setEditId(null)}
        onSave={({ name, role }) => {
          if (!editMember) return;
          const memberId = editMember.id;
          void (async () => {
            try {
              await updateAdminTeamMember(memberId, {
                name,
                role: toApiRole(role),
              });
              setEditId(null);
              appToast.success("Admin updated");
              reload();
            } catch (err) {
              appToast.error(errorText(err));
            }
          })();
        }}
      />
    </AdminShell>
  );
}
