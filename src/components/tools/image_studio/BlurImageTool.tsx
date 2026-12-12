import React, { useState, useEffect } from "react";
import { Download } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../../ThemeContext";
import { useToast } from "../../ToastContext";
import { SharedImageState } from "@/src/types/image-studio";
import { SharedImageDropzone } from "./SharedImageDropzone";
import { downloadDataUrl } from "@/src/lib/image-studio-utils";

interface ToolProps {
  imageState: SharedImageState;
  onUpdateImage: (updates: Partial<SharedImageState>) => void;
  onSwitchTool?: (toolId: string) => void;
}

export const BlurImageTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [blurMode, setBlurMode] = useState<"entire" | "area">("entire");
  const [blurRadius, setBlurRadius] = useState<number>(12); // px
  // Area blur coordinates
  const [areaX, setAreaX] = useState<number>(100);
  const [areaY, setAreaY] = useState<number>(100);
  const [areaW, setAreaW] = useState<number>(250);
  const [areaH, setAreaH] = useState<number>(150);
  const [blurredUrl, setBlurredUrl] = useState<string | null>(null);

  useEffect(() => {
    if (imageState.width && imageState.height) {
      setAreaX(Math.round(imageState.width * 0.25));
      setAreaY(Math.round(imageState.height * 0.25));
      setAreaW(Math.round(imageState.width * 0.5));
      setAreaH(Math.round(imageState.height * 0.3));
    }
  }, [imageState.width, imageState.height]);

  useEffect(() => {
    if (!imageState.dataUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (blurMode === "entire") {
        ctx.filter = `blur(${blurRadius}px)`;
        ctx.drawImage(img, 0, 0);
      } else {
        // Draw normal base image
        ctx.drawImage(img, 0, 0);

        // Create blurred overlay cropped to region
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempCtx = tempCanvas.getContext("2d");
        if (tempCtx) {
          tempCtx.filter = `blur(${blurRadius}px)`;
          tempCtx.drawImage(img, 0, 0);

          // Clip to selected censor box
          ctx.save();
          ctx.beginPath();
          ctx.rect(areaX, areaY, areaW, areaH);
          ctx.clip();
          ctx.drawImage(tempCanvas, 0, 0);
          ctx.restore();

          // Draw subtle dashed boundary box so user sees where blur was placed
          ctx.strokeStyle = "rgba(236, 72, 153, 0.6)";
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.strokeRect(areaX, areaY, areaW, areaH);
        }
      }

      setBlurredUrl(canvas.toDataURL("image/jpeg", 0.95));
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, blurMode, blurRadius, areaX, areaY, areaW, areaH]);

  const handleDownload = () => {
    if (!blurredUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + "-blurred.jpg";
    downloadDataUrl(blurredUrl, name);
    showToast("Blurred image downloaded!", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          💧 Blur Image & Censor
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Blur entire image or censor sensitive areas like faces, license plates, and private numbers.
        </p>
      </div>

      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          onImageLoaded={(url, name, size, w, h) => {
            onUpdateImage({ dataUrl: url, fileName: name, fileSize: size, width: w, height: h });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className={cn(
            "lg:col-span-5 p-6 rounded-[2rem] border shadow-xl space-y-5",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <SharedImageDropzone
              compact
              image={imageState.dataUrl}
              fileName={imageState.fileName}
              fileSize={imageState.fileSize}
              width={imageState.width}
              height={imageState.height}
              onImageLoaded={(url, name, size, w, h) => {
                onUpdateImage({ dataUrl: url, fileName: name, fileSize: size, width: w, height: h });
              }}
              onClear={() => onUpdateImage({ dataUrl: null })}
            />

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBlurMode("entire")}
                className={cn(
                  "p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center",
                  blurMode === "entire"
                    ? "bg-pink-600 border-pink-500 text-white"
                    : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                )}
              >
                Entire Photo Blur
              </button>
              <button
                type="button"
                onClick={() => setBlurMode("area")}
                className={cn(
                  "p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center",
                  blurMode === "area"
                    ? "bg-pink-600 border-pink-500 text-white"
                    : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                )}
              >
                Censor Sensitive Area
              </button>
            </div>

            {/* Blur Intensity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Blur Intensity:</span>
                <span className="text-pink-400 font-mono">{blurRadius}px</span>
              </div>
              <input
                type="range"
                min="2"
                max="40"
                value={blurRadius}
                onChange={(e) => setBlurRadius(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Censor Area Bounds */}
            {blurMode === "area" && (
              <div className="space-y-3 pt-2 border-t border-white/5">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                  Censor Box Position & Size:
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-bold">X Position (px)</label>
                    <input
                      type="number"
                      value={areaX}
                      onChange={(e) => setAreaX(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-bold">Y Position (px)</label>
                    <input
                      type="number"
                      value={areaY}
                      onChange={(e) => setAreaY(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-bold">Box Width (px)</label>
                    <input
                      type="number"
                      value={areaW}
                      onChange={(e) => setAreaW(parseInt(e.target.value) || 10)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-bold">Box Height (px)</label>
                    <input
                      type="number"
                      value={areaH}
                      onChange={(e) => setAreaH(parseInt(e.target.value) || 10)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Download */}
            <button
              type="button"
              onClick={handleDownload}
              className={cn(
                "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
                theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" : "bg-pink-600 text-white"
              )}
            >
              <Download className="w-4 h-4" />
              <span>Download Blurred Image</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Blurred Output</span>
              <span className="text-xs font-bold text-pink-400">
                {blurMode === "entire" ? "Full Blur" : "Area Censor"}
              </span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {blurredUrl ? (
                <img
                  src={blurredUrl}
                  alt="Blurred Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
                />
              ) : null}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              🛡️ Perfect for hiding personal identities, license plates, passwords, and banking details.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
