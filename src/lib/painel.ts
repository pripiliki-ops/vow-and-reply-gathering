import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Confirmacao } from "@/lib/rsvp";

// Runs in the browser as the signed-in person; the database decides what they may read.
export const painelQuery = queryOptions({
  queryKey: ["painel"],
  queryFn: async (): Promise<{
    email: string;
    temAcesso: boolean;
    confirmacoes: Confirmacao[];
  }> => {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return { email: "", temAcesso: false, confirmacoes: [] };

    const { data: temAcesso, error: roleError } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (roleError) throw new Error(roleError.message);
    if (!temAcesso) return { email: user.email ?? "", temAcesso: false, confirmacoes: [] };

    const { data, error } = await supabase
      .from("confirmacoes")
      .select("id, nome, email, situacao, acompanhantes, recado, numero, created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { email: user.email ?? "", temAcesso: true, confirmacoes: data };
  },
});
