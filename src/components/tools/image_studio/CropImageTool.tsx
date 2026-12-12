import React, { useState, useEffect } from "react";
import { Download, Check } from "lucide-react";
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

type AspectPreset = "free" | "1:1" | "4:5" | "16:9" | "9:16" | "4:3" | "3:2";

export const CropImageTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage,
  onSwitchTool
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [preset, setPreset] = useState<AspectPreset>("free");
  const [cropX, setCropX] = useState<number>(0);
  const [cropY, setCropY] = useState<number>(0);
  const [cropWidth, setCropWidth] = useState<number>(imageState.width || 500);
  const [cropHeight, setCropHeight] = useState<number>(imageState.height || 500);
  const [croppedUrl, setCroppedUrl] = useState<string | null>(null);

  // Initialize crop coordinates
  useEffect(() => {
    if (imageState.width && imageState.height) {
      setCropX(0);
      setCropY(0);
      setCropWidth(imageState.width);
      setCropHeight(imageState.height);
    }
  }, [imageState.width, imageState.height]);

  // Apply aspect ratio preset
  const applyPreset = (p: AspectPreset) => {
    setPreset(p);
    if (!imageState.width || !imageState.height) return;

    const origW = imageState.width;
    const origH = imageState.height;

    let targetRatio = 1;
    if (p === "1:1") targetRatio = 1;
    else if (p === "4:5") targetRatio = 4 / 5;
    else if (p === "16:9") targetRatio = 16 / 9;
    else if (p === "9:16") targetRatio = 9 / 16;
    else if (p === "4:3") targetRatio = 4 / 3;
    else if (p === "3:2") targetRatio = 3 / 2;
    else {
      // Free
      setCropX(0);
      setCropY(0);
      setCropWidth(origW);
      setCropHeight(origH);
      return;
    }

    let newW = origW;
    let newH = Math.round(origW / targetRatio);

    if (newH > origH) {
      newH = origH;
      newW = Math.round(origH * targetRatio);
    }

    const offsetX = Math.round((origW - newW) / 2);
    const offsetY = Math.round((origH - newH) / 2);

    setCropWidth(newW);
    setCropHeight(newH);
    setCropX(offsetX);
    setCropY(offsetY);
  };

  // Perform crop on canvas
  useEffect(() => {
    if (!imageState.dataUrl || cropWidth <= 0 || cropHeight <= 0) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = cropWidth;
      canvas.height = cropHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(
          img,
          cropX,
          cropY,
          cropWidth,
          cropHeight,
          0,
          0,
          cropWidth,
          cropHeight
        );
        setCroppedUrl(canvas.toDataURL("image/png"));
      }
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, cropX, cropY, cropWidth, cropHeight]);

  const handleDownload = () => {
    if (!croppedUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + `-cropped.png`;
    downloadDataUrl(croppedUrl, name);
    showToast("Cropped image downloaded!", "success");
  };

  const handleApplyToShared = () => {
    if (!croppedUrl) return;
    onUpdateImage({
      dataUrl: croppedUrl,
      width: cropWidth,
      height: cropHeight,
      fileSize: Math.round((croppedUrl.length * 3) / 4)
    });
    showToast("Cropped image set as active image for all tools!", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          ✂️ Crop Image
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Custom crop dimensions, square, social media portrait (4:5), widescreen (16:9), and reels (9:16).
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

            {/* Aspect Ratio Presets */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Aspect Ratio:</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "free", label: "Free Form" },
                  { id: "1:1", label: "1:1 Square" },
                  { id: "4:5", label: "4:5 Insta Port." },
                  { id: "16:9", label: "16:9 Landscape" },
                  { id: "9:16", label: "9:16 Reel/Story" },
                  { id: "4:3", label: "4:3 Classic" }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => applyPreset(item.id as AspectPreset)}
                    className={cn(
                      "p-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer",
                      preset === item.id
                        ? "bg-pink-600 border-pink-500 text-white"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Manual Sliders */}
            <div className="space-y-4 pt-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Adjust Crop Bounds:</span>
              
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-zinc-300">
                  <span>Horizontal Start (X):</span>
                  <span className="text-pink-400">{cropX} px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={Math.max(0, (imageState.width || 800) - cropWidth)}
                  value={cropX}
                  onChange={(e) => setCropX(parseInt(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-zinc-300">
                  <span>Vertical Start (Y):</span>
                  <span className="text-pink-400">{cropY} px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={Math.max(0, (imageState.height || 600) - cropHeight)}
                  value={cropY}
                  onChange={(e) => setCropY(parseInt(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-zinc-300">
                  <span>Crop Width:</span>
                  <span className="text-pink-400">{cropWidth} px</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max={(imageState.width || 800) - cropX}
                  value={cropWidth}
                  onChange={(e) => setCropWidth(parseInt(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-zinc-300">
                  <span>Crop Height:</span>
                  <span className="text-pink-400">{cropHeight} px</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max={(imageState.height || 600) - cropY}
                  value={cropHeight}
                  onChange={(e) => setCropHeight(parseInt(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                className={cn(
                  "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
                  theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" : "bg-pink-600 text-white"
                )}
              >
                <Download className="w-4 h-4" />
                <span>Download Cropped ({cropWidth} × {cropHeight} px)</span>
              </button>

              <button
                type="button"
                onClick={handleApplyToShared}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Save & Continue Editing in Other Tools</span>
              </button>
            </div>
          </div>

          {/* Preview Viewport */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Cropped Result</span>
              <span className="text-xs font-bold text-pink-400">{cropWidth} × {cropHeight} px</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {croppedUrl ? (
                <img
                  src={croppedUrl}
                  alt="Cropped Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-md border border-white/10"
                />
              ) : null}
            </div>

            {onSwitchTool && (
              <div className="w-full pt-4 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Next step with this cropped photo:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onSwitchTool("filters")}
                    className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-bold text-[11px] cursor-pointer"
                  >
                    Add Filters →
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchTool("compressor")}
                    className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-bold text-[11px] cursor-pointer"
                  >
                    Compress →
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
