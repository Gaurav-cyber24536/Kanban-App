"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Board, Task, TaskStatus } from "@/lib/types";

export function useBoard(boardId: string) {
  return useQuery({
    queryKey: ["board", boardId],
    queryFn: async () => {
      const { data, error } = await supabase.from("boards").select("*").eq("id", boardId).single();
      if (error) throw error;
      return data as Board;
    }
  });
}

export function useTasks(boardId: string) {
  return useQuery({
    queryKey: ["tasks", boardId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("board_id", boardId)
        .order("position", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as Task[];
    }
  });
}

export function useCreateTask(boardId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { title: string; description?: string; status: TaskStatus; position: number }) => {
      const { data, error } = await supabase
        .from("tasks")
        .insert({
          board_id: boardId,
          title: payload.title,
          description: payload.description || null,
          status: payload.status,
          position: payload.position
        })
        .select("*")
        .single();

      if (error) throw error;
      return data as Task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    }
  });
}

export function useMoveTask(boardId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { taskId: string; status: TaskStatus; position: number }) => {
      const { data, error } = await supabase
        .from("tasks")
        .update({ status: payload.status, position: payload.position })
        .eq("id", payload.taskId)
        .select("*")
        .single();

      if (error) throw error;
      return data as Task;
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ["tasks", boardId] });
      const previousTasks = queryClient.getQueryData<Task[]>(["tasks", boardId]);

      queryClient.setQueryData<Task[]>(["tasks", boardId], (oldTasks = []) =>
        oldTasks.map((task) =>
          task.id === payload.taskId ? { ...task, status: payload.status, position: payload.position } : task
        )
      );

      return { previousTasks };
    },
    onError: (_error, _payload, context) => {
      queryClient.setQueryData(["tasks", boardId], context?.previousTasks);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    }
  });
}

export function useUpdateTask(boardId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { taskId: string; title: string; description?: string }) => {
      const { data, error } = await supabase
        .from("tasks")
        .update({
          title: payload.title,
          description: payload.description || null
        })
        .eq("id", payload.taskId)
        .select("*")
        .single();

      if (error) throw error;
      return data as Task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    }
  });
}

export function useDeleteTask(boardId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", taskId);
      if (error) throw error;
    },
    onMutate: async (taskId) => {
      await queryClient.cancelQueries({ queryKey: ["tasks", boardId] });
      const previousTasks = queryClient.getQueryData<Task[]>(["tasks", boardId]);
      queryClient.setQueryData<Task[]>(["tasks", boardId], (oldTasks = []) =>
        oldTasks.filter((task) => task.id !== taskId)
      );
      return { previousTasks };
    },
    onError: (_error, _taskId, context) => {
      queryClient.setQueryData(["tasks", boardId], context?.previousTasks);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    }
  });
}
