import clsx from "clsx";
import type { ReactNode } from "react";

export const PDF_PAGE_WIDTH = 794;
export const PDF_PAGE_HEIGHT = 1123;

type PdfPageProps = {
  children: ReactNode;
  className?: string;
  pageNumber?: number;
};

export function PdfPage({ children, className, pageNumber }: PdfPageProps) {
  return (
    <article
      className={clsx(
        "relative flex h-[1123px] w-[794px] shrink-0 flex-col overflow-hidden rounded-[28px] border border-slate-200/90 bg-white p-16 text-slate-950 shadow-[0_32px_80px_rgba(15,23,42,0.14)]",
        className,
      )}
      data-page-number={pageNumber}
      data-pdf-page
    >
      {children}
    </article>
  );
}
