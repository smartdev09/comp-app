"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { X, Undo2, Trash2, ChevronLeft, ChevronRight, Loader2, ZoomIn, ZoomOut, Pencil, Hand } from "lucide-react";

interface Props {
  file: File;
  onDone: (redactedFile: File) => void;
  onSkip: () => void;
  onClose: () => void;
}

type BrushSize = "s" | "m" | "l";
const BRUSH_PX: Record<BrushSize, number> = { s: 20, m: 40, l: 70 };

interface Rect { x: number; y: number; w: number; h: number }

export function SlipRedactor({ file, onDone, onSkip, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // PDF state
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(0); // 0-indexed
  const [loadingPage, setLoadingPage] = useState(true);
  const [exporting, setExporting] = useState(false);
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  const [loadError, setLoadError] = useState<string | null>(null);

  // Per-page undo stacks (array of rect arrays snapshots)
  const pageRects = useRef<Rect[][]>([[]]); // pageRects.current[pageIndex] = rect[]

  // Canvas base image per page (rendered document page)
  const pageImages = useRef<HTMLImageElement[]>([]);
  const pdfDocRef = useRef<import("pdfjs-dist").PDFDocumentProxy | null>(null);

  // Drawing state
  const [mode, setMode] = useState<"draw" | "pan">("draw");
  const [brushSize, setBrushSize] = useState<BrushSize>("m");
  const drawing = useRef(false);
  const startPos = useRef<{ x: number; y: number } | null>(null);
  const liveRect = useRef<Rect | null>(null);
  const [zoom, setZoom] = useState(1);

  // ── Render helpers ───────────────────────────────────────────────────────

  function getCanvasCoords(e: React.MouseEvent | React.TouchEvent): { x: number; y: number } {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      const t = e.touches[0] ?? e.changedTouches[0];
      return { x: (t.clientX - rect.left) * scaleX, y: (t.clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  }

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = pageImages.current[currentPage];
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    for (const r of pageRects.current[currentPage] ?? []) {
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    if (liveRect.current) {
      const { x, y, w, h } = liveRect.current;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, w, h);
    }
  }, [currentPage]);

  // ── Load document ───────────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);

    async function loadImage() {
      setLoadingPage(true);
      const url = URL.createObjectURL(file);
      try {
        const img = new Image();
        // Set handlers BEFORE src to avoid a cache-hit race condition
        await new Promise<void>((res, rej) => {
          img.onload = () => res();
          img.onerror = () => rej(new Error(
            file.name.toLowerCase().endsWith(".heic") || file.name.toLowerCase().endsWith(".heif")
              ? "heic/heif images are not supported. please convert to jpg or png first."
              : "could not load image. please try a jpg, png, or pdf file."
          ));
          img.src = url;
        });
        if (cancelled) return;
        pageImages.current = [img];
        pageRects.current = [[]];
        setTotalPages(1);
        setCurrentPage(0);
        applyImageToCanvas(img, 0);
        setCanvasTrigger((n) => n + 1);
      } catch (err) {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "failed to load file.");
      } finally {
        URL.revokeObjectURL(url);
        if (!cancelled) setLoadingPage(false);
      }
    }

    async function loadPdf() {
      setLoadingPage(true);
      try {
        const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist");
        GlobalWorkerOptions.workerSrc = `/pdf.worker.min.mjs`;
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await getDocument({ data: arrayBuffer }).promise;
        if (cancelled) return;
        pdfDocRef.current = pdf;
        const n = pdf.numPages;
        pageImages.current = new Array(n).fill(null);
        pageRects.current = Array.from({ length: n }, () => []);
        setTotalPages(n);
        setCurrentPage(0);
        await renderPdfPage(pdf, 0);
        setCanvasTrigger((n) => n + 1);
      } catch (err) {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "failed to load pdf.");
      } finally {
        if (!cancelled) setLoadingPage(false);
      }
    }

    if (isPdf) loadPdf(); else loadImage();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  async function renderPdfPage(pdf: import("pdfjs-dist").PDFDocumentProxy, pageIdx: number) {
    if (pageImages.current[pageIdx]) {
      applyImageToCanvas(pageImages.current[pageIdx], pageIdx);
      return;
    }
    setLoadingPage(true);
    try {
      const page = await pdf.getPage(pageIdx + 1);
      const viewport = page.getViewport({ scale: 2 });
      const offscreen = document.createElement("canvas");
      offscreen.width = viewport.width;
      offscreen.height = viewport.height;
      const ctx = offscreen.getContext("2d")!;
      await page.render({ canvasContext: ctx, viewport }).promise;
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error(`failed to render page ${pageIdx + 1}`));
        img.src = offscreen.toDataURL("image/png");
      });
      pageImages.current[pageIdx] = img;
      applyImageToCanvas(img, pageIdx);
      setCanvasTrigger((n) => n + 1);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : `failed to render page ${pageIdx + 1}.`);
    } finally {
      setLoadingPage(false);
    }
  }

  function applyImageToCanvas(img: HTMLImageElement, pageIdx: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    for (const r of pageRects.current[pageIdx] ?? []) {
      ctx.fillStyle = "#000";
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
  }

  // canvasTrigger is bumped after async loads finish so the canvas always
  // gets a draw pass even if canvasRef.current was null mid-async.
  const [canvasTrigger, setCanvasTrigger] = useState(0);

  // Redraw whenever page, trigger, or rects change
  useEffect(() => { redrawCanvas(); }, [currentPage, redrawCanvas, canvasTrigger]);

  // ── Page navigation ──────────────────────────────────────────────────────

  async function goToPage(idx: number) {
    if (idx < 0 || idx >= totalPages) return;
    setCurrentPage(idx);
    if (isPdf && pdfDocRef.current && !pageImages.current[idx]) {
      await renderPdfPage(pdfDocRef.current, idx);
    } else if (pageImages.current[idx]) {
      applyImageToCanvas(pageImages.current[idx], idx);
    }
  }

  // ── Drawing events ───────────────────────────────────────────────────────

  // Mouse handlers (React synthetic events are fine for mouse)
  function onMouseDown(e: React.MouseEvent) {
    if (mode === "pan") return;
    drawing.current = true;
    startPos.current = getCanvasCoords(e);
  }

  function onMouseMove(e: React.MouseEvent) {
    if (mode === "pan" || !drawing.current || !startPos.current) return;
    const cur = getCanvasCoords(e);
    const minBrush = BRUSH_PX[brushSize];
    liveRect.current = {
      x: Math.min(startPos.current.x, cur.x),
      y: Math.min(startPos.current.y, cur.y),
      w: Math.max(Math.abs(cur.x - startPos.current.x), minBrush),
      h: Math.max(Math.abs(cur.y - startPos.current.y), minBrush),
    };
    redrawCanvas();
  }

  function onMouseUp() {
    if (mode === "pan" || !drawing.current || !startPos.current) return;
    drawing.current = false;
    if (liveRect.current) {
      pageRects.current[currentPage] = [...(pageRects.current[currentPage] ?? []), liveRect.current];
      liveRect.current = null;
      redrawCanvas();
    }
    startPos.current = null;
  }

  // Touch handlers — attached via useEffect with { passive: false } so
  // preventDefault() actually works and scroll is suppressed while drawing.
  const modeRef = useRef(mode);
  useEffect(() => { modeRef.current = mode; }, [mode]);

  const brushSizeRef = useRef(brushSize);
  useEffect(() => { brushSizeRef.current = brushSize; }, [brushSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function handleTouchStart(e: TouchEvent) {
      if (modeRef.current === "pan") return;
      e.preventDefault();
      drawing.current = true;
      const rect = canvas!.getBoundingClientRect();
      const scaleX = canvas!.width / rect.width;
      const scaleY = canvas!.height / rect.height;
      const t = e.touches[0];
      startPos.current = { x: (t.clientX - rect.left) * scaleX, y: (t.clientY - rect.top) * scaleY };
    }

    function handleTouchMove(e: TouchEvent) {
      if (modeRef.current === "pan" || !drawing.current || !startPos.current) return;
      e.preventDefault();
      const rect = canvas!.getBoundingClientRect();
      const scaleX = canvas!.width / rect.width;
      const scaleY = canvas!.height / rect.height;
      const t = e.touches[0];
      const cur = { x: (t.clientX - rect.left) * scaleX, y: (t.clientY - rect.top) * scaleY };
      const minBrush = BRUSH_PX[brushSizeRef.current];
      liveRect.current = {
        x: Math.min(startPos.current.x, cur.x),
        y: Math.min(startPos.current.y, cur.y),
        w: Math.max(Math.abs(cur.x - startPos.current.x), minBrush),
        h: Math.max(Math.abs(cur.y - startPos.current.y), minBrush),
      };
      redrawCanvas();
    }

    function handleTouchEnd(e: TouchEvent) {
      if (modeRef.current === "pan" || !drawing.current || !startPos.current) return;
      e.preventDefault();
      drawing.current = false;
      if (liveRect.current) {
        pageRects.current[currentPage] = [...(pageRects.current[currentPage] ?? []), liveRect.current];
        liveRect.current = null;
        redrawCanvas();
      }
      startPos.current = null;
    }

    canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });
    canvas.addEventListener("touchend", handleTouchEnd, { passive: false });
    return () => {
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchend", handleTouchEnd);
    };
  // currentPage is a dep because handleTouchEnd writes to pageRects.current[currentPage]
  }, [currentPage, redrawCanvas]);

  function handleUndo() {
    const rects = pageRects.current[currentPage];
    if (!rects || rects.length === 0) return;
    pageRects.current[currentPage] = rects.slice(0, -1);
    redrawCanvas();
  }

  function handleClearPage() {
    pageRects.current[currentPage] = [];
    redrawCanvas();
  }

  // ── Export ───────────────────────────────────────────────────────────────

  async function handleDone() {
    setExporting(true);
    try {
      // Ensure all pages have been rendered (render any not-yet-visited pages)
      if (isPdf && pdfDocRef.current) {
        for (let i = 0; i < totalPages; i++) {
          if (!pageImages.current[i]) {
            await renderPdfPage(pdfDocRef.current, i);
          }
        }
      }

      // Build one canvas per page with redactions burned in
      const exportCanvases: HTMLCanvasElement[] = pageImages.current.map((img, i) => {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        ctx.fillStyle = "#000";
        for (const r of pageRects.current[i] ?? []) {
          ctx.fillRect(r.x, r.y, r.w, r.h);
        }
        return c;
      });

      if (exportCanvases.length === 1) {
        // Single page — export as PNG directly
        const blob = await new Promise<Blob>((res) => exportCanvases[0].toBlob((b) => res(b!), "image/png"));
        const ext = isPdf ? "redacted.png" : file.name.replace(/\.[^.]+$/, ".redacted.png");
        onDone(new File([blob], ext, { type: "image/png" }));
      } else {
        // Multi-page PDF — zip all pages
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        for (let i = 0; i < exportCanvases.length; i++) {
          const blob = await new Promise<Blob>((res) => exportCanvases[i].toBlob((b) => res(b!), "image/png"));
          zip.file(`page-${i + 1}.png`, blob);
        }
        const zipBlob = await zip.generateAsync({ type: "blob" });
        const baseName = file.name.replace(/\.[^.]+$/, "");
        onDone(new File([zipBlob], `${baseName}-redacted.zip`, { type: "application/zip" }));
      }
    } finally {
      setExporting(false);
    }
  }

  // ── Zoom ─────────────────────────────────────────────────────────────────

  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));

  // ── Render ───────────────────────────────────────────────────────────────

  const currentPageHasRedactions = (pageRects.current[currentPage]?.length ?? 0) > 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-neutral-950/90 backdrop-blur-sm">
      {/* Header toolbar */}
      <div className="flex-shrink-0 bg-white border-b border-neutral-200 px-4 py-2.5 flex items-center gap-3">
        <span className="text-sm font-semibold text-neutral-900 flex-1 truncate hidden sm:block">
          redact sensitive info
        </span>

        {/* Brush size */}
        <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-0.5">
          {(["s", "m", "l"] as BrushSize[]).map((s) => (
            <button
              key={s}
              onClick={() => setBrushSize(s)}
              className={`w-7 h-7 text-xs font-semibold rounded-md transition-all ${
                brushSize === s
                  ? "bg-neutral-900 text-white shadow-sm"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Undo */}
        <button
          onClick={handleUndo}
          disabled={!currentPageHasRedactions}
          className="flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 disabled:opacity-30 transition-all"
          title="undo last redaction"
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">undo</span>
        </button>

        {/* Clear page */}
        <button
          onClick={handleClearPage}
          disabled={!currentPageHasRedactions}
          className="flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 disabled:opacity-30 transition-all"
          title="clear this page"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">clear page</span>
        </button>

        {/* Zoom controls */}
        <div className="hidden sm:flex items-center gap-1">
          <button onClick={zoomOut} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-500 transition-colors">
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs text-neutral-400 w-8 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={zoomIn} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-500 transition-colors">
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <button onClick={onClose} className="ml-1 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-500 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main area: canvas + optional thumbnail sidebar */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Thumbnail sidebar (desktop, multi-page) */}
        {isPdf && totalPages > 1 && (
          <div className="hidden md:flex flex-col gap-2 w-20 bg-neutral-900 border-r border-neutral-800 p-2 overflow-y-auto flex-shrink-0">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => goToPage(i)}
                className={`relative flex-shrink-0 w-full aspect-[3/4] rounded border-2 overflow-hidden transition-all ${
                  i === currentPage
                    ? "border-[#E4FF70] shadow-md"
                    : "border-neutral-700 opacity-60 hover:opacity-100 hover:border-neutral-500"
                }`}
                title={`page ${i + 1}`}
              >
                {pageImages.current[i] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pageImages.current[i].src}
                    alt={`page ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-neutral-800 flex items-center justify-center text-[10px] text-neutral-500">
                    {i + 1}
                  </div>
                )}
                {(pageRects.current[i]?.length ?? 0) > 0 && (
                  <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#E4FF70]" />
                )}
                <span className="absolute bottom-0.5 left-0 right-0 text-center text-[9px] text-neutral-300">
                  {i + 1}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Canvas area */}
        <div
          ref={containerRef}
          className="flex-1 overflow-auto bg-neutral-900 flex items-start justify-center p-4 relative"
        >
          {loadingPage && !loadError && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Loader2 className="w-6 h-6 text-neutral-400 animate-spin" />
            </div>
          )}
          {loadError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                <X className="w-5 h-5 text-red-400" />
              </div>
              <p className="text-sm font-medium text-white">{loadError}</p>
              <button
                onClick={onSkip}
                className="text-xs text-neutral-400 underline underline-offset-2 hover:text-white transition-colors"
              >
                skip redaction and continue anyway
              </button>
            </div>
          )}
          <canvas
            ref={canvasRef}
            className="rounded shadow-2xl max-w-none"
            style={{
              cursor: mode === "pan" ? "grab" : "crosshair",
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
              touchAction: mode === "pan" ? "auto" : "none",
              display: loadingPage ? "none" : "block",
            }}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
          />
        </div>
      </div>

      {/* Footer: page nav + action buttons */}
      <div className="flex-shrink-0 bg-white border-t border-neutral-200 px-4 py-3 flex items-center gap-3 flex-wrap sm:flex-nowrap">
        {/* Draw / Pan toggle — mobile only */}
        <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-0.5 md:hidden">
          <button
            onClick={() => setMode("draw")}
            className={`flex items-center gap-1.5 px-2.5 h-7 text-xs font-semibold rounded-md transition-all ${
              mode === "draw" ? "bg-neutral-900 text-white shadow-sm" : "text-neutral-500"
            }`}
          >
            <Pencil className="w-3 h-3" /> draw
          </button>
          <button
            onClick={() => setMode("pan")}
            className={`flex items-center gap-1.5 px-2.5 h-7 text-xs font-semibold rounded-md transition-all ${
              mode === "pan" ? "bg-neutral-900 text-white shadow-sm" : "text-neutral-500"
            }`}
          >
            <Hand className="w-3 h-3" /> pan
          </button>
        </div>

        {/* Page navigation */}
        {totalPages > 1 ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 0}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-500 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Mobile dot indicators */}
            <div className="flex items-center gap-1 md:hidden">
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
                <button
                  key={i}
                  onClick={() => goToPage(i)}
                  className={`rounded-full transition-all ${
                    i === currentPage
                      ? "w-2 h-2 bg-neutral-900"
                      : "w-1.5 h-1.5 bg-neutral-300"
                  }`}
                />
              ))}
              {totalPages > 7 && <span className="text-xs text-neutral-400">…</span>}
            </div>

            <span className="text-xs text-neutral-500 hidden md:block">
              page <span className="font-semibold text-neutral-900">{currentPage + 1}</span> of {totalPages}
            </span>

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages - 1}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-500 disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <div className="flex-1" />

        {/* Tip */}
        <p className="text-xs text-neutral-400 hidden sm:block">
          drag to cover your name, cnic, or bank details
        </p>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onSkip}
            className="px-3 h-9 text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
          >
            skip
          </button>
          <button
            onClick={handleDone}
            disabled={exporting}
            className="flex items-center gap-1.5 px-4 h-9 bg-[#E4FF70] text-neutral-900 text-sm font-semibold rounded-lg hover:bg-[#d4ef60] disabled:opacity-50 transition-colors"
          >
            {exporting ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> exporting…</>
            ) : (
              <>done <ChevronRight className="w-3.5 h-3.5" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
