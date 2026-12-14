import { notFound } from "next/navigation";

import { PdfPage } from "@/components/pdf/PdfPage";
import { PdfViewer } from "@/components/pdf/PdfViewer";
import { documents } from "@/lib/documents";

export function generateStaticParams() {
  return documents.map(({ id }) => ({ docId: id }));
}

export default async function DocumentViewPage({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  const { docId } = await params;
  const document = documents.find(({ id }) => id === docId);

  if (!document) {
    notFound();
  }

  const pages = document.pages.map((page, index) => (
    <PdfPage key={page.id} pageNumber={index + 1}>
      {page.render()}
    </PdfPage>
  ));

  return (
    <main className="mx-auto h-screen w-full max-w-[1600px] px-4 py-8 md:px-8 md:py-10">
      <PdfViewer backHref="/" pages={pages} title={document.title} />
    </main>
  );
}
