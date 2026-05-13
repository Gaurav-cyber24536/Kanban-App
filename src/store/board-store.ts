import { create } from "zustand";
import type { Task, TaskStatus } from "@/lib/types";

type BoardUiState = {
  createBoardOpen: boolean;
  createTaskStatus: TaskStatus | null;
  editingTask: Task | null;
  deletingTask: Task | null;
  setCreateBoardOpen: (open: boolean) => void;
  openCreateTask: (status: TaskStatus) => void;
  closeCreateTask: () => void;
  openEditTask: (task: Task) => void;
  closeEditTask: () => void;
  openDeleteTask: (task: Task) => void;
  closeDeleteTask: () => void;
};

export const useBoardStore = create<BoardUiState>((set) => ({
  createBoardOpen: false,
  createTaskStatus: null,
  editingTask: null,
  deletingTask: null,
  setCreateBoardOpen: (open) => set({ createBoardOpen: open }),
  openCreateTask: (status) => set({ createTaskStatus: status }),
  closeCreateTask: () => set({ createTaskStatus: null }),
  openEditTask: (task) => set({ editingTask: task }),
  closeEditTask: () => set({ editingTask: null }),
  openDeleteTask: (task) => set({ deletingTask: task }),
  closeDeleteTask: () => set({ deletingTask: null })
}));
