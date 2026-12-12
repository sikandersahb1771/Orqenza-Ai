import React, { useState, useEffect } from "react";
import { Download, Lock, Unlock } from "lucide-react";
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

export const ResizeImageTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage,
  onSwitchTool
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [width, setWidth] = useState<number>(imageState.width || 800);
  const [height, setHeight] = useState<number>(imageState.height || 600);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(
    imageState.width && imageState.height ? imageState.width / imageState.height : 1.33
  );
  const [resizedUrl, setResizedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (imageState.width && imageState.height) {
      setWidth(imageState.width);
      setHeight(imageState.height);
      setAspectRatio(imageState.width / imageState.height);
    }
  }, [imageState.width, imageState.height]);

  const handleWidthChange = (newW: number) => {
    setWidth(newW);
    if (lockAspect && aspectRatio > 0) {
      setHeight(Math.round(newW / aspectRatio));
    }
  };

  const handleHeightChange = (newH: number) => {
    setHeight(newH);
    if (lockAspect && aspectRatio > 0) {
      setWidth(Math.round(newH * aspectRatio));
    }
  };

  const applyScalePercent = (percent: number) => {
    if (!imageState.width || !imageState.height) return;
    const factor = percent / 100;
    setWidth(Math.round(imageState.width * factor));
    setHeight(Math.round(imageState.height * factor));
  };

  // Generate resized preview
  useEffect(() => {
    if (!imageState.dataUrl || width <= 0 || height <= 0) return;
    const timeout = setTimeout(() => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, width, height);
          setResizedUrl(canvas.toDataURL("image/png"));
        }
      };
      img.src = imageState.dataUrl;
    }, 150);

    return () => clearTimeout(timeout);
  }, [imageState.dataUrl, width, height]);

  const handleDownload = () => {
    if (!resizedUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + `-${width}x${height}.png`;
    downloadDataUrl(resizedUrl, name);
    showToast(`Resized image downloaded (${width}×${height})`, "success");
  };

  const socialPresets = [
    { label: "Instagram Square", w: 1080, h: 1080 },
    { label: "Instagram Story / Reel", w: 1080, h: 1920 },
    { label: "YouTube Thumbnail", w: 1280, h: 720 },
    { label: "Twitter / X Post", w: 1200, h: 675 },
    { label: "Full HD (1080p)", w: 1920, h: 1080 },
    { label: "Profile Picture", w: 500, h: 500 }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          📐 Resize Image
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Change width and height dimensions in pixels, scale by percentage, or use preset canvas sizes.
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
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
            theme === "glass" ? "bg-white/80 border-zinc-200" :
            "bg-white border-4 border-black"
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

            {/* Dimension Inputs */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-300">Custom Dimensions (px):</span>
                <button
                  type="button"
                  onClick={() => setLockAspect(!lockAspect)}
                  className={cn(
                    "px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border",
                    lockAspect
                      ? "bg-pink-500/20 border-pink-500/40 text-pink-400"
                      : "bg-white/5 border-white/10 text-zinc-400"
                  )}
                >
                  {lockAspect ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span>{lockAspect ? "Aspect Ratio Locked" : "Free Ratio"}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-zinc-400">Width (px)</label>
                  <input
                    type="number"
                    value={width}
                    onChange={(e) => handleWidthChange(parseInt(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold bg-white/5 border border-white/10 text-white outline-none focus:border-pink-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-zinc-400">Height (px)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => handleHeightChange(parseInt(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold bg-white/5 border border-white/10 text-white outline-none focus:border-pink-500"
                  />
                </div>
              </div>
            </div>

            {/* Scale Percent Shortcuts */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Scale Shortcuts:</span>
              <div className="grid grid-cols-4 gap-2">
                {[25, 50, 75, 150].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => applyScalePercent(p)}
                    className="py-1.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 transition-all cursor-pointer text-center"
                  >
                    {p}%
                  </button>
                ))}
              </div>
            </div>

            {/* Standard Presets */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Social Media Presets:</span>
              <div className="grid grid-cols-2 gap-2">
                {socialPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setWidth(preset.w);
                      setHeight(preset.h);
                    }}
                    className={cn(
                      "p-2.5 rounded-xl text-[11px] font-bold border transition-all text-left cursor-pointer",
                      width === preset.w && height === preset.h
                        ? "bg-pink-600 border-pink-500 text-white"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    <div className="font-bold">{preset.label}</div>
                    <div className="text-[10px] opacity-75">{preset.w} × {preset.h} px</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Download Button */}
            <button
              type="button"
              onClick={handleDownload}
              className={cn(
                "w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg",
                theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" :
                theme === "glass" ? "bg-pink-600 hover:bg-pink-700 text-white" :
                "bg-black text-yellow-400 border-2 border-black"
              )}
            >
              <Download className="w-4 h-4" />
              <span>Download Resized ({width} × {height} px)</span>
            </button>
          </div>

          {/* Preview Viewport */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Resized Canvas</span>
              <span className="text-xs font-bold text-pink-400">{width} × {height} px</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {resizedUrl ? (
                <img
                  src={resizedUrl}
                  alt="Resized Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-md border border-white/10"
                />
              ) : null}
            </div>

            {onSwitchTool && (
              <div className="w-full pt-4 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Want to compress this resized image?</span>
                <button
                  type="button"
                  onClick={() => onSwitchTool("compressor")}
                  className="px-3 py-1.5 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400 font-bold text-xs hover:bg-pink-500/25 transition-all cursor-pointer"
                >
                  Open Compressor →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
