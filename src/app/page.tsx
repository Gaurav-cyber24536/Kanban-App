"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Columns3, LockKeyhole, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, router, user]);

  return (
    <main className="min-h-screen">
      <section className="mx-auto grid min-h-screen max-w-7xl content-center gap-12 px-5 py-16 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-black/10 bg-white px-3 py-2 text-sm font-semibold">
            <Sparkles size={16} />
            Personal Kanban, protected by Supabase Auth
          </div>
          <h1 className="max-w-3xl text-5xl font-black leading-tight tracking-normal text-ink md:text-7xl">
            Flowboard
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-black/70">
            Register once, create boards from your dashboard, and move work from TODO to IN PROGRESS to DONE with a clean drag and drop workflow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/auth?mode=register"
              className="focus-ring inline-flex h-12 items-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"
            >
              Create account
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/auth?mode=login"
              className="focus-ring inline-flex h-12 items-center gap-2 rounded-md border border-black/10 bg-white px-5 font-bold hover:bg-black/5"
            >
              Login
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-black/10 bg-white p-4 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold">
              <Columns3 size={20} />
              Project launch
            </div>
            <div className="inline-flex items-center gap-2 rounded-md bg-moss/10 px-3 py-1 text-sm font-bold text-moss">
              <LockKeyhole size={14} />
              Private
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {["TODO", "IN PROGRESS", "DONE"].map((column, index) => (
              <div key={column} className="min-h-72 rounded-md border border-black/10 bg-paper p-3">
                <div className="mb-3 text-sm font-black">{column}</div>
                <div className="space-y-3">
                  {Array.from({ length: 3 - Math.min(index, 2) }).map((_, taskIndex) => (
                    <div key={taskIndex} className="rounded-md border border-black/10 bg-white p-3 shadow-sm">
                      <div className="h-3 w-3/4 rounded bg-black/15" />
                      <div className="mt-3 h-2 w-full rounded bg-black/10" />
                      <div className="mt-2 h-2 w-2/3 rounded bg-black/10" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
