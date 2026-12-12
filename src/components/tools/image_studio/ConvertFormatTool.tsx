import React, { useState, useEffect } from "react";
import { Download, Check } from "lucide-react";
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

type SupportedFormat = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

export const ConvertFormatTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage,
  onSwitchTool
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [targetFormat, setTargetFormat] = useState<SupportedFormat>("image/png");
  const [quality, setQuality] = useState<number>(0.92);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [convertedSize, setConvertedSize] = useState<number>(0);

  useEffect(() => {
    if (!imageState.dataUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // If converting to JPEG, fill background with white to avoid black background on transparent images
        if (targetFormat === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL(targetFormat, quality);
        setConvertedUrl(dataUrl);
        setConvertedSize(Math.round((dataUrl.length * 3) / 4));
      }
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, targetFormat, quality]);

  const getExtension = (fmt: SupportedFormat) => {
    switch (fmt) {
      case "image/png": return "png";
      case "image/jpeg": return "jpg";
      case "image/webp": return "webp";
      case "image/gif": return "gif";
    }
  };

  const handleDownload = () => {
    if (!convertedUrl) return;
    const ext = getExtension(targetFormat);
    const base = imageState.fileName.replace(/\.[^/.]+$/, "");
    downloadDataUrl(convertedUrl, `${base}.${ext}`);
    showToast(`Image converted & downloaded as .${ext.toUpperCase()}`, "success");
  };

  const formatList: { id: SupportedFormat; label: string; ext: string; desc: string; supportsTransparent: boolean }[] = [
    {
      id: "image/png",
      label: "PNG (Lossless)",
      ext: "PNG",
      desc: "Best for graphics, screenshots, logos & transparent backgrounds.",
      supportsTransparent: true
    },
    {
      id: "image/jpeg",
      label: "JPG / JPEG",
      ext: "JPG",
      desc: "Standard photo format with excellent compression for web and print.",
      supportsTransparent: false
    },
    {
      id: "image/webp",
      label: "WebP (Modern)",
      ext: "WEBP",
      desc: "Next-gen Google format, 30% smaller than JPG with transparency support.",
      supportsTransparent: true
    },
    {
      id: "image/gif",
      label: "GIF (Raster)",
      ext: "GIF",
      desc: "Compact graphic format compatible with all older web platforms.",
      supportsTransparent: true
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          🔄 Convert Image Format
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Convert seamlessly between JPG, PNG, WebP, and GIF with custom quality retention.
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

            {/* Target Format Options */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Choose Output Format:
              </span>
              <div className="space-y-2">
                {formatList.map((fmt) => {
                  const isSelected = targetFormat === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setTargetFormat(fmt.id)}
                      className={cn(
                        "w-full p-3.5 rounded-2xl border flex items-center justify-between text-left transition-all cursor-pointer",
                        isSelected
                          ? "bg-pink-600/20 border-pink-500 text-white"
                          : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                      )}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black uppercase text-pink-400">.{fmt.ext}</span>
                          <span className="text-xs font-bold">{fmt.label}</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-tight">{fmt.desc}</p>
                      </div>

                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-pink-500 flex items-center justify-center text-white shrink-0 ml-2">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quality Slider (for JPG and WebP) */}
            {(targetFormat === "image/jpeg" || targetFormat === "image/webp") && (
              <div className="space-y-2 pt-2 border-t border-white/5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-zinc-300">Format Quality:</span>
                  <span className="text-pink-400 font-black">{Math.round(quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={quality}
                  onChange={(e) => setQuality(parseFloat(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                />
              </div>
            )}

            {/* Output Summary */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1.5">
              <div className="flex justify-between text-zinc-400">
                <span>Output Ext:</span>
                <span className="font-bold text-white uppercase">.{getExtension(targetFormat)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Estimated Size:</span>
                <span className="font-bold text-emerald-400">{formatBytes(convertedSize)}</span>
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
              <span>Download .{getExtension(targetFormat).toUpperCase()}</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Converted File Preview</span>
              <span className="text-xs font-bold text-pink-400 uppercase">
                .{getExtension(targetFormat)} • {formatBytes(convertedSize)}
              </span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {convertedUrl ? (
                <img
                  src={convertedUrl}
                  alt="Converted Output Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-md border border-white/10"
                />
              ) : null}
            </div>

            {onSwitchTool && (
              <div className="w-full pt-4 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Need to make a PDF of this image?</span>
                <button
                  type="button"
                  onClick={() => onSwitchTool("image-to-pdf")}
                  className="px-3 py-1.5 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400 font-bold text-xs hover:bg-pink-500/25 transition-all cursor-pointer"
                >
                  Image to PDF →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
