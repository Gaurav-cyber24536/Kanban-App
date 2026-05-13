"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/hooks/use-auth";

export function AuthGuard({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const router = useRouter();
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
    if (!loading && user && adminOnly && profile && profile.role !== "admin") router.replace("/dashboard");
  }, [adminOnly, loading, profile, router, user]);

  if (loading || !user || (adminOnly && profile?.role !== "admin")) {
    return (
      <main className="grid min-h-screen place-items-center px-5">
        <div className="flex items-center gap-3 rounded-md border border-black/10 bg-white px-5 py-4 shadow-soft">
          <LoaderCircle className="animate-spin" size={22} />
          <span className="font-semibold">Loading your workspace</span>
        </div>
      </main>
    );
  }

  return <AppShell profile={profile}>{children}</AppShell>;
}
