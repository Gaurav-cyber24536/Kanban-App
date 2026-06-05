"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Board } from "@/lib/types";

const PAGE_SIZE = 6;

export function useBoards(userId?: string, page = 1) {
  return useQuery({
    queryKey: ["boards", userId, page],
    enabled: Boolean(userId),

    queryFn: async () => {
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, error, count } = await supabase
        .from("boards")
        .select("*", { count: "exact" })
        .eq("owner_id", userId)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      return {
        boards: data || [],
        totalCount: count || 0,
        totalPages: Math.ceil((count || 0) / PAGE_SIZE),
      };
    },

    placeholderData: (prev) => prev,
  });
}

export function useCreateBoard(userId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      title: string;
      description?: string;
    }) => {
      if (!userId) {
        throw new Error("You must be signed in to create a board.");
      }

      const { data, error } = await supabase
        .from("boards")
        .insert({
          owner_id: userId,
          title: payload.title,
          description: payload.description || null,
        })
        .select("*")
        .single();

      if (error) throw error;

      return data as Board;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["boards"],
      });
    },
  });
}

export function useUpdateBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      boardId,
      title,
      description,
    }: {
      boardId: string;
      title: string;
      description?: string;
    }) => {
      const { data, error } = await supabase
        .from("boards")
        .update({
          title,
          description: description || null,
        })
        .eq("id", boardId)
        .select("*")
        .single();

      if (error) throw error;

      return data as Board;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["boards"],
      });
    },
  });
}

export function useDeleteBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (boardId: string) => {
      const { error } = await supabase
        .from("boards")
        .delete()
        .eq("id", boardId);

      if (error) throw error;

      return boardId;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["boards"],
      });
    },
  });
}