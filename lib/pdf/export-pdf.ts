type PdfExportOptions = {
  title: string;
  pageElements: HTMLElement[];
};

type JsPdfConstructor = new (options: {
  format: string;
  orientation: string;
  unit: string;
}) => {
  addPage: () => void;
  addImage: (
    imageData: string,
    format: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => void;
  save: (fileName: string) => void;
};

type JsPdfModule = {
  jsPDF?: JsPdfConstructor;
  default?: {
    jsPDF?: JsPdfConstructor;
  };
};

function toFileName(title: string) {
  const normalized = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized.length > 0 ? normalized : "document";
}

function resolveJsPdfConstructor(module: JsPdfModule): JsPdfConstructor {
  const jsPDF = module.jsPDF ?? module.default?.jsPDF;

  if (typeof jsPDF !== "function") {
    throw new Error("PDF export is currently unavailable. Please refresh and try again.");
  }

  return jsPDF;
}

const MODERN_COLOR_FUNCTION_RE =
  /\b(?:lab|oklab|lch|oklch|color-mix|color)\s*\(/;

function extractBalancedCall(value: string, startIndex: number): string {
  let depth = 0;

  for (let i = startIndex; i < value.length; i++) {
    if (value[i] === "(") depth++;
    else if (value[i] === ")") {
      depth--;
      if (depth === 0) {
        return value.substring(startIndex, i + 1);
      }
    }
  }

  return value.substring(startIndex);
}

function toRgbaString(
  red: number,
  green: number,
  blue: number,
  alpha: number,
) {
  const normalizedAlpha = Number((alpha / 255).toFixed(3));

  if (normalizedAlpha >= 1) {
    return `rgb(${red}, ${green}, ${blue})`;
  }

  return `rgba(${red}, ${green}, ${blue}, ${normalizedAlpha})`;
}

function createColorResolver() {
  const canvas = document.createElement("canvas");
  canvas.height = 1;
  canvas.width = 1;

  const context = canvas.getContext("2d");
  const cache = new Map<string, string>();

  return (value: string) => {
    const normalized = value.trim();

    if (normalized.length === 0 || normalized === "auto") {
      return value;
    }

    if (normalized.toLowerCase() === "currentcolor") {
      return value;
    }

    const cachedValue = cache.get(normalized);

    if (cachedValue) {
      return cachedValue;
    }

    if (!context || (typeof CSS !== "undefined" && !CSS.supports("color", normalized))) {
      cache.set(normalized, value);
      return value;
    }

    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "rgba(0, 0, 0, 0)";
    context.fillStyle = normalized;
    context.fillRect(0, 0, 1, 1);

    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
    const resolvedValue = toRgbaString(red, green, blue, alpha);

    cache.set(normalized, resolvedValue);
    return resolvedValue;
  };
}

/**
 * Pre-fetch all stylesheet contents so they can be patched synchronously
 * inside html2canvas's onclone callback.
 */
async function prefetchStyleSheets(): Promise<Map<string, string>> {
  const sheets = new Map<string, string>();

  for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
    const href = link.getAttribute("href");
    if (!href) continue;

    try {
      const response = await fetch(href);
      sheets.set(href, await response.text());
    } catch {
      // Cross-origin or unavailable stylesheets are silently skipped.
    }
  }

  return sheets;
}

/**
 * Remove @supports blocks whose condition tests for modern color features
 * (lab, oklch, oklab, color-mix). The stylesheet already contains hex/rgb
 * fallback values outside these blocks, so the visual result is preserved
 * while keeping html2canvas compatible.
 */
function removeModernColorSupports(cssText: string): string {
  const pattern =
    /@supports\s+[^{]*(?:\blab\b|\bcolor-mix\b|\boklch\b|\boklab\b)[^{]*\{/g;

  let result = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(cssText)) !== null) {
    result += cssText.substring(lastIndex, match.index);

    let depth = 1;
    let i = match.index + match[0].length;

    while (i < cssText.length && depth > 0) {
      if (cssText[i] === "{") depth++;
      else if (cssText[i] === "}") depth--;
      i++;
    }

    lastIndex = i;
    pattern.lastIndex = i;
  }

  result += cssText.substring(lastIndex);
  return result;
}

/**
 * Safety-net pass: resolve any remaining modern color function calls
 * (lab(), oklch(), color-mix(), etc.) that survived the @supports removal.
 */
function resolveModernCSSColors(
  cssText: string,
  resolveColor: ReturnType<typeof createColorResolver>,
): string {
  if (!MODERN_COLOR_FUNCTION_RE.test(cssText)) {
    return cssText;
  }

  const pattern = /\b(?:lab|oklab|lch|oklch|color-mix|color)\s*\(/g;
  let result = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(cssText)) !== null) {
    const fullCall = extractBalancedCall(cssText, match.index);
    result += cssText.substring(lastIndex, match.index);
    result += resolveColor(fullCall);
    lastIndex = match.index + fullCall.length;
    pattern.lastIndex = lastIndex;
  }

  result += cssText.substring(lastIndex);
  return result;
}

function patchCSS(
  cssText: string,
  resolveColor: ReturnType<typeof createColorResolver>,
): string {
  return resolveModernCSSColors(
    removeModernColorSupports(cssText),
    resolveColor,
  );
}

/**
 * Replace <link> stylesheets with patched <style> elements in the cloned
 * document, and patch any existing <style> elements. This preserves the
 * full CSS cascade (layout, spacing, fonts) while making colors compatible
 * with html2canvas by downgrading modern color functions to rgb()/hex.
 */
function sanitizeClonedStyleSheets(
  clonedDocument: Document,
  rawStyleSheets: Map<string, string>,
  resolveColor: ReturnType<typeof createColorResolver>,
) {
  for (const link of Array.from(
    clonedDocument.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
  )) {
    const href = link.getAttribute("href");
    if (!href) continue;

    const rawCSS = rawStyleSheets.get(href);
    if (!rawCSS) continue;

    const style = clonedDocument.createElement("style");
    style.textContent = patchCSS(rawCSS, resolveColor);
    link.replaceWith(style);
  }

  for (const style of Array.from(clonedDocument.querySelectorAll("style"))) {
    if (
      style.textContent &&
      (MODERN_COLOR_FUNCTION_RE.test(style.textContent) ||
        /@supports\s+[^{]*(?:\blab\b|\bcolor-mix\b)/.test(style.textContent))
    ) {
      style.textContent = patchCSS(style.textContent, resolveColor);
    }
  }
}

export async function exportPdf({
  title,
  pageElements,
}: PdfExportOptions): Promise<void> {
  if (pageElements.length === 0) {
    return;
  }

  const [{ default: html2canvas }, jsPdfModule, rawStyleSheets] =
    await Promise.all([
      import("html2canvas"),
      import("jspdf/dist/jspdf.umd.min.js"),
      prefetchStyleSheets(),
    ]);

  const jsPDF = resolveJsPdfConstructor(jsPdfModule as JsPdfModule);
  const resolveColor = createColorResolver();

  const pdf = new jsPDF({
    format: "a4",
    orientation: "portrait",
    unit: "mm",
  });

  for (const [index, pageElement] of pageElements.entries()) {
    const canvas = await html2canvas(pageElement, {
      backgroundColor: "#ffffff",
      onclone: (clonedDocument) => {
        sanitizeClonedStyleSheets(clonedDocument, rawStyleSheets, resolveColor);
      },
      scale: 2,
      useCORS: true,
    });

    if (index > 0) {
      pdf.addPage();
    }

    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 210, 297);
  }

  pdf.save(`${toFileName(title)}.pdf`);
}
