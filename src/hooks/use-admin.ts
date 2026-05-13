"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Board, Profile, Task } from "@/lib/types";

export function useAdminData(enabled: boolean) {
  return useQuery({
    queryKey: ["admin"],
    enabled,
    queryFn: async () => {
      const [profiles, boards, tasks] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("boards").select("*").order("created_at", { ascending: false }),
        supabase.from("tasks").select("*").order("created_at", { ascending: false })
      ]);

      if (profiles.error) throw profiles.error;
      if (boards.error) throw boards.error;
      if (tasks.error) throw tasks.error;

      return {
        profiles: profiles.data as Profile[],
        boards: boards.data as Board[],
        tasks: tasks.data as Task[]
      };
    }
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { userId: string; role: "user" | "admin" }) => {
      const { error } = await supabase.from("profiles").update({ role: payload.role }).eq("id", payload.userId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] })
  });
}
