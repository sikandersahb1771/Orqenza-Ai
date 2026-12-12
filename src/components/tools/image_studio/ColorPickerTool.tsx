import React, { useState, useRef, useEffect } from "react";
import { Pipette, Copy, Check } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../../ThemeContext";
import { useToast } from "../../ToastContext";
import { SharedImageState } from "@/src/types/image-studio";
import { SharedImageDropzone } from "./SharedImageDropzone";

interface ToolProps {
  imageState: SharedImageState;
  onUpdateImage: (updates: Partial<SharedImageState>) => void;
  onSwitchTool?: (toolId: string) => void;
}

export const ColorPickerTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [activeColor, setActiveColor] = useState<{ hex: string; rgb: string; hsl: string }>({
    hex: "#ec4899",
    rgb: "rgb(236, 72, 153)",
    hsl: "hsl(330, 81%, 60%)"
  });
  const [history, setHistory] = useState<string[]>([
    "#ec4899",
    "#8b5cf6",
    "#3b82f6",
    "#10b981",
    "#f59e0b"
  ]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw image on canvas
  useEffect(() => {
    if (!imageState.dataUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
      }
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl]);

  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const r = pixel[0];
    const g = pixel[1];
    const b = pixel[2];

    const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
    const rgb = `rgb(${r}, ${g}, ${b})`;
    const hsl = rgbToHsl(r, g, b);

    setActiveColor({ hex, rgb, hsl });
    setHistory((prev) => [hex, ...prev.filter((c) => c !== hex).slice(0, 9)]);
  };

  // Support Native EyeDropper API (Chromium)
  const handleNativeEyeDropper = async () => {
    if ("EyeDropper" in window) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        const hex = result.sRGBHex.toUpperCase();
        setActiveColor({
          hex,
          rgb: hex,
          hsl: hex
        });
        setHistory((prev) => [hex, ...prev.filter((c) => c !== hex).slice(0, 9)]);
        showToast(`Picked color: ${hex}`, "success");
      } catch (err) {
        // User cancelled eye dropper
      }
    } else {
      showToast("Click on any pixel on the image preview to sample its color!", "info");
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`Copied ${text} to clipboard!`, "success");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          🎯 Image Color Picker
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Click anywhere on your photo to extract exact HEX, RGB, and HSL color values with 1-click copy.
        </p>
      </div>

      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          title="Upload image to pick exact pixel colors"
          onImageLoaded={(url, name, size, w, h) => {
            onUpdateImage({ dataUrl: url, fileName: name, fileSize: size, width: w, height: h });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls & Active Color Card */}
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

            {/* Big Active Color Swatch */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl border-2 border-white/30 shadow-lg shrink-0"
                style={{ backgroundColor: activeColor.hex }}
              />
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                  Active Selected Color:
                </span>
                <span className="text-xl font-black text-white font-mono">{activeColor.hex}</span>
                <p className="text-[11px] text-zinc-400 mt-0.5">{activeColor.rgb}</p>
              </div>
            </div>

            {/* Copyable Formats */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Copy Formats:
              </span>

              {[
                { label: "HEX Code", val: activeColor.hex, key: "hex" },
                { label: "RGB Code", val: activeColor.rgb, key: "rgb" },
                { label: "HSL Code", val: activeColor.hsl, key: "hsl" }
              ].map((item) => (
                <div
                  key={item.key}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] text-zinc-400 font-bold block">{item.label}</span>
                    <span className="text-xs font-mono font-bold text-white">{item.val}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(item.val, item.key)}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-all cursor-pointer"
                  >
                    {copiedKey === item.key ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              ))}
            </div>

            {/* Eyedropper API Button */}
            {"EyeDropper" in window && (
              <button
                type="button"
                onClick={handleNativeEyeDropper}
                className="w-full py-3 rounded-xl text-xs font-bold bg-pink-500/20 border border-pink-500/30 text-pink-300 hover:bg-pink-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Pipette className="w-4 h-4" />
                <span>Launch Screen Eyedropper Loupe</span>
              </button>
            )}

            {/* Extracted Palette History */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Recently Picked Palette:
              </span>
              <div className="flex flex-wrap gap-2">
                {history.map((col, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveColor({ hex: col, rgb: col, hsl: col });
                      copyToClipboard(col, `hist-${idx}`);
                    }}
                    className="w-9 h-9 rounded-xl border border-white/20 hover:scale-110 transition-transform cursor-pointer relative shadow-sm"
                    style={{ backgroundColor: col }}
                    title={`Click to copy ${col}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Clickable Canvas */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Clickable Canvas</span>
              <span className="text-xs font-bold text-pink-400">Click Any Pixel To Pick</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10 cursor-crosshair hover:ring-2 hover:ring-pink-500 transition-all"
              />
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              💡 Tap or click on any spot on the photo to instantly extract that color.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
