"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUsuario } from "@/lib/useUsuario";
import AvisoLogin from "@/components/AvisoLogin";

export default function NovaPergunta() {
  const router = useRouter();
  const { usuario, carregando } = useUsuario();
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);

    const { data, error } = await createClient()
      .from("perguntas")
      .insert({ titulo: titulo.trim(), texto: texto.trim() })
      .select("id")
      .single();

    setEnviando(false);
    if (error || !data) {
      setErro("Não foi possível publicar a pergunta. Confira o título (mínimo de 5 caracteres) e o texto.");
      return;
    }
    router.push(`/comunidade/${data.id}`);
  }

  if (carregando) {
    return <p className="px-6 py-16 text-center text-slate-500">Carregando...</p>;
  }
  if (!usuario) return <AvisoLogin />;

  const campo =
    "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500";

  return (
    <div className="mx-auto max-w-xl px-6 py-12">
      <Link href="/comunidade" className="text-sm text-indigo-600 hover:underline">
        ← Comunidade
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Nova pergunta</h1>

      <form onSubmit={enviar} className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium">Título</label>
          <input
            required
            minLength={5}
            maxLength={150}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Resuma sua dúvida em uma frase"
            className={campo}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Detalhes</label>
          <textarea
            required
            rows={6}
            maxLength={5000}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Explique sua dúvida, onde parou e o que já tentou."
            className={campo}
          />
        </div>

        {erro && <p className="text-sm text-red-600">{erro}</p>}

        <button
          disabled={enviando}
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {enviando ? "Publicando..." : "Publicar pergunta"}
        </button>
      </form>
    </div>
  );
}