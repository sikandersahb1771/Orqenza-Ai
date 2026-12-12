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

export const ImageUpscalerTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [scale, setScale] = useState<number>(2); // 2x or 4x
  const [sharpenIntensity, setSharpenIntensity] = useState<number>(0.4);
  const denoise = true;
  const [upscaledUrl, setUpscaledUrl] = useState<string | null>(null);
  const [targetWidth, setTargetWidth] = useState<number>(0);
  const [targetHeight, setTargetHeight] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  useEffect(() => {
    if (!imageState.dataUrl) return;

    setIsProcessing(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      setTargetWidth(w);
      setTargetHeight(h);

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      // 1. High quality bicubic interpolation
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, w, h);

      // 2. Convolution sharpening for high-frequency edge reconstruction
      if (sharpenIntensity > 0) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const copy = new Uint8ClampedArray(d);

        // 3x3 unsharp mask kernel
        const k = sharpenIntensity;
        // kernel = [ 0, -k, 0, -k, 1+4k, -k, 0, -k, 0 ]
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

      setUpscaledUrl(canvas.toDataURL("image/png"));
      setIsProcessing(false);
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, scale, sharpenIntensity, denoise]);

  const handleDownload = () => {
    if (!upscaledUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + `-upscaled-${scale}x.png`;
    downloadDataUrl(upscaledUrl, name);
    showToast(`Super-resolution image downloaded (${targetWidth}×${targetHeight})!`, "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          🔍 Image Upscaler & Super-Resolution
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Enlarge low-resolution images 2x or 4x with edge reconstruction and crisp detail sharpening.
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
            "lg:col-span-5 p-6 rounded-[2rem] border shadow-xl space-y-6",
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

            {/* Scale Factor Selection */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Upscale Resolution Multiplier:
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setScale(2)}
                  className={cn(
                    "p-4 rounded-2xl border text-center transition-all cursor-pointer",
                    scale === 2
                      ? "bg-pink-600 border-pink-500 text-white shadow-lg"
                      : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                  )}
                >
                  <div className="text-xl font-black">2× HD</div>
                  <div className="text-[11px] opacity-80 mt-1">
                    {imageState.width ? `${imageState.width * 2} × ${imageState.height * 2} px` : "Double resolution"}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScale(4)}
                  className={cn(
                    "p-4 rounded-2xl border text-center transition-all cursor-pointer",
                    scale === 4
                      ? "bg-pink-600 border-pink-500 text-white shadow-lg"
                      : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                  )}
                >
                  <div className="text-xl font-black">4× Ultra-HD</div>
                  <div className="text-[11px] opacity-80 mt-1">
                    {imageState.width ? `${imageState.width * 4} × ${imageState.height * 4} px` : "Quadruple resolution"}
                  </div>
                </button>
              </div>
            </div>

            {/* Edge Sharpening Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Edge Sharpness Reconstruction:</span>
                <span className="text-pink-400 font-black">{Math.round(sharpenIntensity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="0.8"
                step="0.05"
                value={sharpenIntensity}
                onChange={(e) => setSharpenIntensity(parseFloat(e.target.value))}
                className="w-full h-2 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-500">
                <span>Softer blend</span>
                <span>Crisp razor edges</span>
              </div>
            </div>

            {/* Specs Card */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1.5">
              <div className="flex justify-between text-zinc-400">
                <span>Original Canvas:</span>
                <span className="font-bold text-white">{imageState.width} × {imageState.height} px</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Upscaled Canvas:</span>
                <span className="font-black text-pink-400">{targetWidth} × {targetHeight} px ({scale * scale}x pixels)</span>
              </div>
            </div>

            {/* Download */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={isProcessing || !upscaledUrl}
              className={cn(
                "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
                theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" : "bg-pink-600 text-white"
              )}
            >
              <Download className="w-4 h-4" />
              <span>Download {scale}× Upscaled Image</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Super-Resolution Preview</span>
              <span className="text-xs font-bold text-pink-400">
                {targetWidth} × {targetHeight} px
              </span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {upscaledUrl ? (
                <img
                  src={upscaledUrl}
                  alt="Upscaled Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
                />
              ) : (
                <div className="text-zinc-500 text-xs">Upscaling image...</div>
              )}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              💡 Edge sharpening eliminates the blurriness typical of standard browser zooming.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
