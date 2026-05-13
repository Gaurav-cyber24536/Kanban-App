"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Shield, Trello } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";

export function AppShell({
  children,
  profile
}: {
  children: React.ReactNode;
  profile: Profile | null;
}) {
  const router = useRouter();

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/");
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-black/10 bg-paper/88 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/dashboard" className="flex items-center gap-3 font-bold text-ink">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-ink text-paper">
              <Trello size={22} />
            </span>
            <span>Flowboard</span>
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold hover:bg-black/5"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>
            {profile?.role === "admin" ? (
              <Link
                href="/admin"
                className="focus-ring inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold hover:bg-black/5"
              >
                <Shield size={18} />
                Admin
              </Link>
            ) : null}
            <button
              onClick={signOut}
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-md border border-black/10 bg-white px-3 text-sm font-semibold hover:bg-black/5"
            >
              <LogOut size={18} />
              Sign out
            </button>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
