import React, { useState, useEffect } from "react";
import { Download, Layers } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../../ThemeContext";
import { useToast } from "../../ToastContext";
import { SharedImageState } from "@/src/types/image-studio";
import { SharedImageDropzone } from "./SharedImageDropzone";
import { downloadDataUrl, colorDistance } from "@/src/lib/image-studio-utils";

interface ToolProps {
  imageState: SharedImageState;
  onUpdateImage: (updates: Partial<SharedImageState>) => void;
  onSwitchTool?: (toolId: string) => void;
}

export const BackgroundRemoverTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage,
  onSwitchTool
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [tolerance, setTolerance] = useState<number>(35); // Color distance tolerance
  const [smoothEdges, setSmoothEdges] = useState<boolean>(true);
  const [removedUrl, setRemovedUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [sampleCorner, setSampleCorner] = useState<"auto" | "top-left" | "top-right" | "white">("auto");

  // Run automatic background removal on canvas
  const processRemoval = () => {
    if (!imageState.dataUrl) return;
    setIsProcessing(true);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Sample key background color
      let bgR = 255;
      let bgG = 255;
      let bgB = 255;

      if (sampleCorner === "top-left") {
        bgR = data[0];
        bgG = data[1];
        bgB = data[2];
      } else if (sampleCorner === "top-right") {
        const trIdx = (canvas.width - 1) * 4;
        bgR = data[trIdx];
        bgG = data[trIdx + 1];
        bgB = data[trIdx + 2];
      } else if (sampleCorner === "white") {
        bgR = 255;
        bgG = 255;
        bgB = 255;
      } else {
        // Auto: Average the 4 corners
        const c1 = [data[0], data[1], data[2]];
        const trIdx = (canvas.width - 1) * 4;
        const c2 = [data[trIdx], data[trIdx + 1], data[trIdx + 2]];
        const blIdx = (canvas.height - 1) * canvas.width * 4;
        const c3 = [data[blIdx], data[blIdx + 1], data[blIdx + 2]];
        const brIdx = (canvas.height * canvas.width - 1) * 4;
        const c4 = [data[brIdx], data[brIdx + 1], data[brIdx + 2]];

        bgR = Math.round((c1[0] + c2[0] + c3[0] + c4[0]) / 4);
        bgG = Math.round((c1[1] + c2[1] + c3[1] + c4[1]) / 4);
        bgB = Math.round((c1[2] + c2[2] + c3[2] + c4[2]) / 4);
      }

      const threshold = tolerance * 2.5;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const dist = colorDistance(r, g, b, bgR, bgG, bgB);

        if (dist <= threshold) {
          if (smoothEdges && dist > threshold * 0.7) {
            // Feather edge
            const alphaRatio = (dist - threshold * 0.7) / (threshold * 0.3);
            data[i + 3] = Math.round(data[i + 3] * alphaRatio);
          } else {
            // Fully transparent
            data[i + 3] = 0;
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      const transparentPng = canvas.toDataURL("image/png");
      setRemovedUrl(transparentPng);
      setIsProcessing(false);
    };
    img.src = imageState.dataUrl;
  };

  useEffect(() => {
    if (imageState.dataUrl) {
      processRemoval();
    }
  }, [imageState.dataUrl, tolerance, sampleCorner, smoothEdges]);

  const handleDownload = () => {
    if (!removedUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + "-transparent.png";
    downloadDataUrl(removedUrl, name);
    showToast("Transparent PNG downloaded!", "success");
  };

  const handleSendToChanger = () => {
    if (!removedUrl) return;
    onUpdateImage({
      dataUrl: removedUrl,
      fileName: imageState.fileName.replace(/\.[^/.]+$/, "") + "-cutout.png"
    });
    if (onSwitchTool) {
      onSwitchTool("change-bg");
      showToast("Background removed! Ready to choose a new background.", "success");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          ✂️ Background Remover
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Instantly erase image background to create transparent PNG cutouts for products, portraits, and logos.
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

            {/* Tolerance Sensitivity Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Cutout Sensitivity (Tolerance):</span>
                <span className="text-pink-400 font-black">{tolerance}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="80"
                value={tolerance}
                onChange={(e) => setTolerance(parseInt(e.target.value))}
                className="w-full h-2 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-semibold">
                <span>Gentle Cut (Keep Edges)</span>
                <span>Aggressive (Remove More)</span>
              </div>
            </div>

            {/* Corner Sampling Anchor */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Background Anchor Color:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "auto", label: "Smart Auto-Detect" },
                  { id: "white", label: "Pure White BG" },
                  { id: "top-left", label: "Top-Left Corner" },
                  { id: "top-right", label: "Top-Right Corner" }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSampleCorner(item.id as any)}
                    className={cn(
                      "p-2.5 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer",
                      sampleCorner === item.id
                        ? "bg-pink-600 border-pink-500 text-white"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Edge Smoothing Toggle */}
            <label className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={smoothEdges}
                onChange={(e) => setSmoothEdges(e.target.checked)}
                className="w-4 h-4 rounded accent-pink-500 cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-white block">Smooth Edge Anti-Aliasing</span>
                <span className="text-[10px] text-zinc-400">Blends outline softly without harsh pixel jaggedness</span>
              </div>
            </label>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!removedUrl || isProcessing}
                className={cn(
                  "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
                  theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" : "bg-pink-600 text-white"
                )}
              >
                <Download className="w-4 h-4" />
                <span>Download Transparent PNG</span>
              </button>

              <button
                type="button"
                onClick={handleSendToChanger}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/30 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Layers className="w-4 h-4" />
                <span>Replace With New Background →</span>
              </button>
            </div>
          </div>

          {/* Preview Canvas with Checkerboard */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Transparent Cutout</span>
              <span className="text-xs font-bold text-emerald-400">Alpha Channel Preserved</span>
            </div>

            {/* Checkerboard Pattern Container */}
            <div
              className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden rounded-2xl p-4"
              style={{
                backgroundImage:
                  "linear-gradient(45deg, #27272a 25%, transparent 25%), linear-gradient(-45deg, #27272a 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #27272a 75%), linear-gradient(-45deg, transparent 75%, #27272a 75%)",
                backgroundSize: "20px 20px",
                backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px"
              }}
            >
              {removedUrl ? (
                <img
                  src={removedUrl}
                  alt="Transparent Cutout Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl"
                />
              ) : (
                <div className="text-zinc-400 text-xs">Erasing background...</div>
              )}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              💡 Tip: If too much was erased, lower the tolerance slider. If remnants remain, increase tolerance.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
