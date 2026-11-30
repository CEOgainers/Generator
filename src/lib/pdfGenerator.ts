import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { saveAs } from "file-saver";

interface DomBox {
  top: number;
  bottom: number;
  isHeading: boolean;
}

interface LinkBox {
  left: number;
  top: number;
  width: number;
  height: number;
  url: string;
}

/**
 * Generates a crisp multi-page (or strict single-page) PDF Blob from a rendered CV DOM element.
 * Uses smart DOM-boundary pagination so no line of text or bullet is ever sliced across pages,
 * and overlays clickable PDF link annotations for all hyperlinks (DOIs, LinkedIn, Email, etc.).
 */
export const createPdfBlobFromElement = async (
  element: HTMLElement,
  options: { isSinglePage?: boolean; europassBlueFrame?: boolean } = {}
): Promise<Blob> => {
  const { isSinglePage = false, europassBlueFrame = false } = options;

  // Ensure fonts & layout are settled
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const rootRect = element.getBoundingClientRect();
  const rootWidth = rootRect.width || element.offsetWidth || 816;
  const rootHeight = rootRect.height || element.scrollHeight || 1056;

  // Collect atomic elements for smart page breaking (avoid slicing mid-line or mid-bullet)
  const atomicSelector = [
    "h1",
    "h2",
    "h3",
    "li",
    "p",
    '[class*="bulletRow"]',
    '[class*="numberedRow"]',
    '[class*="eduItem"]',
    '[class*="refCard"]',
    '[class*="refItem"]',
    '[class*="experienceItem"]',
    '[class*="projectItem"]',
    '[class*="publicationItem"]',
    '[class*="activityItem"]',
    '[class*="referenceItem"]',
    '[class*="sectionTitle"]',
    '[class*="header"]',
    '[class*="plainText"]',
  ].join(", ");

  const atomicBoxes: DomBox[] = [];
  element.querySelectorAll(atomicSelector).forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.height <= 0 || r.width <= 0) return;
    const tag = el.tagName.toLowerCase();
    const cls = typeof el.className === "string" ? el.className : "";
    const isHeading = tag === "h1" || tag === "h2" || tag === "h3" || cls.includes("sectionTitle");
    atomicBoxes.push({
      top: r.top - rootRect.top,
      bottom: r.bottom - rootRect.top,
      isHeading,
    });
  });

  // Collect clickable hyperlinks for PDF link annotations
  const linkBoxes: LinkBox[] = [];
  element.querySelectorAll("a[href]").forEach((anchor) => {
    const a = anchor as HTMLAnchorElement;
    const href = a.getAttribute("href");
    if (!href) return;
    const r = a.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    linkBoxes.push({
      left: r.left - rootRect.left,
      top: r.top - rootRect.top,
      width: r.width,
      height: r.height,
      url: a.href,
    });
  });

  // Render full element to high-DPI canvas
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
    scrollX: 0,
    scrollY: 0,
    x: 0,
    y: 0,
    width: Math.ceil(rootWidth),
    height: Math.ceil(rootHeight),
    windowWidth: Math.max(816, Math.ceil(rootWidth)),
    windowHeight: Math.ceil(rootHeight),
    onclone: (clonedDoc, clonedEl) => {
      // Sanitize Tailwind v4 modern color functions (oklch, lab, lch, color-mix) that crash html2canvas
      clonedDoc.querySelectorAll("style").forEach((styleTag) => {
        const css = styleTag.textContent || "";
        if (/(oklch|oklab|lab|lch|color-mix)\(/i.test(css)) {
          styleTag.textContent = css
            .replace(/oklch\([^)]*\)/gi, "#1e293b")
            .replace(/oklab\([^)]*\)/gi, "#1e293b")
            .replace(/lab\([^)]*\)/gi, "#1e293b")
            .replace(/lch\([^)]*\)/gi, "#1e293b")
            .replace(/color-mix\([^)]*\)/gi, "#1e293b");
        }
      });

      clonedDoc.body.style.background = "#ffffff";
      if (clonedEl) {
        clonedEl.style.boxShadow = "none";
        clonedEl.style.margin = "0";
        clonedEl.style.maxWidth = "none";
      }
    },
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter", // 612 x 792 pt (8.5 x 11 in)
    compress: true,
  });

  const pdfWidth = 612;
  const pdfHeight = 792;
  const ptPerDomPx = pdfWidth / rootWidth;
  const canvasScaleX = canvas.width / rootWidth;
  const canvasScaleY = canvas.height / rootHeight;

  if (isSinglePage) {
    // Fit the entire CV cleanly on 1 Letter page
    const imgData = canvas.toDataURL("image/jpeg", 0.96);
    const naturalPdfHeight = rootHeight * ptPerDomPx;

    let drawWidth = pdfWidth;
    let drawHeight = naturalPdfHeight;
    let offsetX = 0;

    if (naturalPdfHeight > pdfHeight) {
      const shrink = (pdfHeight - 8) / naturalPdfHeight;
      drawWidth = pdfWidth * shrink;
      drawHeight = naturalPdfHeight * shrink;
      offsetX = (pdfWidth - drawWidth) / 2;
    }

    pdf.addImage(imgData, "JPEG", offsetX, 0, drawWidth, drawHeight, undefined, "FAST");

    const linkScale = drawWidth / rootWidth;
    linkBoxes.forEach((lnk) => {
      pdf.link(
        offsetX + lnk.left * linkScale,
        lnk.top * linkScale,
        lnk.width * linkScale,
        lnk.height * linkScale,
        { url: lnk.url }
      );
    });

    return pdf.output("blob");
  }

  // Multi-page smart pagination
  const pageDomHeight = pdfHeight / ptPerDomPx; // ~1056px for 816px width
  const subsequentTopMarginDom = europassBlueFrame ? 62 : 42; // Extra top room for blue frame on pages 2+
  const bottomMarginDom = europassBlueFrame ? 64 : 42; // Extra bottom room for blue frame on every page

  const slices: Array<{ startDomY: number; endDomY: number; topOffsetDom: number }> = [];
  let cursorY = 0;

  while (cursorY < rootHeight - 4) {
    const isFirstPage = slices.length === 0;
    const topOffsetDom = isFirstPage ? 0 : subsequentTopMarginDom;
    const availableDomHeight = pageDomHeight - topOffsetDom - bottomMarginDom;
    const maxEndDomY = cursorY + availableDomHeight;

    if (rootHeight - cursorY <= pageDomHeight - topOffsetDom) {
      // Remaining content fits on this page
      slices.push({
        startDomY: cursorY,
        endDomY: rootHeight,
        topOffsetDom,
      });
      break;
    }

    // Find safe breakY <= maxEndDomY that does not slice any atomic element
    let breakY = maxEndDomY;
    for (let pass = 0; pass < 3; pass++) {
      let adjusted = false;
      for (const box of atomicBoxes) {
        const boxHeight = box.bottom - box.top;
        // Skip huge wrapper containers; only respect individual items/headings
        if (boxHeight > availableDomHeight * 0.55) continue;

        if (box.top < breakY && box.bottom > breakY) {
          if (box.top > cursorY + 20) {
            breakY = box.top - 3;
            adjusted = true;
          }
        } else if (box.isHeading && box.bottom <= breakY && breakY - box.bottom < 52) {
          // Prevent orphaned section heading at bottom of page
          if (box.top > cursorY + 20) {
            breakY = box.top - 4;
            adjusted = true;
          }
        }
      }
      if (!adjusted) break;
    }

    // Safety fallback if no break found
    if (breakY <= cursorY + 40) {
      breakY = maxEndDomY;
    }

    slices.push({
      startDomY: cursorY,
      endDomY: breakY,
      topOffsetDom,
    });
    cursorY = breakY;
  }

  // Render each slice to a dedicated PDF page
  slices.forEach((slice, pageIdx) => {
    if (pageIdx > 0) {
      pdf.addPage("letter", "portrait");
    }

    const srcY = Math.max(0, Math.floor(slice.startDomY * canvasScaleY));
    const srcEnd = Math.min(canvas.height, Math.ceil(slice.endDomY * canvasScaleY));
    const srcH = Math.max(1, srcEnd - srcY);

    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = canvas.width;
    pageCanvas.height = srcH;
    const ctx = pageCanvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, canvas.width, srcH);
    }

    const sliceImg = pageCanvas.toDataURL("image/jpeg", 0.96);
    const drawY = slice.topOffsetDom * ptPerDomPx;
    const drawH = (slice.endDomY - slice.startDomY) * ptPerDomPx;

    pdf.addImage(sliceImg, "JPEG", 0, drawY, pdfWidth, drawH, undefined, "FAST");

    // Draw crisp vector Europass Classic light-blue corner frame on EVERY page
    if (europassBlueFrame) {
      pdf.setFillColor(140, 170, 212); // #8caad4
      // Top horizontal bar + left & right corner legs
      pdf.rect(0, 0, pdfWidth, 16.5, "F");
      pdf.rect(0, 16.5, 13.5, 41, "F");
      pdf.rect(pdfWidth - 13.5, 16.5, 13.5, 41, "F");
      // Bottom horizontal bar + left & right corner legs
      pdf.rect(0, pdfHeight - 16.5, pdfWidth, 16.5, "F");
      pdf.rect(0, pdfHeight - 16.5 - 41, 13.5, 41, "F");
      pdf.rect(pdfWidth - 13.5, pdfHeight - 16.5 - 41, 13.5, 41, "F");
    }

    // Overlay clickable link annotations belonging to this page slice
    linkBoxes.forEach((lnk) => {
      const centerDomY = lnk.top + lnk.height / 2;
      if (centerDomY >= slice.startDomY && centerDomY <= slice.endDomY) {
        const relY = lnk.top - slice.startDomY + slice.topOffsetDom;
        pdf.link(
          lnk.left * ptPerDomPx,
          relY * ptPerDomPx,
          lnk.width * ptPerDomPx,
          lnk.height * ptPerDomPx,
          { url: lnk.url }
        );
      }
    });
  });

  return pdf.output("blob");
};

export const downloadElementAsPdf = async (
  element: HTMLElement,
  filename: string,
  options: { isSinglePage?: boolean; europassBlueFrame?: boolean } = {}
): Promise<void> => {
  const blob = await createPdfBlobFromElement(element, options);
  saveAs(blob, filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
};
