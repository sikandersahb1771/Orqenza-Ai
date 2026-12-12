import React, { useState, useEffect } from "react";
import { Download, Sparkles } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../../ThemeContext";
import { useToast } from "../../ToastContext";
import { SharedImageState } from "@/src/types/image-studio";
import { SharedImageDropzone } from "./SharedImageDropzone";
import { formatBytes, downloadDataUrl } from "@/src/lib/image-studio-utils";

interface ToolProps {
  imageState: SharedImageState;
  onUpdateImage: (updates: Partial<SharedImageState>) => void;
  onSwitchTool?: (toolId: string) => void;
}

export const ImageCompressorTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage,
  onSwitchTool
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [quality, setQuality] = useState<number>(0.75);
  const [outputFormat, setOutputFormat] = useState<"image/jpeg" | "image/webp">("image/jpeg");
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Re-compress whenever image, quality, or format changes
  useEffect(() => {
    if (!imageState.dataUrl) {
      setCompressedUrl(null);
      setCompressedSize(0);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setIsProcessing(true);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL(outputFormat, quality);
        setCompressedUrl(dataUrl);
        // Estimate size from base64
        const estimatedBytes = Math.round((dataUrl.length * 3) / 4);
        setCompressedSize(estimatedBytes);
      }
      setIsProcessing(false);
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, quality, outputFormat]);

  const handleDownload = () => {
    if (!compressedUrl) return;
    const ext = outputFormat === "image/webp" ? "webp" : "jpg";
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + `-compressed.${ext}`;
    downloadDataUrl(compressedUrl, name);
    showToast(`Compressed image downloaded! Saved ${savingsPercent}% size.`, "success");
  };

  const savingsPercent =
    imageState.fileSize && compressedSize
      ? Math.max(0, Math.round(((imageState.fileSize - compressedSize) / imageState.fileSize) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className={cn(
            "text-2xl font-black tracking-tight",
            theme === "brutalist" ? "text-black uppercase" : "text-white"
          )}>
            🗜️ Image Compressor
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Reduce image file size in KB/MB with smart quality retention.
          </p>
        </div>

        {compressedSize > 0 && savingsPercent > 0 && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-black">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{savingsPercent}% Smaller File Size</span>
          </div>
        )}
      </div>

      {/* Main Workspace */}
      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          onImageLoaded={(url, name, size, w, h) => {
            onUpdateImage({
              dataUrl: url,
              fileName: name,
              fileSize: size || 500000,
              width: w || 800,
              height: h || 600
            });
            showToast("Image loaded into Compressor", "success");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Panel */}
          <div className={cn(
            "lg:col-span-5 p-6 rounded-[2rem] border shadow-xl space-y-6",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
            theme === "glass" ? "bg-white/80 border-zinc-200" :
            "bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000]"
          )}>
            <SharedImageDropzone
              compact
              image={imageState.dataUrl}
              fileName={imageState.fileName}
              fileSize={imageState.fileSize}
              width={imageState.width}
              height={imageState.height}
              onImageLoaded={(url, name, size, w, h) => {
                onUpdateImage({ dataUrl: url, fileName: name, fileSize: size || 500000, width: w, height: h });
              }}
              onClear={() => onUpdateImage({ dataUrl: null })}
            />

            {/* Quality Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-zinc-300">Compression Quality:</span>
                <span className="text-pink-400 font-black text-sm">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.95"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="w-full h-2 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-semibold">
                <span>Maximum Compression (Smallest KB)</span>
                <span>Best Quality</span>
              </div>
            </div>

            {/* Quick Target Size Presets */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Quick Presets:</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "High Quality (85%)", val: 0.85 },
                  { label: "Balanced (65%)", val: 0.65 },
                  { label: "Max Shrink (35%)", val: 0.35 }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setQuality(preset.val)}
                    className={cn(
                      "p-2 rounded-xl text-xs font-bold transition-all border text-center cursor-pointer",
                      quality === preset.val
                        ? "bg-pink-600 border-pink-500 text-white shadow-md"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Format Selector */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Output Format:</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOutputFormat("image/jpeg")}
                  className={cn(
                    "p-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer",
                    outputFormat === "image/jpeg"
                      ? "bg-pink-600 border-pink-500 text-white"
                      : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                  )}
                >
                  JPG (Universal)
                </button>
                <button
                  type="button"
                  onClick={() => setOutputFormat("image/webp")}
                  className={cn(
                    "p-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer",
                    outputFormat === "image/webp"
                      ? "bg-pink-600 border-pink-500 text-white"
                      : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                  )}
                >
                  WebP (Smallest Web)
                </button>
              </div>
            </div>

            {/* Size Comparison Card */}
            <div className={cn(
              "p-4 rounded-2xl border space-y-2 text-xs",
              theme === "midnight" ? "bg-white/5 border-white/10" : "bg-zinc-50 border-zinc-200"
            )}>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Original Size:</span>
                <span className="font-bold text-white">{formatBytes(imageState.fileSize)}</span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Compressed Size:</span>
                <span className="font-black text-emerald-400 text-sm">
                  {compressedSize > 0 ? formatBytes(compressedSize) : "Calculating..."}
                </span>
              </div>
              {savingsPercent > 0 && (
                <div className="flex justify-between items-center text-emerald-400 pt-1 border-t border-white/5 font-bold">
                  <span>Size Reduced:</span>
                  <span>-{savingsPercent}% ({formatBytes(Math.max(0, imageState.fileSize - compressedSize))})</span>
                </div>
              )}
            </div>

            {/* Download Button */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={isProcessing || !compressedUrl}
              className={cn(
                "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
                theme === "midnight" ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/25" :
                theme === "glass" ? "bg-emerald-600 hover:bg-emerald-700 text-white" :
                "bg-black text-yellow-400 border-2 border-black"
              )}
            >
              <Download className="w-4 h-4" />
              <span>Download Compressed ({formatBytes(compressedSize)})</span>
            </button>
          </div>

          {/* Live Preview Display */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
            theme === "glass" ? "bg-white/80 border-zinc-200" :
            "bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000]"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Preview</span>
              <span className="text-xs font-bold text-pink-400">
                {imageState.width} × {imageState.height} px
              </span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {compressedUrl ? (
                <img
                  src={compressedUrl}
                  alt="Compressed Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-md border border-white/10"
                />
              ) : (
                <div className="text-zinc-500 text-xs">Generating preview...</div>
              )}
            </div>

            {/* Quick Next Step Actions */}
            {onSwitchTool && (
              <div className="w-full pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-zinc-400 font-medium">Next actions with this image:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onSwitchTool("resize")}
                    className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-bold text-[11px] cursor-pointer"
                  >
                    Resize →
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchTool("crop")}
                    className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-bold text-[11px] cursor-pointer"
                  >
                    Crop →
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchTool("convert")}
                    className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-bold text-[11px] cursor-pointer"
                  >
                    Convert →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
