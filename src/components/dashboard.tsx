"use client";

import Link from "next/link";
import { Plus, Rows3, Sparkles } from "lucide-react";
import { useState } from "react";

import { AuthGuard } from "@/components/auth-guard";
import { CreateBoardDialog } from "@/components/create-board-dialog";

import { useAuth } from "@/hooks/use-auth";
import { useBoards } from "@/hooks/use-boards";

import { getReadableError } from "@/lib/errors";

import { useBoardStore } from "@/store/board-store";

export function Dashboard() {
  const [page, setPage] = useState(1);

  const { user, profile } = useAuth();

  const {
    data,
    error,
    isError,
    isLoading,
    isFetching,
  } = useBoards(user?.id, page);

  const boards = data?.boards || [];
  const totalPages = data?.totalPages || 1;
  const totalCount = data?.totalCount || 0;

  const setCreateBoardOpen = useBoardStore(
    (state) => state.setCreateBoardOpen
  );

  return (
    <AuthGuard>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <section className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="rounded-lg border border-black/10 bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-2 inline-flex items-center gap-2 rounded-md bg-sky/15 px-3 py-1 text-sm font-bold text-ink">
                  <Sparkles size={16} />
                  Dashboard
                </p>

                <h1 className="text-4xl font-black text-ink">
                  Welcome
                  {profile?.full_name
                    ? `, ${profile.full_name}`
                    : ""}
                </h1>

                <p className="mt-3 max-w-2xl leading-7 text-black/65">
                  Create a board for each project, then open a board
                  to manage tasks across TODO, IN PROGRESS, and DONE.
                </p>
              </div>

              <button
                onClick={() => setCreateBoardOpen(true)}
                className="focus-ring inline-flex h-12 items-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"
              >
                <Plus size={18} />
                New board
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-black/10 bg-moss p-6 text-paper shadow-soft">
            <div className="flex items-center gap-3">
              <Rows3 size={22} />
              <span className="font-black">
                Workspace stats
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-md bg-white/12 p-4">
                <div className="text-3xl font-black">
                  {totalCount}
                </div>

                <div className="mt-1 text-sm font-semibold text-white/75">
                  Boards
                </div>
              </div>

              <div className="rounded-md bg-white/12 p-4">
                <div className="text-3xl font-black">
                  {profile?.role === "admin"
                    ? "Admin"
                    : "User"}
                </div>

                <div className="mt-1 text-sm font-semibold text-white/75">
                  Role
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-black text-ink">
              Your boards
            </h2>

            <button
              onClick={() => setCreateBoardOpen(true)}
              className="focus-ring grid h-10 w-10 place-items-center rounded-md border border-black/10 bg-white hover:bg-black/5"
              aria-label="Create board"
            >
              <Plus size={18} />
            </button>
          </div>

          {isFetching && !isLoading && (
            <p className="mb-4 text-sm font-semibold text-black/50">
              Updating boards...
            </p>
          )}

          {isError ? (
            <div className="rounded-lg border border-clay/25 bg-clay/10 p-8">
              <h3 className="text-xl font-black text-clay">
                Boards could not load
              </h3>

              <p className="mt-2 max-w-3xl leading-7 text-black/70">
                {getReadableError(error)}
              </p>
            </div>
          ) : isLoading ? (
            <div className="rounded-lg border border-black/10 bg-white p-8 font-semibold">
              Loading boards...
            </div>
          ) : boards.length === 0 ? (
            <div className="rounded-lg border border-dashed border-black/20 bg-white p-10 text-center">
              <h3 className="text-2xl font-black">
                Create your first board
              </h3>

              <p className="mx-auto mt-2 max-w-xl leading-7 text-black/60">
                Boards keep related tasks together. Make one for your app build,
                a client project, or your weekly plan.
              </p>

              <button
                onClick={() => setCreateBoardOpen(true)}
                className="focus-ring mt-5 inline-flex h-12 items-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"
              >
                <Plus size={18} />
                New board
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {boards.map((board) => (
                  <Link
                    key={board.id}
                    href={`/boards/${board.id}`}
                    className="focus-ring rounded-lg border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft"
                  >
                    <div className="flex h-full min-h-44 flex-col justify-between">
                      <div>
                        <h3 className="text-xl font-black text-ink">
                          {board.title}
                        </h3>

                        <p className="mt-3 line-clamp-3 leading-7 text-black/60">
                          {board.description ||
                            "No description yet."}
                        </p>
                      </div>

                      <div className="mt-6 text-sm font-bold text-black/45">
                        Created{" "}
                        {new Date(
                          board.created_at
                        ).toLocaleDateString()}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  disabled={page === 1}
                  onClick={() =>
                    setPage((prev) => prev - 1)
                  }
                  className="rounded-md border border-black/10 bg-white px-4 py-2 font-semibold transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <span className="font-bold text-ink">
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page === totalPages}
                  onClick={() =>
                    setPage((prev) => prev + 1)
                  }
                  className="rounded-md border border-black/10 bg-white px-4 py-2 font-semibold transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </section>
      </main>

      <CreateBoardDialog />
    </AuthGuard>
  );
}