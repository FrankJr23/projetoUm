import Link from "next/link";

export default function AvisoLogin() {
  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">Comunidade exclusiva para cadastrados</h1>
      <p className="mt-4 text-slate-600">
        Entre ou crie sua conta gratuita para ver as perguntas, tirar dúvidas e ajudar outros alunos.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/entrar"
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500"
        >
          Entrar
        </Link>
        <Link
          href="/cadastro"
          className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold hover:bg-slate-100"
        >
          Criar conta
        </Link>
      </div>
    </div>
  );
}