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

const BACKDROP_GRADIENTS = [
  { label: "Purple Bliss", c1: "#7928ca", c2: "#ff0080" },
  { label: "Sunset Peach", c1: "#f97316", c2: "#ec4899" },
  { label: "Emerald Cyber", c1: "#06b6d4", c2: "#10b981" },
  { label: "Midnight Noir", c1: "#18181b", c2: "#09090b" },
  { label: "Ocean Deep", c1: "#2563eb", c2: "#06b6d4" }
];

export const ScreenshotEditorTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [padding, setPadding] = useState<number>(40); // px
  const [cornerRadius, setCornerRadius] = useState<number>(14); // px
  const [windowHeader, setWindowHeader] = useState<"macos-dark" | "macos-light" | "browser" | "none">("macos-dark");
  const [selectedBg, setSelectedBg] = useState<typeof BACKDROP_GRADIENTS[0]>(BACKDROP_GRADIENTS[0]);
  const [mockupUrl, setMockupUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imageState.dataUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const headerHeight = windowHeader === "none" ? 0 : 36;
      const totalWidth = img.naturalWidth + padding * 2;
      const totalHeight = img.naturalHeight + headerHeight + padding * 2;

      const canvas = document.createElement("canvas");
      canvas.width = totalWidth;
      canvas.height = totalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Draw Gradient Background
      const grad = ctx.createLinearGradient(0, 0, totalWidth, totalHeight);
      grad.addColorStop(0, selectedBg.c1);
      grad.addColorStop(1, selectedBg.c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, totalWidth, totalHeight);

      // Window coordinates
      const winX = padding;
      const winY = padding;
      const winW = img.naturalWidth;
      const winH = img.naturalHeight + headerHeight;

      // 2. Draw Shadow behind window
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 35;
      ctx.shadowOffsetY = 16;

      ctx.fillStyle = windowHeader === "macos-light" ? "#f4f4f5" : "#18181b";
      roundRect(ctx, winX, winY, winW, winH, cornerRadius);
      ctx.fill();
      ctx.restore();

      // 3. Draw Window Header
      if (windowHeader !== "none") {
        ctx.save();
        roundRect(ctx, winX, winY, winW, winH, cornerRadius);
        ctx.clip();

        // Header background
        ctx.fillStyle = windowHeader === "macos-light" ? "#e4e4e7" : "#27272a";
        ctx.fillRect(winX, winY, winW, headerHeight);

        // macOS Window traffic lights
        const dotRadius = 5.5;
        const dotY = winY + headerHeight / 2;
        const startX = winX + 18;

        // Red
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(startX, dotY, dotRadius, 0, Math.PI * 2);
        ctx.fill();

        // Yellow
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.arc(startX + 16, dotY, dotRadius, 0, Math.PI * 2);
        ctx.fill();

        // Green
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.arc(startX + 32, dotY, dotRadius, 0, Math.PI * 2);
        ctx.fill();

        // Browser Address bar pill
        if (windowHeader === "browser") {
          ctx.fillStyle = windowHeader === "macos-light" ? "#ffffff" : "#18181b";
          const barW = Math.min(300, winW - 120);
          const barX = winX + (winW - barW) / 2;
          roundRect(ctx, barX, winY + 8, barW, 20, 6);
          ctx.fill();
          ctx.fillStyle = "#71717a";
          ctx.font = "10px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("https://growthlens.ai", barX + barW / 2, winY + 22);
        }

        // Draw image inside window
        ctx.drawImage(img, winX, winY + headerHeight);
        ctx.restore();
      } else {
        // Just round image
        ctx.save();
        roundRect(ctx, winX, winY, winW, winH, cornerRadius);
        ctx.clip();
        ctx.drawImage(img, winX, winY);
        ctx.restore();
      }

      setMockupUrl(canvas.toDataURL("image/png"));
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, padding, cornerRadius, windowHeader, selectedBg]);

  const roundRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const handleDownload = () => {
    if (!mockupUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + "-mockup.png";
    downloadDataUrl(mockupUrl, name);
    showToast("Polished screenshot mockup downloaded!", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          📸 Screenshot Mockup & Frame Tool
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Turn boring raw screenshots into gorgeous presentation mockups with macOS frames and vibrant backgrounds.
        </p>
      </div>

      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          title="Upload or paste screenshot (Ctrl+V)"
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

            {/* Window Frame Style */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Window Frame Style:</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "macos-dark", label: "macOS Dark" },
                  { id: "macos-light", label: "macOS Light" },
                  { id: "browser", label: "Browser URL Bar" },
                  { id: "none", label: "Frameless Minimal" }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWindowHeader(item.id as any)}
                    className={cn(
                      "p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center",
                      windowHeader === item.id
                        ? "bg-pink-600 border-pink-500 text-white"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas Padding */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Outer Canvas Padding:</span>
                <span className="text-pink-400 font-mono">{padding}px</span>
              </div>
              <input
                type="range"
                min="10"
                max="80"
                step="5"
                value={padding}
                onChange={(e) => setPadding(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Corner Radius */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Window Corner Radius:</span>
                <span className="text-pink-400 font-mono">{cornerRadius}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="28"
                value={cornerRadius}
                onChange={(e) => setCornerRadius(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Background Gradients */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Backdrop Wallpaper:</span>
              <div className="grid grid-cols-3 gap-2">
                {BACKDROP_GRADIENTS.map((bg) => (
                  <button
                    key={bg.label}
                    type="button"
                    onClick={() => setSelectedBg(bg)}
                    className={cn(
                      "h-12 rounded-xl border-2 transition-all cursor-pointer p-1.5 flex items-end justify-start shadow-sm",
                      selectedBg.label === bg.label ? "border-white scale-105" : "border-white/20 hover:scale-102"
                    )}
                    style={{ background: `linear-gradient(135deg, ${bg.c1}, ${bg.c2})` }}
                  >
                    <span className="text-[9px] font-black text-white drop-shadow-md truncate">{bg.label}</span>
                  </button>
                ))}
              </div>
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
              <span>Download Mockup PNG</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Mockup Output</span>
              <span className="text-xs font-bold text-pink-400">Social & Blog Ready</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {mockupUrl ? (
                <img
                  src={mockupUrl}
                  alt="Mockup Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-2xl border border-white/10"
                />
              ) : null}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              ✨ Ready to paste directly into X/Twitter, LinkedIn, product changelogs, and slides.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
