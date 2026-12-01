import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type TemaItem = {
  slug: string;
  titulo: string;
  descricao: string | null;
  ordem: number;
  aulas: { count: number }[];
};
type SerieDados = { titulo: string; nivel: string; temas: TemaItem[] };

export default async function PaginaSerie({
  params,
}: {
  params: Promise<{ serie: string }>;
}) {
  const { serie: slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("series")
    .select("titulo, nivel, temas(slug, titulo, descricao, ordem, aulas(count))")
    .eq("slug", slug)
    .maybeSingle();

  if (!data) notFound();

  const serie = data as SerieDados;
  const temas = [...serie.temas].sort((a, b) => a.ordem - b.ordem);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/series" className="text-sm text-indigo-600 hover:underline">
        ← Todas as séries
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{serie.titulo}</h1>
      <p className="text-slate-600">{serie.nivel}</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {temas.map((t) => {
          const total = t.aulas[0]?.count ?? 0;
          return (
            <Link
              key={t.slug}
              href={`/series/${slug}/${t.slug}`}
              className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <h2 className="text-lg font-bold">{t.titulo}</h2>
              <p className="mt-2 text-sm text-slate-600">{t.descricao}</p>
              <span
                className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                  total > 0 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                }`}
              >
                {total > 0 ? `${total} ${total === 1 ? "aula" : "aulas"}` : "Videoaulas em breve"}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}