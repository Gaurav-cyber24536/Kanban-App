"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useCreateBoard } from "@/hooks/use-boards";
import { getReadableError } from "@/lib/errors";
import { useBoardStore } from "@/store/board-store";
import { Pencil, Trash2 } from "lucide-react";

function capitalizeTitle(value: string) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function CreateBoardDialog() {
  const router = useRouter();
  const { user } = useAuth();
  const open = useBoardStore((state) => state.createBoardOpen);
  const setOpen = useBoardStore((state) => state.setCreateBoardOpen);
  const createBoard = useCreateBoard(user?.id);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    try {
      const board = await createBoard.mutateAsync({
        title,
        description,
      });

      setTitle("");
      setDescription("");
      setOpen(false);

      router.push(`/boards/${board.id}`);
    } catch (error) {
      setMessage(getReadableError(error));
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 px-5">
      <section className="w-full max-w-lg rounded-lg border border-black/10 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-black">Create board</h2>

          <button
            onClick={() => setOpen(false)}
            className="focus-ring grid h-10 w-10 place-items-center rounded-md hover:bg-black/5"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={submit}>
          <label className="block">
            <span className="text-sm font-bold">Board title</span>

            <input
              value={title}
              onChange={(event) =>
                setTitle(capitalizeTitle(event.target.value))
              }
              className="focus-ring mt-2 h-12 w-full rounded-md border border-black/10 px-4"
              placeholder="Website redesign"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-bold">Description</span>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="focus-ring mt-2 min-h-28 w-full resize-none rounded-md border border-black/10 p-4"
              placeholder="What work belongs on this board?"
            />
          </label>

          {message ? (
            <p className="rounded-md bg-clay/10 px-3 py-2 text-sm font-semibold text-clay">
              {message}
            </p>
          ) : null}

          <button
            disabled={createBoard.isPending}
            className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"
          >
            {createBoard.isPending ? (
              <LoaderCircle className="animate-spin" size={18} />
            ) : null}

            Create and open board
          </button>
        </form>
      </section>
    </div>
  );
}