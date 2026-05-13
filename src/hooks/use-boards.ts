"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Board } from "@/lib/types";

export function useBoards(userId?: string) {
  return useQuery({
    queryKey: ["boards", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("boards")
        .select("*")
        .eq("owner_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Board[];
    }
  });
}

export function useCreateBoard(userId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { title: string; description?: string }) => {
      if (!userId) throw new Error("You must be signed in to create a board.");

      const { data, error } = await supabase
        .from("boards")
        .insert({
          owner_id: userId,
          title: payload.title,
          description: payload.description || null
        })
        .select("*")
        .single();

      if (error) throw error;
      return data as Board;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["boards", userId] });
    }
  });
}
