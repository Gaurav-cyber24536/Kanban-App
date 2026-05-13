export type TaskStatus = "todo" | "in_progress" | "done";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  role: "user" | "admin";
  created_at: string;
};

export type Board = {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  created_at: string;
};

export type Task = {
  id: string;
  board_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  position: number;
  created_at: string;
};

export const columns: Array<{ id: TaskStatus; title: string; accent: string }> = [
  { id: "todo", title: "TODO", accent: "bg-sky" },
  { id: "in_progress", title: "IN PROGRESS", accent: "bg-lemon" },
  { id: "done", title: "DONE", accent: "bg-moss" }
];
