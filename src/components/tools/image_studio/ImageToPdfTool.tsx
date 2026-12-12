import React, { useState, useRef } from "react";
import { Download, FileText, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { jsPDF } from "jspdf";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../../ThemeContext";
import { useToast } from "../../ToastContext";
import { SharedImageState } from "@/src/types/image-studio";
import { formatBytes } from "@/src/lib/image-studio-utils";

interface ToolProps {
  imageState: SharedImageState;
  onUpdateImage: (updates: Partial<SharedImageState>) => void;
  onSwitchTool?: (toolId: string) => void;
}

interface PdfImageItem {
  id: string;
  dataUrl: string;
  name: string;
  size: number;
}

export const ImageToPdfTool: React.FC<ToolProps> = ({
  imageState,
  onSwitchTool
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [images, setImages] = useState<PdfImageItem[]>(() => {
    if (imageState.dataUrl) {
      return [{
        id: "initial-1",
        dataUrl: imageState.dataUrl,
        name: imageState.fileName || "image-1.jpg",
        size: imageState.fileSize || 250000
      }];
    }
    return [];
  });

  const [pageSize, setPageSize] = useState<"a4" | "letter" | "fit">("a4");
  const [orientation, setOrientation] = useState<"p" | "l">("p");
  const [margin, setMargin] = useState<number>(10); // mm
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setImages((prev) => [
          ...prev,
          {
            id: Math.random().toString(36).substring(2, 9),
            dataUrl,
            name: file.name,
            size: file.size
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
    showToast(`Added images to PDF queue`, "success");
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const moveItem = (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= images.length) return;
    const copy = [...images];
    const temp = copy[index];
    copy[index] = copy[targetIdx];
    copy[targetIdx] = temp;
    setImages(copy);
  };

  const generateAndDownloadPdf = async () => {
    if (images.length === 0) {
      showToast("Please add at least one image first.", "error");
      return;
    }

    setIsGenerating(true);
    try {
      // Create jsPDF document
      const doc = new jsPDF({
        orientation,
        unit: "mm",
        format: pageSize === "fit" ? "a4" : pageSize
      });

      for (let i = 0; i < images.length; i++) {
        if (i > 0) {
          doc.addPage(pageSize === "fit" ? "a4" : pageSize, orientation);
        }

        const item = images[i];
        const imgObj = await new Promise<HTMLImageElement>((res) => {
          const img = new Image();
          img.onload = () => res(img);
          img.src = item.dataUrl;
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        const availW = pageWidth - margin * 2;
        const availH = pageHeight - margin * 2;

        const imgRatio = imgObj.naturalWidth / imgObj.naturalHeight;
        let renderW = availW;
        let renderH = availW / imgRatio;

        if (renderH > availH) {
          renderH = availH;
          renderW = availH * imgRatio;
        }

        const posX = margin + (availW - renderW) / 2;
        const posY = margin + (availH - renderH) / 2;

        doc.addImage(item.dataUrl, "JPEG", posX, posY, renderW, renderH);
      }

      doc.save("compiled-images.pdf");
      showToast(`PDF document generated with ${images.length} pages!`, "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to generate PDF.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          📄 Image to PDF Converter
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Convert one or multiple images into a clean, professional multi-page PDF document.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* PDF Settings & Page List */}
        <div className={cn(
          "lg:col-span-6 p-6 rounded-[2rem] border shadow-xl space-y-6",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
              Document Pages ({images.length})
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleAddFiles}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-pink-600 hover:bg-pink-500 text-white flex items-center gap-1.5 cursor-pointer transition-all shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add More Photos</span>
            </button>
          </div>

          {/* Image List */}
          {images.length === 0 ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-12 rounded-2xl border-2 border-dashed border-white/15 hover:border-pink-500 text-center cursor-pointer space-y-3"
            >
              <FileText className="w-10 h-10 mx-auto text-zinc-500" />
              <p className="text-xs font-bold text-zinc-300">Click to upload photos for your PDF</p>
              <p className="text-[11px] text-zinc-500">Supports JPG, PNG, WebP (combine multiple)</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {images.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-pink-400 shrink-0">
                      {idx + 1}
                    </span>
                    <img src={item.dataUrl} alt="Thumb" className="w-10 h-10 object-cover rounded-xl shrink-0" />
                    <div className="truncate">
                      <p className="text-xs font-bold text-white truncate">{item.name}</p>
                      <p className="text-[10px] text-zinc-400">{formatBytes(item.size)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, "up")}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                      title="Move Page Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, "down")}
                      disabled={idx === images.length - 1}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                      title="Move Page Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(item.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 cursor-pointer"
                      title="Remove Page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PDF Page Format Options */}
          <div className="space-y-3 pt-3 border-t border-white/5">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Page Layout & Margins:
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-zinc-400">Page Size</label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-white outline-none"
                >
                  <option value="a4" className="bg-zinc-900">A4 Standard (210 × 297 mm)</option>
                  <option value="letter" className="bg-zinc-900">US Letter (8.5 × 11 in)</option>
                  <option value="fit" className="bg-zinc-900">Fit to Image Size</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-zinc-400">Orientation</label>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-white outline-none"
                >
                  <option value="p" className="bg-zinc-900">Portrait (Vertical)</option>
                  <option value="l" className="bg-zinc-900">Landscape (Horizontal)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Page Margin:</span>
                <span className="text-pink-400 font-mono">{margin} mm</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                step="5"
                value={margin}
                onChange={(e) => setMargin(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Download Button */}
          <button
            type="button"
            onClick={generateAndDownloadPdf}
            disabled={images.length === 0 || isGenerating}
            className={cn(
              "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
              theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" : "bg-pink-600 text-white"
            )}
          >
            <Download className="w-4 h-4" />
            <span>{isGenerating ? "Generating PDF..." : `Download Multi-Page PDF (${images.length} Pages)`}</span>
          </button>
        </div>

        {/* Live Preview of Page 1 */}
        <div className={cn(
          "lg:col-span-6 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Document Preview (Page 1)</span>
            <span className="text-xs font-bold text-pink-400 uppercase">
              {pageSize.toUpperCase()} • {orientation === "p" ? "Portrait" : "Landscape"}
            </span>
          </div>

          <div className="my-auto py-6 max-w-full flex items-center justify-center">
            {images.length > 0 ? (
              <div className="relative p-4 bg-white rounded-xl shadow-2xl border border-zinc-200 max-h-[380px] aspect-[1/1.414] flex items-center justify-center overflow-hidden">
                <img
                  src={images[0].dataUrl}
                  alt="Page 1 Preview"
                  className="max-h-full max-w-full object-contain rounded-md"
                />
              </div>
            ) : (
              <div className="text-center text-zinc-500 space-y-2">
                <FileText className="w-12 h-12 mx-auto text-zinc-600" />
                <p className="text-xs">Add photos to preview the generated PDF pages</p>
              </div>
            )}
          </div>

          {onSwitchTool && (
            <div className="w-full pt-4 border-t border-white/5 flex items-center justify-between text-xs">
              <span className="text-zinc-400">Have a PDF to convert back to images?</span>
              <button
                type="button"
                onClick={() => onSwitchTool("pdf-to-image")}
                className="px-3 py-1.5 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400 font-bold text-xs hover:bg-pink-500/25 transition-all cursor-pointer"
              >
                PDF to Image →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
