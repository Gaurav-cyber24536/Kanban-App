"use client";

import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useMoveTask } from "@/hooks/use-tasks";
import type { Task, TaskStatus } from "@/lib/types";
import { columns } from "@/lib/types";
import { useBoardStore } from "@/store/board-store";

export function KanbanBoard({ boardId, tasks }: { boardId: string; tasks: Task[] }) {
  const moveTask = useMoveTask(boardId);
  const openCreateTask = useBoardStore((state) => state.openCreateTask);
  const openEditTask = useBoardStore((state) => state.openEditTask);
  const openDeleteTask = useBoardStore((state) => state.openDeleteTask);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor));

  async function onDragEnd(event: DragEndEvent) {
    const taskId = String(event.active.id);
    const nextStatus = event.over?.id as TaskStatus | undefined;
    const task = tasks.find((item) => item.id === taskId);

    if (!task || !nextStatus || task.status === nextStatus) return;

    const nextPosition = tasks.filter((item) => item.status === nextStatus).length + 1;
    await moveTask.mutateAsync({ taskId, status: nextStatus, position: nextPosition });
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="grid gap-4 lg:grid-cols-3">
        {columns.map((column) => {
          const columnTasks = tasks
            .filter((task) => task.status === column.id)
            .sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));

          return (
            <KanbanColumn
              key={column.id}
              id={column.id}
              title={column.title}
              accent={column.accent}
              count={columnTasks.length}
              onCreateTask={() => openCreateTask(column.id)}
            >
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onDelete={() => openDeleteTask(task)}
                  onEdit={() => openEditTask(task)}
                />
              ))}
            </KanbanColumn>
          );
        })}
      </div>
    </DndContext>
  );
}

function KanbanColumn({
  id,
  title,
  accent,
  count,
  children,
  onCreateTask
}: {
  id: TaskStatus;
  title: string;
  accent: string;
  count: number;
  children: React.ReactNode;
  onCreateTask: () => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id });

  return (
    <section
      ref={setNodeRef}
      className={`min-h-[28rem] rounded-lg border border-black/10 bg-white p-4 shadow-sm transition ${isOver ? "ring-4 ring-sky/35" : ""}`}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`h-3 w-3 rounded-full ${accent}`} />
          <h2 className="text-sm font-black tracking-normal">{title}</h2>
          <span className="rounded-md bg-black/5 px-2 py-1 text-xs font-black text-black/55">{count}</span>
        </div>
        <button
          onClick={onCreateTask}
          className="focus-ring grid h-9 w-9 place-items-center rounded-md hover:bg-black/5"
          aria-label={`Create task in ${title}`}
        >
          <Plus size={17} />
        </button>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function TaskCard({
  task,
  onDelete,
  onEdit
}: {
  task: Task;
  onDelete: () => void;
  onEdit: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id });
  const style = {
    transform: CSS.Translate.toString(transform)
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`rounded-md border border-black/10 bg-paper p-4 shadow-sm transition hover:shadow-md ${
        isDragging ? "opacity-60 ring-4 ring-sky/35" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-black leading-6 text-ink">{task.title}</h3>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={onEdit}
            className="focus-ring grid h-8 w-8 place-items-center rounded-md text-black/50 hover:bg-white hover:text-ink"
            aria-label={`Edit ${task.title}`}
            type="button"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={onDelete}
            className="focus-ring grid h-8 w-8 place-items-center rounded-md text-black/50 hover:bg-clay/10 hover:text-clay"
            aria-label={`Delete ${task.title}`}
            type="button"
          >
            <Trash2 size={15} />
          </button>
          <button
            className="focus-ring grid h-8 w-8 touch-none place-items-center rounded-md text-black/35 hover:bg-white hover:text-ink"
            aria-label={`Drag ${task.title}`}
            type="button"
            {...listeners}
            {...attributes}
          >
            <GripVertical size={18} />
          </button>
        </div>
      </div>
      {task.description ? <p className="mt-3 text-sm leading-6 text-black/60">{task.description}</p> : null}
      <div className="mt-4 text-xs font-bold uppercase tracking-normal text-black/40">
        {new Date(task.created_at).toLocaleDateString()}
      </div>
    </article>
  );
}
