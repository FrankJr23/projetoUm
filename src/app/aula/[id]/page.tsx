import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type AulaDados = {
  titulo: string;
  descricao: string | null;
  youtube_id: string;
  acesso: string;
  temas: { slug: string; titulo: string; series: { slug: string; titulo: string } };
};

export default async function PaginaAula({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("aulas")
    .select("titulo, descricao, youtube_id, acesso, temas(slug, titulo, series(slug, titulo))")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const aula = data as unknown as AulaDados;

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <Link
        href={`/series/${aula.temas.series.slug}/${aula.temas.slug}`}
        className="text-sm text-indigo-600 hover:underline"
      >
        ← {aula.temas.series.titulo} · {aula.temas.titulo}
      </Link>

      <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-black shadow">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${aula.youtube_id}`}
          title={aula.titulo}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>

      <div className="mt-6 flex items-center gap-3">
        <h1 className="text-2xl font-bold">{aula.titulo}</h1>
        {aula.acesso === "premium" && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
            Premium
          </span>
        )}
      </div>
      {aula.descricao && <p className="mt-3 text-slate-600">{aula.descricao}</p>}
    </div>
  );
}