"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUsuario } from "@/lib/useUsuario";
import AvisoLogin from "@/components/AvisoLogin";
import SeloProfessor from "@/components/SeloProfessor";
import { dataHora } from "@/lib/formatar";

type Publicacao = {
  id: string;
  autor_id: string;
  autor_nome: string;
  autor_papel: string;
  texto: string;
  criado_em: string;
};
type Pergunta = Publicacao & { titulo: string };

export default function PaginaPergunta() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { usuario, carregando } = useUsuario();

  const [pergunta, setPergunta] = useState<Pergunta | null>(null);
  const [respostas, setRespostas] = useState<Publicacao[]>([]);
  const [naoEncontrada, setNaoEncontrada] = useState(false);
  const [versao, setVersao] = useState(0);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!usuario) return;
    async function carregar() {
      const supabase = createClient();
      const { data: p } = await supabase.from("perguntas").select("*").eq("id", id).maybeSingle();
      if (!p) {
        setNaoEncontrada(true);
        return;
      }
      setPergunta(p as Pergunta);

      const { data: r } = await supabase
        .from("respostas")
        .select("*")
        .eq("pergunta_id", id)
        .order("criado_em");
      setRespostas((r ?? []) as Publicacao[]);
    }
    carregar();
  }, [usuario, id, versao]);

  const podeApagar = (autorId: string) =>
    !!usuario && (usuario.id === autorId || usuario.papel === "professor");

  async function responder(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);

    const { error } = await createClient()
      .from("respostas")
      .insert({ pergunta_id: id, texto: texto.trim() });

    setEnviando(false);
    if (error) {
      setErro("Não foi possível publicar a resposta.");
      return;
    }
    setTexto("");
    setVersao((v) => v + 1);
  }

  async function apagarResposta(respostaId: string) {
    if (!confirm("Apagar esta resposta?")) return;
    await createClient().from("respostas").delete().eq("id", respostaId);
    setVersao((v) => v + 1);
  }

  async function apagarPergunta() {
    if (!confirm("Apagar esta pergunta e todas as respostas?")) return;
    const { error } = await createClient().from("perguntas").delete().eq("id", id);
    if (error) {
      setErro("Não foi possível apagar a pergunta.");
      return;
    }
    router.push("/comunidade");
  }

  if (carregando) {
    return <p className="px-6 py-16 text-center text-slate-500">Carregando...</p>;
  }
  if (!usuario) return <AvisoLogin />;
  if (naoEncontrada) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="text-slate-600">Pergunta não encontrada.</p>
        <Link href="/comunidade" className="mt-4 inline-block text-indigo-600 hover:underline">
          Voltar à comunidade
        </Link>
      </div>
    );
  }
  if (!pergunta) {
    return <p className="px-6 py-16 text-center text-slate-500">Carregando...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link href="/comunidade" className="text-sm text-indigo-600 hover:underline">
        ← Comunidade
      </Link>

      <article className="mt-4 rounded-xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">{pergunta.titulo}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <span>{pergunta.autor_nome}</span>
          <SeloProfessor papel={pergunta.autor_papel} />
          <span>· {dataHora(pergunta.criado_em)}</span>
        </div>
        <p className="mt-4 whitespace-pre-wrap text-slate-700">{pergunta.texto}</p>
        {podeApagar(pergunta.autor_id) && (
          <button onClick={apagarPergunta} className="mt-4 text-sm text-red-600 hover:underline">
            Apagar pergunta
          </button>
        )}
      </article>

      <h2 className="mt-10 text-xl font-bold">
        {respostas.length} {respostas.length === 1 ? "resposta" : "respostas"}
      </h2>

      <div className="mt-4 space-y-4">
        {respostas.map((r) => (
          <div
            key={r.id}
            className={`rounded-xl p-5 shadow-sm ${
              r.autor_papel === "professor" ? "border border-indigo-200 bg-indigo-50" : "bg-white"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span className="font-medium text-slate-700">{r.autor_nome}</span>
              <SeloProfessor papel={r.autor_papel} />
              <span>· {dataHora(r.criado_em)}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-slate-700">{r.texto}</p>
            {podeApagar(r.autor_id) && (
              <button
                onClick={() => apagarResposta(r.id)}
                className="mt-3 text-sm text-red-600 hover:underline"
              >
                Apagar
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={responder} className="mt-8 space-y-3 rounded-xl bg-white p-6 shadow-sm">
        <label className="block text-sm font-medium">Sua resposta</label>
        <textarea
          required
          rows={4}
          maxLength={5000}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
        />
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button
          disabled={enviando}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {enviando ? "Publicando..." : "Responder"}
        </button>
      </form>
    </div>
  );
}