"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUsuario } from "@/lib/useUsuario";
import AvisoLogin from "@/components/AvisoLogin";
import SeloProfessor from "@/components/SeloProfessor";
import { dataHora } from "@/lib/formatar";

type Pergunta = {
  id: string;
  titulo: string;
  autor_nome: string;
  autor_papel: string;
  criado_em: string;
  respostas: { count: number }[];
};

export default function Comunidade() {
  const { usuario, carregando } = useUsuario();
  const [perguntas, setPerguntas] = useState<Pergunta[] | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!usuario) return;
    async function carregar() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("perguntas")
        .select("id, titulo, autor_nome, autor_papel, criado_em, respostas(count)")
        .order("criado_em", { ascending: false });

      if (error) setErro("Não foi possível carregar as perguntas: " + error.message);
      setPerguntas((data ?? []) as Pergunta[]);
    }
    carregar();
  }, [usuario]);

  if (carregando) {
    return <p className="px-6 py-16 text-center text-slate-500">Carregando...</p>;
  }
  if (!usuario) return <AvisoLogin />;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Comunidade</h1>
        <Link
          href="/comunidade/nova"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Nova pergunta
        </Link>
      </div>
      <p className="mt-2 text-slate-600">Tire dúvidas e ajude outros alunos.</p>

      {erro && <p className="mt-6 text-sm text-red-600">{erro}</p>}

      <div className="mt-8 space-y-4">
        {perguntas === null && <p className="text-slate-500">Carregando perguntas...</p>}
        {perguntas?.length === 0 && !erro && (
          <p className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">
            Ainda não há perguntas. Seja o primeiro a publicar!
          </p>
        )}
        {perguntas?.map((p) => {
          const total = p.respostas[0]?.count ?? 0;
          return (
            <Link
              key={p.id}
              href={`/comunidade/${p.id}`}
              className="block rounded-xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h2 className="font-bold">{p.titulo}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span>{p.autor_nome}</span>
                <SeloProfessor papel={p.autor_papel} />
                <span>· {dataHora(p.criado_em)}</span>
                <span>· {total} {total === 1 ? "resposta" : "respostas"}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}