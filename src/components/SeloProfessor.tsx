export default function SeloProfessor({ papel }: { papel: string }) {
  if (papel !== "professor") return null;
  return (
    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
      Professor
    </span>
  );
}