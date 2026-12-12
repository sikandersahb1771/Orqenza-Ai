import React, { useState, useRef } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../../ThemeContext";
import { useToast } from "../../ToastContext";
import { SharedImageState } from "@/src/types/image-studio";
import { downloadDataUrl } from "@/src/lib/image-studio-utils";

interface ToolProps {
  imageState: SharedImageState;
  onUpdateImage: (updates: Partial<SharedImageState>) => void;
  onSwitchTool?: (toolId: string) => void;
}

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export const PdfToImageTool: React.FC<ToolProps> = ({
  onUpdateImage,
  onSwitchTool
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [pdfName, setPdfName] = useState<string>("");
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [outputFormat, setOutputFormat] = useState<"png" | "jpeg">("png");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      showToast("Please select a valid .pdf file", "error");
      return;
    }

    setPdfName(file.name);
    setIsLoading(true);
    setPages([]);

    try {
      const arrayBuffer = await file.arrayBuffer();
      // Dynamically load pdfjs to keep initial load swift
      const pdfjsLib = await import("pdfjs-dist");
      
      // Set worker source to CDN for smooth rendering without local worker bundling errors
      if (pdfjsLib.GlobalWorkerOptions) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || "3.11.174"}/pdf.worker.min.js`;
      }

      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;

      const renderedPages: RenderedPage[] = [];

      for (let i = 1; i <= Math.min(numPages, 10); i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 }); // 2x scale for sharp output

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        if (ctx) {
          // White background
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({
            canvasContext: ctx,
            viewport: viewport,
            canvas: canvas as any
          } as any).promise;

          const dataUrl = canvas.toDataURL(outputFormat === "png" ? "image/png" : "image/jpeg", 0.95);
          renderedPages.push({
            pageNumber: i,
            dataUrl,
            width: viewport.width,
            height: viewport.height
          });
        }
      }

      setPages(renderedPages);
      showToast(`Successfully extracted ${renderedPages.length} pages as high-resolution images!`, "success");
    } catch (err) {
      console.error(err);
      showToast("Error parsing PDF file. Please ensure it's not password-protected.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPage = (page: RenderedPage) => {
    const base = pdfName.replace(/\.[^/.]+$/, "");
    downloadDataUrl(page.dataUrl, `${base}-page-${page.pageNumber}.${outputFormat}`);
    showToast(`Page ${page.pageNumber} downloaded!`, "success");
  };

  const handleDownloadAll = () => {
    pages.forEach((page, idx) => {
      setTimeout(() => {
        const base = pdfName.replace(/\.[^/.]+$/, "");
        downloadDataUrl(page.dataUrl, `${base}-page-${page.pageNumber}.${outputFormat}`);
      }, idx * 300);
    });
    showToast(`Downloading all ${pages.length} pages...`, "success");
  };

  const handleSendToEditor = (page: RenderedPage) => {
    onUpdateImage({
      dataUrl: page.dataUrl,
      fileName: `${pdfName.replace(/\.[^/.]+$/, "")}-page-${page.pageNumber}.${outputFormat}`,
      width: page.width,
      height: page.height
    });
    if (onSwitchTool) {
      onSwitchTool("crop");
      showToast("Page loaded into Image Studio for cropping & editing!", "success");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          📑 PDF to Image Converter
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Extract pages from PDF documents into high-resolution PNG or JPG images.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload & Controls */}
        <div className={cn(
          "lg:col-span-5 p-6 rounded-[2rem] border shadow-xl space-y-6",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={handlePdfUpload}
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="p-8 rounded-2xl border-2 border-dashed border-white/15 hover:border-pink-500 bg-white/5 text-center cursor-pointer space-y-3 transition-all group"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-pink-500/20 text-pink-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileText className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-black text-white">Choose PDF File</p>
              <p className="text-xs text-zinc-400 mt-1">Upload any PDF document to extract pages</p>
            </div>
            <button
              type="button"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-pink-600 text-white"
            >
              Browse Document
            </button>
          </div>

          {/* Format Settings */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Output Image Format:
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOutputFormat("png")}
                className={cn(
                  "p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                  outputFormat === "png"
                    ? "bg-pink-600 border-pink-500 text-white"
                    : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                )}
              >
                PNG (Sharp & Lossless)
              </button>
              <button
                type="button"
                onClick={() => setOutputFormat("jpeg")}
                className={cn(
                  "p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                  outputFormat === "jpeg"
                    ? "bg-pink-600 border-pink-500 text-white"
                    : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                )}
              >
                JPG (Compact Size)
              </button>
            </div>
          </div>

          {pages.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-white/5">
              <div className="flex items-center justify-between text-xs text-zinc-300">
                <span>Total Extracted Pages:</span>
                <span className="font-bold text-pink-400">{pages.length} Pages</span>
              </div>

              <button
                type="button"
                onClick={handleDownloadAll}
                className={cn(
                  "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
                  theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" : "bg-pink-600 text-white"
                )}
              >
                <Download className="w-4 h-4" />
                <span>Download All Pages (ZIP/Bundle)</span>
              </button>
            </div>
          )}
        </div>

        {/* Page Previews */}
        <div className={cn(
          "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl space-y-4",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              {pdfName ? `Document: ${pdfName}` : "Extracted Page Previews"}
            </span>
            {pages.length > 0 && (
              <span className="text-xs font-bold text-emerald-400">{pages.length} Pages Ready</span>
            )}
          </div>

          {isLoading ? (
            <div className="py-20 text-center space-y-3">
              <Loader2 className="w-8 h-8 mx-auto text-pink-400 animate-spin" />
              <p className="text-xs font-bold text-zinc-300">Rendering PDF pages to ultra-clear images...</p>
            </div>
          ) : pages.length === 0 ? (
            <div className="py-20 text-center text-zinc-500 space-y-2">
              <FileText className="w-12 h-12 mx-auto text-zinc-600" />
              <p className="text-xs">Upload a PDF document to view and download page images</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
              {pages.map((p) => (
                <div
                  key={p.pageNumber}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="relative rounded-xl overflow-hidden bg-white shadow-sm border border-zinc-200 aspect-[1/1.414] flex items-center justify-center">
                    <img src={p.dataUrl} alt={`Page ${p.pageNumber}`} className="max-h-full object-contain" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-[10px] font-black text-white">
                      Page {p.pageNumber}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadPage(p)}
                      className="flex-1 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-pink-400" />
                      <span>Download</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendToEditor(p)}
                      className="px-2.5 py-1.5 rounded-xl bg-pink-500/15 text-pink-400 hover:bg-pink-500/25 text-xs font-bold cursor-pointer"
                      title="Open in Image Editor"
                    >
                      Edit →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
