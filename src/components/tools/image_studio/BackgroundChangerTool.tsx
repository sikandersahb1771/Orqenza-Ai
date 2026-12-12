import React, { useState, useEffect, useRef } from "react";
import { Download, Upload, Check } from "lucide-react";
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

const SOLID_COLORS = [
  { label: "Studio White", hex: "#ffffff" },
  { label: "Off-White", hex: "#f4f4f5" },
  { label: "Cool Gray", hex: "#71717a" },
  { label: "Cyber Dark", hex: "#18181b" },
  { label: "Passport Blue", hex: "#3b82f6" },
  { label: "Sky Blue", hex: "#93c5fd" },
  { label: "Sunset Peach", hex: "#fb923c" },
  { label: "Emerald Green", hex: "#10b981" },
  { label: "Rose Pink", hex: "#f43f5e" },
  { label: "Lavender", hex: "#a855f7" }
];

const GRADIENTS = [
  { label: "Sunset Glow", c1: "#ff7e5f", c2: "#feb47b" },
  { label: "Aurora Night", c1: "#00c6ff", c2: "#0072ff" },
  { label: "Neon Cyber", c1: "#ec4899", c2: "#8b5cf6" },
  { label: "Dark Moody", c1: "#1e1e24", c2: "#000000" },
  { label: "Pastel Clean", c1: "#e0c3fc", c2: "#8ec5fc" }
];

export const BackgroundChangerTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage,
  onSwitchTool
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [bgType, setBgType] = useState<"solid" | "gradient" | "image">("solid");
  const [selectedColor, setSelectedColor] = useState<string>("#ffffff");
  const [selectedGradient, setSelectedGradient] = useState<{ c1: string; c2: string }>(GRADIENTS[0]);
  const [customBgImage, setCustomBgImage] = useState<string | null>(null);
  const [compositeUrl, setCompositeUrl] = useState<string | null>(null);
  const customBgInputRef = useRef<HTMLInputElement>(null);

  // Render composite image on canvas
  useEffect(() => {
    if (!imageState.dataUrl) return;

    const fgImg = new Image();
    fgImg.crossOrigin = "anonymous";
    fgImg.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = fgImg.naturalWidth;
      canvas.height = fgImg.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Draw Background
      if (bgType === "solid") {
        ctx.fillStyle = selectedColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(fgImg, 0, 0);
        setCompositeUrl(canvas.toDataURL("image/jpeg", 0.95));
      } else if (bgType === "gradient") {
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, selectedGradient.c1);
        grad.addColorStop(1, selectedGradient.c2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(fgImg, 0, 0);
        setCompositeUrl(canvas.toDataURL("image/jpeg", 0.95));
      } else if (bgType === "image" && customBgImage) {
        const bgImg = new Image();
        bgImg.onload = () => {
          ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
          ctx.drawImage(fgImg, 0, 0);
          setCompositeUrl(canvas.toDataURL("image/jpeg", 0.95));
        };
        bgImg.src = customBgImage;
      } else {
        // Fallback to solid
        ctx.fillStyle = selectedColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(fgImg, 0, 0);
        setCompositeUrl(canvas.toDataURL("image/jpeg", 0.95));
      }
    };
    fgImg.src = imageState.dataUrl;
  }, [imageState.dataUrl, bgType, selectedColor, selectedGradient, customBgImage]);

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomBgImage(event.target?.result as string);
        setBgType("image");
        showToast("Custom background backdrop loaded!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = () => {
    if (!compositeUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + "-new-background.jpg";
    downloadDataUrl(compositeUrl, name);
    showToast("Image with new background downloaded!", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          🎨 Background Changer
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Replace or add a clean studio color, modern gradient, or scenic custom background.
        </p>
      </div>

      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          title="Drop image (transparent PNG or photo) to change its background"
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

            {/* Background Style Switcher */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "solid", label: "Solid Color" },
                { id: "gradient", label: "Gradients" },
                { id: "image", label: "Custom Photo" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBgType(tab.id as any)}
                  className={cn(
                    "py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center",
                    bgType === tab.id
                      ? "bg-pink-600 border-pink-500 text-white"
                      : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Solid Colors Palette */}
            {bgType === "solid" && (
              <div className="space-y-3">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                  Studio Colors:
                </span>
                <div className="grid grid-cols-5 gap-2.5">
                  {SOLID_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setSelectedColor(c.hex)}
                      className={cn(
                        "w-full h-11 rounded-xl border-2 transition-all cursor-pointer relative shadow-sm",
                        selectedColor === c.hex ? "border-pink-500 scale-110 shadow-lg" : "border-white/20 hover:scale-105"
                      )}
                      style={{ backgroundColor: c.hex }}
                      title={c.label}
                    >
                      {selectedColor === c.hex && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Check className={cn("w-4 h-4", c.hex === "#ffffff" || c.hex === "#f4f4f5" ? "text-black" : "text-white")} />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Custom Color Input */}
                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="color"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-10 h-10 rounded-xl bg-transparent cursor-pointer border border-white/20"
                  />
                  <span className="text-xs font-bold text-zinc-300">
                    Hex Code: <code className="text-pink-400 font-mono font-bold">{selectedColor.toUpperCase()}</code>
                  </span>
                </div>
              </div>
            )}

            {/* Gradient Options */}
            {bgType === "gradient" && (
              <div className="space-y-3">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                  Modern Gradients:
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {GRADIENTS.map((g) => (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => setSelectedGradient(g)}
                      className={cn(
                        "h-14 rounded-2xl border-2 transition-all cursor-pointer p-2 flex flex-col justify-end text-left shadow-md",
                        selectedGradient.label === g.label ? "border-white scale-105" : "border-white/20 hover:scale-102"
                      )}
                      style={{ background: `linear-gradient(135deg, ${g.c1}, ${g.c2})` }}
                    >
                      <span className="text-[11px] font-black text-white drop-shadow-md">{g.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Photo Backdrop */}
            {bgType === "image" && (
              <div className="space-y-3">
                <input
                  ref={customBgInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCustomBgUpload}
                />
                <button
                  type="button"
                  onClick={() => customBgInputRef.current?.click()}
                  className="w-full p-4 rounded-2xl border-2 border-dashed border-white/20 hover:border-pink-500 bg-white/5 flex items-center justify-center gap-2 text-xs font-bold text-zinc-300 cursor-pointer transition-all"
                >
                  <Upload className="w-4 h-4 text-pink-400" />
                  <span>{customBgImage ? "Change Background Photo" : "Upload Custom Backdrop Photo"}</span>
                </button>
                {customBgImage && (
                  <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
                    <Check className="w-4 h-4" />
                    <span>Custom background image loaded!</span>
                  </div>
                )}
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
              <span>Download Image With New Background</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Composite Preview</span>
              <span className="text-xs font-bold text-pink-400">High Resolution</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {compositeUrl ? (
                <img
                  src={compositeUrl}
                  alt="New Background Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
                />
              ) : null}
            </div>

            {onSwitchTool && (
              <div className="w-full pt-4 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Need to remove background first?</span>
                <button
                  type="button"
                  onClick={() => onSwitchTool("remove-bg")}
                  className="px-3 py-1.5 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400 font-bold text-xs hover:bg-pink-500/25 transition-all cursor-pointer"
                >
                  ← Open Background Remover
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
