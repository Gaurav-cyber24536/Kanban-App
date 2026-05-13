"use client";

import { LoaderCircle, Trash2, X } from "lucide-react";
import { useDeleteTask } from "@/hooks/use-tasks";
import { getReadableError } from "@/lib/errors";
import { useBoardStore } from "@/store/board-store";
import { useState } from "react";

export function DeleteTaskDialog({ boardId }: { boardId: string }) {
  const task = useBoardStore((state) => state.deletingTask);
  const close = useBoardStore((state) => state.closeDeleteTask);
  const deleteTask = useDeleteTask(boardId);
  const [message, setMessage] = useState("");

  async function confirmDelete() {
    if (!task) return;
    setMessage("");

    try {
      await deleteTask.mutateAsync(task.id);
      close();
    } catch (error) {
      setMessage(getReadableError(error));
    }
  }

  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 px-5">
      <section className="w-full max-w-md rounded-lg border border-black/10 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-clay">Delete task</p>
            <h2 className="text-2xl font-black">Remove this task?</h2>
          </div>
          <button
            onClick={close}
            className="focus-ring grid h-10 w-10 place-items-center rounded-md hover:bg-black/5"
            aria-label="Close"
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 rounded-md border border-black/10 bg-paper p-4">
          <h3 className="font-black text-ink">{task.title}</h3>
          {task.description ? <p className="mt-2 text-sm leading-6 text-black/60">{task.description}</p> : null}
        </div>

        <p className="mt-4 leading-7 text-black/65">
          This permanently deletes the task from this board.
        </p>

        {message ? <p className="mt-4 rounded-md bg-clay/10 px-3 py-2 text-sm font-semibold text-clay">{message}</p> : null}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            onClick={close}
            className="focus-ring inline-flex h-12 items-center justify-center rounded-md border border-black/10 bg-white px-5 font-bold hover:bg-black/5"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            disabled={deleteTask.isPending}
            className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md bg-clay px-5 font-bold text-white hover:bg-[#9f4e39]"
            type="button"
          >
            {deleteTask.isPending ? <LoaderCircle className="animate-spin" size={18} /> : <Trash2 size={18} />}
            Delete task
          </button>
        </div>
      </section>
    </div>
  );
}
