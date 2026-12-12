import React, { useState, useEffect, useRef } from "react";
import { Download, Type, Image as ImageIcon, Upload } from "lucide-react";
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

export const WatermarkTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [watermarkType, setWatermarkType] = useState<"text" | "image">("text");
  // Text watermark options
  const [text, setText] = useState<string>("© Copyright Protected");
  const [fontSize, setFontSize] = useState<number>(36);
  const [textColor, setTextColor] = useState<string>("#ffffff");
  const [opacity, setOpacity] = useState<number>(0.65);
  const [position, setPosition] = useState<"br" | "center" | "tl" | "tile">("br");
  const angle = -25; // for tile or center
  // Logo image watermark
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState<number>(0.2); // 20% of base image width
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [watermarkedUrl, setWatermarkedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imageState.dataUrl) return;

    const baseImg = new Image();
    baseImg.crossOrigin = "anonymous";
    baseImg.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = baseImg.naturalWidth;
      canvas.height = baseImg.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Draw original base image
      ctx.drawImage(baseImg, 0, 0);

      // 2. Draw watermark
      ctx.save();
      ctx.globalAlpha = opacity;

      if (watermarkType === "text" && text.trim()) {
        ctx.fillStyle = textColor;
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.textBaseline = "middle";

        if (position === "tile") {
          // Diagonal repeating pattern across canvas
          const stepX = fontSize * 10;
          const stepY = fontSize * 6;
          for (let x = -canvas.width; x < canvas.width * 2; x += stepX) {
            for (let y = -canvas.height; y < canvas.height * 2; y += stepY) {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate((angle * Math.PI) / 180);
              ctx.fillText(text, 0, 0);
              ctx.restore();
            }
          }
        } else if (position === "center") {
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate((angle * Math.PI) / 180);
          ctx.textAlign = "center";
          ctx.fillText(text, 0, 0);
        } else if (position === "tl") {
          ctx.textAlign = "left";
          ctx.fillText(text, 30, 30 + fontSize / 2);
        } else {
          // Bottom-Right
          ctx.textAlign = "right";
          ctx.fillText(text, canvas.width - 30, canvas.height - 30);
        }
      } else if (watermarkType === "image" && logoUrl) {
        const logo = new Image();
        logo.onload = () => {
          const lWidth = Math.round(canvas.width * logoScale);
          const lRatio = logo.naturalWidth / logo.naturalHeight;
          const lHeight = Math.round(lWidth / lRatio);

          let lx = canvas.width - lWidth - 30;
          let ly = canvas.height - lHeight - 30;

          if (position === "center") {
            lx = (canvas.width - lWidth) / 2;
            ly = (canvas.height - lHeight) / 2;
          } else if (position === "tl") {
            lx = 30;
            ly = 30;
          }

          ctx.drawImage(logo, lx, ly, lWidth, lHeight);
          ctx.restore();
          setWatermarkedUrl(canvas.toDataURL("image/jpeg", 0.95));
        };
        logo.src = logoUrl;
        return; // handle async load
      }

      ctx.restore();
      setWatermarkedUrl(canvas.toDataURL("image/jpeg", 0.95));
    };
    baseImg.src = imageState.dataUrl;
  }, [imageState.dataUrl, watermarkType, text, fontSize, textColor, opacity, position, angle, logoUrl, logoScale]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoUrl(event.target?.result as string);
        setWatermarkType("image");
        showToast("Watermark logo loaded!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = () => {
    if (!watermarkedUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + "-watermarked.jpg";
    downloadDataUrl(watermarkedUrl, name);
    showToast("Protected watermarked image downloaded!", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          🛡️ Watermark Tool
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Stamp custom text, copyright notices, author handles, or logo watermarks to protect your photos.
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

            {/* Type Switcher */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setWatermarkType("text")}
                className={cn(
                  "p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5",
                  watermarkType === "text"
                    ? "bg-pink-600 border-pink-500 text-white"
                    : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                )}
              >
                <Type className="w-3.5 h-3.5" />
                <span>Text Watermark</span>
              </button>
              <button
                type="button"
                onClick={() => setWatermarkType("image")}
                className={cn(
                  "p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5",
                  watermarkType === "image"
                    ? "bg-pink-600 border-pink-500 text-white"
                    : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                )}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Logo Watermark</span>
              </button>
            </div>

            {/* Text Options */}
            {watermarkType === "text" ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-zinc-400">Watermark Text</label>
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold bg-white/5 border border-white/10 text-white outline-none focus:border-pink-500"
                    placeholder="e.g. © YourBrand / Confidential"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-400">Font Size:</span>
                      <span className="text-pink-400 font-mono">{fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="16"
                      max="100"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-400">Text Color:</span>
                      <span className="text-pink-400 font-mono">{textColor}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent cursor-pointer border border-white/20"
                      />
                      <button
                        type="button"
                        onClick={() => setTextColor("#ffffff")}
                        className="px-2 py-1 rounded text-[10px] bg-white/10 text-white"
                      >
                        White
                      </button>
                      <button
                        type="button"
                        onClick={() => setTextColor("#000000")}
                        className="px-2 py-1 rounded text-[10px] bg-white/10 text-white"
                      >
                        Black
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="w-full p-4 rounded-2xl border-2 border-dashed border-white/20 hover:border-pink-500 bg-white/5 flex items-center justify-center gap-2 text-xs font-bold text-zinc-300 cursor-pointer transition-all"
                >
                  <Upload className="w-4 h-4 text-pink-400" />
                  <span>{logoUrl ? "Replace Logo Image" : "Upload Brand Logo PNG"}</span>
                </button>

                {logoUrl && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-400">Logo Size:</span>
                      <span className="text-pink-400 font-mono">{Math.round(logoScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.05"
                      max="0.6"
                      step="0.05"
                      value={logoScale}
                      onChange={(e) => setLogoScale(parseFloat(e.target.value))}
                      className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Placement & Opacity */}
            <div className="space-y-3 pt-2 border-t border-white/5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-zinc-300">Opacity / Transparency:</span>
                  <span className="text-pink-400 font-mono">{Math.round(opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Positioning:</span>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: "br", label: "Bottom Right" },
                    { id: "center", label: "Center" },
                    { id: "tl", label: "Top Left" },
                    { id: "tile", label: "Tile Pattern" }
                  ].map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => setPosition(pos.id as any)}
                      className={cn(
                        "p-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer text-center",
                        position === pos.id
                          ? "bg-pink-600 border-pink-500 text-white"
                          : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                      )}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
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
              <span>Download Watermarked Image</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Watermarked Result</span>
              <span className="text-xs font-bold text-pink-400">Position: {position.toUpperCase()}</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {watermarkedUrl ? (
                <img
                  src={watermarkedUrl}
                  alt="Watermark Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
                />
              ) : null}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              🔒 Prevents unauthorized reuse of your content across social platforms and websites.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
