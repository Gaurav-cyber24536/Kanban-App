"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import { useCreateTask } from "@/hooks/use-tasks";
import type { Task } from "@/lib/types";
import { columns } from "@/lib/types";
import { useBoardStore } from "@/store/board-store";

export function CreateTaskDialog({
  boardId,
  tasks,
}: {
  boardId: string;
  tasks: Task[];
}) {
  const status = useBoardStore((state) => state.createTaskStatus);
  const close = useBoardStore((state) => state.closeCreateTask);
  const createTask = useCreateTask(boardId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!status) return;
    const position = tasks.filter((task) => task.status === status).length + 1;
    await createTask.mutateAsync({ title, description, status, position });
    setTitle("");
    setDescription("");
    close();
  }

  if (!status) return null;

  const selectedColumn = columns.find((column) => column.id === status);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 px-5">
      <section className="w-full max-w-lg rounded-lg border border-black/10 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-black/50">
              {selectedColumn?.title}
            </p>
            <h2 className="text-2xl font-black">Create task</h2>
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
              onChange={(event) =>
                setTitle(
                  event.target.value.replace(/\b\w/g, (char) =>
                    char.toUpperCase(),
                  ),
                )
              }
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
          <button
            disabled={createTask.isPending}
            className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"
          >
            {createTask.isPending ? (
              <LoaderCircle className="animate-spin" size={18} />
            ) : null}
            Add task
          </button>
        </form>
      </section>
    </div>
  );
}
