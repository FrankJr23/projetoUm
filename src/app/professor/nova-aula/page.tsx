"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type SerieComTemas = { titulo: string; temas: { id: string; titulo: string }[] };

function extrairYoutubeId(entrada: string): string | null {
  const texto = entrada.trim();
  if (/^[\w-]{11}$/.test(texto)) return texto;
  const m = texto.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}

export default function NovaAula() {
  const [autorizado, setAutorizado] = useState<boolean | null>(null);
  const [series, setSeries] = useState<SerieComTemas[]>([]);
  const [temaId, setTemaId] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [link, setLink] = useState("");
  const [duracao, setDuracao] = useState("");
  const [acesso, setAcesso] = useState("gratuito");
  const [ordem, setOrdem] = useState("1");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    async function carregar() {
      const supabase = createClient();
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) {
        setAutorizado(false);
        return;
      }
      const { data: p } = await supabase
        .from("profiles")
        .select("papel")
        .eq("id", u.user.id)
        .maybeSingle();

      if (p?.papel !== "professor") {
        setAutorizado(false);
        return;
      }
      setAutorizado(true);

      const { data: s } = await supabase
        .from("series")
        .select("titulo, temas(id, titulo)")
        .order("ordem");
      setSeries((s ?? []) as SerieComTemas[]);
    }
    carregar();
  }, []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    const youtubeId = extrairYoutubeId(link);
    if (!youtubeId) {
      setErro("Não consegui identificar o vídeo. Cole o link completo do YouTube.");
      return;
    }

    setEnviando(true);
    const supabase = createClient();
    const { error } = await supabase.from("aulas").insert({
      tema_id: temaId,
      titulo,
      descricao: descricao || null,
      youtube_id: youtubeId,
      duracao_min: duracao ? Number(duracao) : null,
      acesso,
      ordem: Number(ordem) || 1,
    });
    setEnviando(false);

    if (error) {
      setErro("Não foi possível salvar a aula: " + error.message);
      return;
    }
    setMensagem("Aula cadastrada com sucesso!");
    setTitulo("");
    setDescricao("");
    setLink("");
    setDuracao("");
    setOrdem(String((Number(ordem) || 1) + 1));
  }

  if (autorizado === null) {
    return <p className="px-6 py-16 text-center text-slate-500">Carregando...</p>;
  }

  if (!autorizado) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="text-slate-600">Esta área é restrita ao professor.</p>
        <Link href="/entrar" className="mt-4 inline-block text-indigo-600 hover:underline">
          Entrar
        </Link>
      </div>
    );
  }

  const campo =
    "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500";

  return (
    <div className="mx-auto max-w-xl px-6 py-12">
      <h1 className="text-3xl font-bold">Cadastrar aula</h1>

      <form onSubmit={enviar} className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium">Série e tema</label>
          <select required value={temaId} onChange={(e) => setTemaId(e.target.value)} className={campo}>
            <option value="">Escolha...</option>
            {series.map((s) => (
              <optgroup key={s.titulo} label={s.titulo}>
                {s.temas.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.titulo}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Título da aula</label>
          <input required value={titulo} onChange={(e) => setTitulo(e.target.value)} className={campo} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Descrição (opcional)</label>
          <textarea rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} className={campo} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Link do vídeo no YouTube</label>
          <input required value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/..." className={campo} />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Duração (min)</label>
            <input type="number" min={1} value={duracao} onChange={(e) => setDuracao(e.target.value)} className={campo} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Ordem</label>
            <input type="number" min={1} value={ordem} onChange={(e) => setOrdem(e.target.value)} className={campo} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Acesso</label>
            <select value={acesso} onChange={(e) => setAcesso(e.target.value)} className={campo}>
              <option value="gratuito">Gratuito</option>
              <option value="premium">Premium</option>
            </select>
          </div>
        </div>

        {erro && <p className="text-sm text-red-600">{erro}</p>}
        {mensagem && <p className="text-sm text-emerald-600">{mensagem}</p>}

        <button
          disabled={enviando}
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {enviando ? "Salvando..." : "Salvar aula"}
        </button>
      </form>
    </div>
  );
}