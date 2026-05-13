"use client";

import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { CreateTaskDialog } from "@/components/create-task-dialog";
import { DeleteTaskDialog } from "@/components/delete-task-dialog";
import { EditTaskDialog } from "@/components/edit-task-dialog";
import { KanbanBoard } from "@/components/kanban-board";
import { useBoard, useTasks } from "@/hooks/use-tasks";
import { useBoardStore } from "@/store/board-store";

export function BoardPage({ boardId }: { boardId: string }) {
  const { data: board, isLoading: boardLoading } = useBoard(boardId);
  const { data: tasks = [], isLoading: tasksLoading } = useTasks(boardId);
  const openCreateTask = useBoardStore((state) => state.openCreateTask);

  return (
    <AuthGuard>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <Link href="/dashboard" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-black/55 hover:text-ink">
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <section className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-lg border border-black/10 bg-white p-6 shadow-soft">
          <div>
            <h1 className="text-4xl font-black text-ink">{boardLoading ? "Loading board..." : board?.title}</h1>
            <p className="mt-3 max-w-3xl leading-7 text-black/60">{board?.description || "Plan, move, and finish the work on this board."}</p>
          </div>
          <button
            onClick={() => openCreateTask("todo")}
            className="focus-ring inline-flex h-12 items-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"
          >
            <Plus size={18} />
            New task
          </button>
        </section>

        {tasksLoading ? (
          <div className="rounded-lg border border-black/10 bg-white p-8 font-semibold">Loading tasks...</div>
        ) : (
          <KanbanBoard boardId={boardId} tasks={tasks} />
        )}
      </main>
      <CreateTaskDialog boardId={boardId} tasks={tasks} />
      <EditTaskDialog boardId={boardId} />
      <DeleteTaskDialog boardId={boardId} />
    </AuthGuard>
  );
}
