"use client";

import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import { useUpdateTask } from "@/hooks/use-tasks";
import { getReadableError } from "@/lib/errors";
import { useBoardStore } from "@/store/board-store";

export function EditTaskDialog({ boardId }: { boardId: string }) {
  const task = useBoardStore((state) => state.editingTask);
  const close = useBoardStore((state) => state.closeEditTask);
  const updateTask = useUpdateTask(boardId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description || "");
    setMessage("");
  }, [task]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!task) return;
    setMessage("");

    try {
      await updateTask.mutateAsync({
        taskId: task.id,
        title,
        description
      });
      close();
    } catch (error) {
      setMessage(getReadableError(error));
    }
  }

  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 px-5">
      <section className="w-full max-w-lg rounded-lg border border-black/10 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-black/50">Edit task</p>
            <h2 className="text-2xl font-black">Update details</h2>
          </div>
          <button
            onClick={close}
            className="focus-ring grid h-10 w-10 place-items-center rounded-md hover:bg-black/5"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <form className="mt-5 space-y-4" onSubmit={submit}>
          <label className="block">
            <span className="text-sm font-bold">Task title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="focus-ring mt-2 h-12 w-full rounded-md border border-black/10 px-4"
              placeholder="Write API schema"
              required
            />
          </label>
          <label className="block">
            <span className="text-sm font-bold">Description</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="focus-ring mt-2 min-h-28 w-full resize-none rounded-md border border-black/10 p-4"
              placeholder="Add any details that make this task easier to finish."
            />
          </label>
          {message ? <p className="rounded-md bg-clay/10 px-3 py-2 text-sm font-semibold text-clay">{message}</p> : null}
          <button
            disabled={updateTask.isPending}
            className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"
          >
            {updateTask.isPending ? <LoaderCircle className="animate-spin" size={18} /> : null}
            Save changes
          </button>
        </form>
      </section>
    </div>
  );
}
