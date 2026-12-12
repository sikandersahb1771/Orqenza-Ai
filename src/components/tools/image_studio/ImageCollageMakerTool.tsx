import React, { useState, useEffect, useRef } from "react";
import { Download, LayoutGrid, Plus, Trash2 } from "lucide-react";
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

export const ImageCollageMakerTool: React.FC<ToolProps> = ({
  imageState
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [collagePhotos, setCollagePhotos] = useState<string[]>(() => {
    return imageState.dataUrl ? [imageState.dataUrl] : [];
  });
  const [layoutMode, setLayoutMode] = useState<"2-side" | "2-stack" | "3-split" | "4-grid" | "6-grid">("4-grid");
  const [gap, setGap] = useState<number>(12); // px
  const [borderRadius, setBorderRadius] = useState<number>(12); // px
  const [bgColor, setBgColor] = useState<string>("#18181b");
  const [collageUrl, setCollageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCollagePhotos((prev) => [...prev, event.target?.result as string].slice(0, 6));
      };
      reader.readAsDataURL(file);
    });
    showToast("Added photos to collage!", "success");
  };

  const removePhoto = (index: number) => {
    setCollagePhotos((prev) => prev.filter((_, i) => i !== index));
  };

  // Render Collage on Canvas
  useEffect(() => {
    if (collagePhotos.length === 0) {
      setCollageUrl(null);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1200;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Fill background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const pad = gap;
    const loadImgs = Promise.all(
      collagePhotos.map(
        (src) =>
          new Promise<HTMLImageElement>((resolve) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.src = src;
          })
      )
    );

    loadImgs.then((loadedImgs) => {
      const drawCell = (img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
        ctx.save();
        // Clip rounded corners
        ctx.beginPath();
        ctx.moveTo(x + borderRadius, y);
        ctx.arcTo(x + w, y, x + w, y + h, borderRadius);
        ctx.arcTo(x + w, y + h, x, y + h, borderRadius);
        ctx.arcTo(x, y + h, x, y, borderRadius);
        ctx.arcTo(x, y, x + w, y, borderRadius);
        ctx.closePath();
        ctx.clip();

        // Cover crop into cell
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const cellRatio = w / h;
        let sWidth = img.naturalWidth;
        let sHeight = img.naturalHeight;
        let sx = 0;
        let sy = 0;

        if (imgRatio > cellRatio) {
          sWidth = img.naturalHeight * cellRatio;
          sx = (img.naturalWidth - sWidth) / 2;
        } else {
          sHeight = img.naturalWidth / cellRatio;
          sy = (img.naturalHeight - sHeight) / 2;
        }

        ctx.drawImage(img, sx, sy, sWidth, sHeight, x, y, w, h);
        ctx.restore();
      };

      const count = loadedImgs.length;

      if (count === 1) {
        drawCell(loadedImgs[0], pad, pad, canvas.width - pad * 2, canvas.height - pad * 2);
      } else if (count === 2 || layoutMode === "2-side" || layoutMode === "2-stack") {
        if (layoutMode === "2-stack") {
          const cellH = (canvas.height - pad * 3) / 2;
          drawCell(loadedImgs[0], pad, pad, canvas.width - pad * 2, cellH);
          if (loadedImgs[1]) drawCell(loadedImgs[1], pad, pad * 2 + cellH, canvas.width - pad * 2, cellH);
        } else {
          const cellW = (canvas.width - pad * 3) / 2;
          drawCell(loadedImgs[0], pad, pad, cellW, canvas.height - pad * 2);
          if (loadedImgs[1]) drawCell(loadedImgs[1], pad * 2 + cellW, pad, cellW, canvas.height - pad * 2);
        }
      } else if (count === 3 || layoutMode === "3-split") {
        const leftW = (canvas.width - pad * 3) * 0.55;
        const rightW = canvas.width - pad * 3 - leftW;
        const rightH = (canvas.height - pad * 3) / 2;
        drawCell(loadedImgs[0], pad, pad, leftW, canvas.height - pad * 2);
        if (loadedImgs[1]) drawCell(loadedImgs[1], pad * 2 + leftW, pad, rightW, rightH);
        if (loadedImgs[2]) drawCell(loadedImgs[2], pad * 2 + leftW, pad * 2 + rightH, rightW, rightH);
      } else if (count === 4 || layoutMode === "4-grid") {
        const cellW = (canvas.width - pad * 3) / 2;
        const cellH = (canvas.height - pad * 3) / 2;
        drawCell(loadedImgs[0], pad, pad, cellW, cellH);
        if (loadedImgs[1]) drawCell(loadedImgs[1], pad * 2 + cellW, pad, cellW, cellH);
        if (loadedImgs[2]) drawCell(loadedImgs[2], pad, pad * 2 + cellH, cellW, cellH);
        if (loadedImgs[3]) drawCell(loadedImgs[3], pad * 2 + cellW, pad * 2 + cellH, cellW, cellH);
      } else {
        // 5 or 6 photos: 3x2 Grid
        const cols = 3;
        const rows = 2;
        const cellW = (canvas.width - pad * (cols + 1)) / cols;
        const cellH = (canvas.height - pad * (rows + 1)) / rows;
        for (let i = 0; i < loadedImgs.length; i++) {
          const c = i % cols;
          const r = Math.floor(i / cols);
          drawCell(loadedImgs[i], pad + c * (cellW + pad), pad + r * (cellH + pad), cellW, cellH);
        }
      }

      setCollageUrl(canvas.toDataURL("image/jpeg", 0.95));
    });
  }, [collagePhotos, layoutMode, gap, borderRadius, bgColor]);

  const handleDownload = () => {
    if (!collageUrl) return;
    downloadDataUrl(collageUrl, `photo-collage-${collagePhotos.length}pics.jpg`);
    showToast("Collage downloaded in ultra-clear 1200×1200 resolution!", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          🖼️ Image Collage Maker
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Combine 2 to 6 photos into modern geometric collage grids with customizable margins, gaps, and borders.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className={cn(
          "lg:col-span-5 p-6 rounded-[2rem] border shadow-xl space-y-5",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          {/* Photo Management */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Collage Photos ({collagePhotos.length}/6)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleUploadPhotos}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={collagePhotos.length >= 6}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white flex items-center gap-1.5 cursor-pointer transition-all shadow-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Photos</span>
              </button>
            </div>

            {/* Photo Thumbnails */}
            {collagePhotos.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-8 rounded-2xl border-2 border-dashed border-white/15 hover:border-pink-500 text-center cursor-pointer space-y-2"
              >
                <LayoutGrid className="w-8 h-8 mx-auto text-zinc-500" />
                <p className="text-xs font-bold text-zinc-300">Upload 2 to 6 photos</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {collagePhotos.map((photo, idx) => (
                  <div key={idx} className="relative group rounded-xl overflow-hidden aspect-square border border-white/10">
                    <img src={photo} alt="Thumb" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute top-1 right-1 p-1 rounded-md bg-black/70 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Layout Presets */}
          <div className="space-y-2 pt-2 border-t border-white/5">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Grid Style:</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "4-grid", label: "2×2 Grid" },
                { id: "3-split", label: "Split Hero" },
                { id: "2-side", label: "Side-by-Side" },
                { id: "2-stack", label: "Stacked" },
                { id: "6-grid", label: "3×2 Grid" }
              ].map((layout) => (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => setLayoutMode(layout.id as any)}
                  className={cn(
                    "p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center",
                    layoutMode === layout.id
                      ? "bg-pink-600 border-pink-500 text-white"
                      : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                  )}
                >
                  {layout.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gap & Spacing Sliders */}
          <div className="space-y-3 pt-2 border-t border-white/5">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Photo Spacing Gap:</span>
                <span className="text-pink-400 font-mono">{gap}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="32"
                value={gap}
                onChange={(e) => setGap(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Corner Rounding:</span>
                <span className="text-pink-400 font-mono">{borderRadius}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="28"
                value={borderRadius}
                onChange={(e) => setBorderRadius(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Background Border Colors */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-zinc-400">Background Margin Color:</span>
              <div className="flex items-center gap-2">
                {[
                  { label: "Dark", hex: "#18181b" },
                  { label: "White", hex: "#ffffff" },
                  { label: "Soft Gray", hex: "#71717a" },
                  { label: "Pink", hex: "#ec4899" }
                ].map((bg) => (
                  <button
                    key={bg.hex}
                    type="button"
                    onClick={() => setBgColor(bg.hex)}
                    className={cn(
                      "w-7 h-7 rounded-lg border-2 cursor-pointer transition-transform",
                      bgColor === bg.hex ? "border-pink-500 scale-110" : "border-white/20"
                    )}
                    style={{ backgroundColor: bg.hex }}
                    title={bg.label}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Download */}
          <button
            type="button"
            onClick={handleDownload}
            disabled={collagePhotos.length === 0}
            className={cn(
              "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
              theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" : "bg-pink-600 text-white"
            )}
          >
            <Download className="w-4 h-4" />
            <span>Download High-Res Collage (1200×1200 px)</span>
          </button>
        </div>

        {/* Preview */}
        <div className={cn(
          "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Collage Canvas</span>
            <span className="text-xs font-bold text-pink-400">
              {collagePhotos.length} Photos • 1200 × 1200 Square
            </span>
          </div>

          <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
            {collageUrl ? (
              <img
                src={collageUrl}
                alt="Collage Preview"
                className="max-h-[380px] w-auto aspect-square object-contain rounded-2xl shadow-2xl border border-white/10"
              />
            ) : (
              <div className="text-center text-zinc-500 space-y-2">
                <LayoutGrid className="w-12 h-12 mx-auto text-zinc-600" />
                <p className="text-xs">Add 2 or more photos to generate live collage preview</p>
              </div>
            )}
          </div>

          <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
            📸 Square 1:1 format is ideal for Instagram posts and Facebook photo grids.
          </div>
        </div>
      </div>
    </div>
  );
};
