import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Aula = {
  id: string;
  titulo: string;
  descricao: string | null;
  youtube_id: string;
  duracao_min: number | null;
  acesso: string;
  ordem: number;
};
type TemaDados = {
  titulo: string;
  descricao: string | null;
  series: { slug: string; titulo: string };
  aulas: Aula[];
};

export default async function PaginaTema({
  params,
}: {
  params: Promise<{ serie: string; tema: string }>;
}) {
  const { serie, tema } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("temas")
    .select(
      "titulo, descricao, series!inner(slug, titulo), aulas(id, titulo, descricao, youtube_id, duracao_min, acesso, ordem)"
    )
    .eq("slug", tema)
    .eq("series.slug", serie)
    .maybeSingle();

  if (!data) notFound();

  const dados = data as unknown as TemaDados;
  const aulas = [...dados.aulas].sort((a, b) => a.ordem - b.ordem);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link href={`/series/${serie}`} className="text-sm text-indigo-600 hover:underline">
        ← {dados.series.titulo}
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{dados.titulo}</h1>
      <p className="text-slate-600">{dados.descricao}</p>

      {aulas.length === 0 ? (
        <p className="mt-10 rounded-xl bg-white p-6 text-slate-500 shadow-sm">
          As videoaulas deste tema estarão disponíveis em breve.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {aulas.map((a) => (
            <Link
              key={a.id}
              href={`/aula/${a.id}`}
              className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://img.youtube.com/vi/${a.youtube_id}/mqdefault.jpg`}
                alt=""
                className="aspect-video w-full object-cover"
              />
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold">{a.titulo}</h2>
                  {a.acesso === "premium" && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      Premium
                    </span>
                  )}
                </div>
                {a.duracao_min && <p className="mt-1 text-sm text-slate-500">{a.duracao_min} min</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}