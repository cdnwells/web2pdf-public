"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Fragment,
  cloneElement,
  isValidElement,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { exportPdf } from "@/lib/pdf/export-pdf";

import { PDF_PAGE_HEIGHT, PDF_PAGE_WIDTH } from "./PdfPage";

type PdfViewerProps = {
  backHref: string;
  pages: React.ReactNode[];
  title: string;
};

const PAGE_GAP = 28;
const PAGE_SIDE_PEEK = 88;
const PAGE_SIDE_PADDING = PAGE_GAP + PAGE_SIDE_PEEK;
const VIEWER_STAGE_PADDING_Y = 24;
const VIEWER_STAGE_HEIGHT = PDF_PAGE_HEIGHT + VIEWER_STAGE_PADDING_Y * 2;
const PAGE_SWITCH_TRANSITION = {
  duration: 0.34,
  ease: [0.22, 1, 0.36, 1] as const,
};

function clonePageNode(node: React.ReactNode, key: string) {
  if (isValidElement(node)) {
    return cloneElement(node, { key });
  }

  return <Fragment key={key}>{node}</Fragment>;
}

export function PdfViewer({ backHref, pages, title }: PdfViewerProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [scale, setScale] = useState(1);
  const [stageViewportWidth, setStageViewportWidth] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const exportStageRef = useRef<HTMLDivElement>(null);
  const stageViewportRef = useRef<HTMLDivElement>(null);

  const totalPages = pages.length;
  const trackWidth =
    totalPages > 0
      ? totalPages * PDF_PAGE_WIDTH + (totalPages - 1) * PAGE_GAP
      : PDF_PAGE_WIDTH;
  const unscaledStageViewportWidth =
    stageViewportWidth > 0
      ? stageViewportWidth / scale
      : PDF_PAGE_WIDTH + PAGE_SIDE_PADDING * 2;
  const stageSidePadding = Math.max(
    PAGE_SIDE_PADDING,
    Math.round((unscaledStageViewportWidth - PDF_PAGE_WIDTH) / 2),
  );
  const trackOffset =
    totalPages > 0 ? -currentPage * (PDF_PAGE_WIDTH + PAGE_GAP) : 0;
  const scaledStageHeight = Math.max(
    420,
    Math.round(VIEWER_STAGE_HEIGHT * scale),
  );

  const goToPreviousPage = () => {
    setCurrentPage((page) => {
      if (page === 0) {
        return page;
      }

      return page - 1;
    });
  };

  const goToNextPage = () => {
    setCurrentPage((page) => {
      if (page >= totalPages - 1) {
        return page;
      }

      return page + 1;
    });
  };

  const handleKeyNavigation = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToPreviousPage();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      goToNextPage();
    }
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      handleKeyNavigation(event);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const viewportElement = stageViewportRef.current;

    if (!viewportElement) {
      return;
    }

    const updateScale = () => {
      const nextViewportWidth = viewportElement.clientWidth;
      const nextScale = Math.min(
        1,
        Math.max(
          0.2,
          nextViewportWidth / (PDF_PAGE_WIDTH + PAGE_SIDE_PADDING * 2),
        ),
      );

      setStageViewportWidth(nextViewportWidth);
      setScale(nextScale);
    };

    updateScale();

    const resizeObserver = new ResizeObserver(updateScale);
    resizeObserver.observe(viewportElement);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  async function handleExportClick() {
    if (!exportStageRef.current || totalPages === 0 || isExporting) {
      return;
    }

    const pageElements = Array.from(
      exportStageRef.current.querySelectorAll<HTMLElement>("[data-pdf-page]"),
    );

    if (pageElements.length === 0) {
      return;
    }

    try {
      setExportError(null);
      setIsExporting(true);
      await exportPdf({
        title,
        pageElements,
      });
    } catch (error) {
      console.error("PDF export failed", error);
      setExportError(
        error instanceof Error
          ? error.message
          : "PDF export failed. Please refresh and try again.",
      );
    } finally {
      setIsExporting(false);
    }
  }

  return (
  <>
    <section className="flex flex-col h-full">
      <header className="flex flex-col gap-4 rounded-[32px] border border-white/60 bg-white/80 px-5 py-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur md:flex-row md:items-center md:justify-between md:px-7">
        <div className="flex items-center gap-5">
          <Link
            className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-4 font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
            href={backHref}
          >
            Library
          </Link>
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-slate-400">
              Document Viewer
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
              {title}
            </h1>
          </div>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          <div className="flex gap-2">
            <button
              className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-45"
              disabled={totalPages === 0}
              onClick={() => window.print()}
              type="button"
            >
              Print
            </button>
            <button
              className={clsx(
                "inline-flex h-11 items-center justify-center rounded-full px-5 font-medium text-white transition",
                isExporting
                  ? "cursor-wait bg-slate-500"
                  : "bg-slate-950 hover:bg-slate-800",
              )}
              disabled={isExporting || totalPages === 0}
              onClick={handleExportClick}
              type="button"
            >
              {isExporting ? "Exporting…" : "Download PDF"}
            </button>
          </div>
          {exportError ? (
            <p
              aria-live="polite"
              className="max-w-xs text-sm text-rose-600"
              role="alert"
            >
              {exportError}
            </p>
          ) : null}
        </div>
      </header>

      <div className="flex flex-col h-full rounded-[36px] border border-slate-200/80 bg-[linear-gradient(180deg,#f8fafc_0%,#eef2f7_100%)] px-3 pt-4 mt-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] md:px-6 md:pt-6">
        <div
          className="flex items-center justify-center h-full overflow-hidden rounded-[28px] border border-dashed border-slate-300/70 bg-white/40 px-2 py-4 md:px-4 md:py-6"
          style={{ minHeight: scaledStageHeight }}
        >
          <div
            className="relative w-full overflow-hidden"
            ref={stageViewportRef}
            style={{ height: scaledStageHeight }}
          >
            <motion.div
              className="absolute left-0 top-0"
              style={{
                height: VIEWER_STAGE_HEIGHT,
                paddingLeft: stageSidePadding,
                paddingRight: stageSidePadding,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                width: trackWidth,
              }}
            >
              <motion.div
                animate={{ x: trackOffset }}
                className="absolute flex items-start"
                initial={false}
                style={{ gap: PAGE_GAP, top: VIEWER_STAGE_PADDING_Y }}
                transition={PAGE_SWITCH_TRANSITION}
              >
                {pages.map((page, index) => (
                  <div className="shrink-0" key={`viewer-page-shell-${index}`}>
                    {clonePageNode(page, `viewer-page-${index}`)}
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-slate-500">
            Page {totalPages === 0 ? 0 : currentPage + 1} / {totalPages}
          </p>
          <div className="flex gap-3">
            <button
              className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-4 font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-45"
              disabled={currentPage === 0}
              onClick={goToPreviousPage}
              type="button"
            >
              <span className="mb-[5.5px] mr-0.5">←</span> Previous
            </button>
            <button
              className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-4 font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-45"
              disabled={currentPage >= totalPages - 1}
              onClick={goToNextPage}
              type="button"
            >
              Next <span className="mb-[5.5px] ml-0.5">→</span>
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="pdf-export-stage pointer-events-none absolute -left-[20000px] top-0 flex flex-col gap-6 p-8"
        ref={exportStageRef}
      >
        {pages.map((page, index) =>
          clonePageNode(page, `export-page-${index}`),
        )}
      </div>

    </section>
    {mounted &&
      createPortal(
        <div className="pdf-print-stage">
          {pages.map((page, index) => (
            <div className="pdf-print-page" key={`print-page-${index}`}>
              {clonePageNode(page, `print-page-${index}`)}
            </div>
          ))}
        </div>,
        document.body,
      )}
  </>
  );
}
