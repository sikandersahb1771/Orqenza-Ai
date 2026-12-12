import React, { useState, useEffect } from "react";
import { Download, Wand2, RotateCcw } from "lucide-react";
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

export const ImageEnhancerTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [brightness, setBrightness] = useState<number>(100); // 0% - 200% (default 100)
  const [contrast, setContrast] = useState<number>(100); // 0% - 200%
  const [saturation, setSaturation] = useState<number>(100); // 0% - 200%
  const [sharpness, setSharpness] = useState<number>(0); // 0 - 100%
  const [warmth, setWarmth] = useState<number>(0); // -50 to +50 (color temp)
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);

  // Apply Auto Enhance Preset
  const handleAutoEnhance = () => {
    setBrightness(108);
    setContrast(115);
    setSaturation(118);
    setSharpness(35);
    setWarmth(6);
    showToast("✨ Auto-Enhance applied: optimized lighting, pop & sharpness!", "success");
  };

  const handleReset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setSharpness(0);
    setWarmth(0);
    showToast("Parameters reset to natural defaults", "info");
  };

  // Render on canvas with CSS filter + convolution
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

      // Apply CSS-based filters
      const filterStr = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) ${
        warmth > 0 ? `sepia(${warmth * 0.5}%) hue-rotate(-${warmth * 0.2}deg)` : ""
      }`;
      ctx.filter = filterStr;
      ctx.drawImage(img, 0, 0);
      ctx.filter = "none"; // reset

      // Apply convolution sharpness if set
      if (sharpness > 0) {
        const w = canvas.width;
        const h = canvas.height;
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const copy = new Uint8ClampedArray(d);
        const k = (sharpness / 100) * 0.5;
        const weight = 1 + 4 * k;

        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = (y * w + x) * 4;
            for (let c = 0; c < 3; c++) {
              const top = copy[((y - 1) * w + x) * 4 + c];
              const bottom = copy[((y + 1) * w + x) * 4 + c];
              const left = copy[(y * w + (x - 1)) * 4 + c];
              const right = copy[(y * w + (x + 1)) * 4 + c];
              const center = copy[idx + c];
              const val = center * weight - (top + bottom + left + right) * k;
              d[idx + c] = Math.min(255, Math.max(0, Math.round(val)));
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      setEnhancedUrl(canvas.toDataURL("image/jpeg", 0.95));
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, brightness, contrast, saturation, sharpness, warmth]);

  const handleDownload = () => {
    if (!enhancedUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + "-enhanced.jpg";
    downloadDataUrl(enhancedUrl, name);
    showToast("Enhanced image downloaded!", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className={cn(
            "text-2xl font-black tracking-tight",
            theme === "brutalist" ? "text-black uppercase" : "text-white"
          )}>
            ✨ Image Enhancer
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Fine-tune sharpness, brightness, contrast, color vibrance, and warmth with real-time feedback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAutoEnhance}
            className="px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400 text-white shadow-lg shadow-pink-500/25 flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>1-Click Auto Enhance</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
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

            {/* Brightness */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Brightness:</span>
                <span className="text-pink-400 font-mono">{brightness}%</span>
              </div>
              <input
                type="range"
                min="40"
                max="180"
                value={brightness}
                onChange={(e) => setBrightness(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Contrast */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Contrast:</span>
                <span className="text-pink-400 font-mono">{contrast}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="180"
                value={contrast}
                onChange={(e) => setContrast(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Saturation */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Color Saturation & Pop:</span>
                <span className="text-pink-400 font-mono">{saturation}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={saturation}
                onChange={(e) => setSaturation(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Sharpness */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Clarity & Sharpness:</span>
                <span className="text-pink-400 font-mono">+{sharpness}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={sharpness}
                onChange={(e) => setSharpness(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Warmth */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Color Temperature / Warmth:</span>
                <span className="text-pink-400 font-mono">{warmth > 0 ? `+${warmth}` : warmth}</span>
              </div>
              <input
                type="range"
                min="-30"
                max="40"
                value={warmth}
                onChange={(e) => setWarmth(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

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
              <span>Download Enhanced Image</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Live Enhanced View</span>
              <span className="text-xs font-bold text-pink-400">Real-Time Processing</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {enhancedUrl ? (
                <img
                  src={enhancedUrl}
                  alt="Enhanced Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
                />
              ) : null}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              💡 Tip: Click "1-Click Auto Enhance" for instant studio lighting and vibrant color balance.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
