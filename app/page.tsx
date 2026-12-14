import Link from "next/link";
import { documents } from "@/lib/documents";

export default function Library() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <p className="font-mono text-xs uppercase tracking-widest text-amber-800">Paperframe / Web2PDF</p>
      <h1 className="mt-5 text-4xl font-semibold tracking-tight">Document library</h1>
      <p className="mt-3 mb-10 text-slate-600">Preview an A4 layout, print it or download a PDF.</p>
      <ul className="space-y-4">
        {documents.map(({ id, title, summary, pages }) => (
          <li key={id}>
            <Link className="block rounded-2xl border border-slate-200 bg-white p-7 shadow-sm hover:border-amber-600 focus-visible:outline-amber-700" href={`/documents/${id}/view/`}>
              <span className="float-right text-sm text-slate-600">{pages.length} {pages.length === 1 ? "page" : "pages"}</span>
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="mt-2 text-slate-600">{summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
