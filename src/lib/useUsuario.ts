"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Usuario = { id: string; papel: string } | null;

export function useUsuario() {
  const [usuario, setUsuario] = useState<Usuario>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();

      if (data.user) {
        const { data: p } = await supabase
          .from("profiles")
          .select("papel")
          .eq("id", data.user.id)
          .maybeSingle();
        setUsuario({ id: data.user.id, papel: p?.papel ?? "aluno" });
      }
      setCarregando(false);
    }
    carregar();
  }, []);

  return { usuario, carregando };
}