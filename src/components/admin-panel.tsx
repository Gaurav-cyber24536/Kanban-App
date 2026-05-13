"use client";

import { ShieldCheck, Users, Columns3, ListChecks } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { useAdminData, useUpdateRole } from "@/hooks/use-admin";
import { useAuth } from "@/hooks/use-auth";

export function AdminPanel() {
  const { profile } = useAuth();
  const { data, isLoading } = useAdminData(profile?.role === "admin");
  const updateRole = useUpdateRole();

  return (
    <AuthGuard adminOnly>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <section className="rounded-lg border border-black/10 bg-white p-6 shadow-soft">
          <p className="mb-2 inline-flex items-center gap-2 rounded-md bg-moss/10 px-3 py-1 text-sm font-bold text-moss">
            <ShieldCheck size={16} />
            Admin panel
          </p>
          <h1 className="text-4xl font-black text-ink">Application overview</h1>
          <p className="mt-3 max-w-2xl leading-7 text-black/60">
            Admins can inspect users, boards, and tasks, and promote or demote users.
          </p>
        </section>

        {isLoading || !data ? (
          <div className="mt-6 rounded-lg border border-black/10 bg-white p-8 font-semibold">Loading admin data...</div>
        ) : (
          <>
            <section className="mt-6 grid gap-4 md:grid-cols-3">
              <StatCard icon={<Users size={22} />} label="Users" value={data.profiles.length} />
              <StatCard icon={<Columns3 size={22} />} label="Boards" value={data.boards.length} />
              <StatCard icon={<ListChecks size={22} />} label="Tasks" value={data.tasks.length} />
            </section>

            <section className="mt-8 grid gap-6 xl:grid-cols-[1fr_0.9fr]">
              <div className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
                <h2 className="text-2xl font-black">Users</h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-black/10 text-sm text-black/50">
                        <th className="py-3 pr-4">Email</th>
                        <th className="py-3 pr-4">Name</th>
                        <th className="py-3 pr-4">Role</th>
                        <th className="py-3 pr-4">Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.profiles.map((user) => (
                        <tr key={user.id} className="border-b border-black/5">
                          <td className="py-3 pr-4 font-bold">{user.email}</td>
                          <td className="py-3 pr-4 text-black/60">{user.full_name || "-"}</td>
                          <td className="py-3 pr-4">
                            <select
                              value={user.role}
                              onChange={(event) =>
                                updateRole.mutate({ userId: user.id, role: event.target.value as "user" | "admin" })
                              }
                              className="focus-ring h-10 rounded-md border border-black/10 bg-white px-3 font-bold"
                              disabled={user.id === profile?.id || updateRole.isPending}
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="py-3 pr-4 text-sm font-semibold text-black/45">
                            {new Date(user.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
                <h2 className="text-2xl font-black">Recent boards</h2>
                <div className="mt-4 space-y-3">
                  {data.boards.slice(0, 8).map((board) => {
                    const owner = data.profiles.find((item) => item.id === board.owner_id);
                    const taskCount = data.tasks.filter((task) => task.board_id === board.id).length;

                    return (
                      <div key={board.id} className="rounded-md border border-black/10 bg-paper p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-black">{board.title}</h3>
                            <p className="mt-1 text-sm font-semibold text-black/55">{owner?.email || "Unknown owner"}</p>
                          </div>
                          <span className="rounded-md bg-white px-2 py-1 text-xs font-black">{taskCount} tasks</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </AuthGuard>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3 text-black/55">
        {icon}
        <span className="font-black">{label}</span>
      </div>
      <div className="mt-4 text-4xl font-black text-ink">{value}</div>
    </div>
  );
}
