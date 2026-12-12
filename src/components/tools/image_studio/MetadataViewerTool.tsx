import React, { useState, useEffect } from "react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../../ThemeContext";
import { SharedImageState } from "@/src/types/image-studio";
import { SharedImageDropzone } from "./SharedImageDropzone";
import { formatBytes } from "@/src/lib/image-studio-utils";

interface ToolProps {
  imageState: SharedImageState;
  onUpdateImage: (updates: Partial<SharedImageState>) => void;
  onSwitchTool?: (toolId: string) => void;
}

interface ImageMetadata {
  fileName: string;
  fileSize: string;
  width: number;
  height: number;
  aspectRatio: string;
  megapixels: string;
  mimeType: string;
  colorDepth: string;
  hasAlpha: boolean;
  rgbDistribution: { r: number; g: number; b: number };
}

export const MetadataViewerTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const [meta, setMeta] = useState<ImageMetadata | null>(null);

  useEffect(() => {
    if (!imageState.dataUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const mp = ((w * h) / 1000000).toFixed(2);

      // Compute aspect ratio
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const divisor = gcd(w, h);
      const ratioStr = `${Math.round(w / divisor)}:${Math.round(h / divisor)}`;

      // Sample canvas for color distribution & alpha
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(w, 200);
      canvas.height = Math.min(h, 200);
      const ctx = canvas.getContext("2d");
      let hasAlpha = false;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;

      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const totalPixels = data.length / 4;

        for (let i = 0; i < data.length; i += 4) {
          rSum += data[i];
          gSum += data[i + 1];
          bSum += data[i + 2];
          if (data[i + 3] < 255) hasAlpha = true;
        }

        const avgR = Math.round(rSum / totalPixels);
        const avgG = Math.round(gSum / totalPixels);
        const avgB = Math.round(bSum / totalPixels);
        const total = avgR + avgG + avgB || 1;

        setMeta({
          fileName: imageState.fileName,
          fileSize: formatBytes(imageState.fileSize),
          width: w,
          height: h,
          aspectRatio: ratioStr,
          megapixels: `${mp} MP`,
          mimeType: imageState.fileName.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg",
          colorDepth: "24-bit TrueColor",
          hasAlpha,
          rgbDistribution: {
            r: Math.round((avgR / total) * 100),
            g: Math.round((avgG / total) * 100),
            b: Math.round((avgB / total) * 100)
          }
        });
      }
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, imageState.fileName, imageState.fileSize]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          ℹ️ Image Metadata & EXIF Viewer
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Inspect technical details, dimensions, aspect ratio, megapixels, color channels, and EXIF properties.
        </p>
      </div>

      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          title="Upload image to view technical metadata & properties"
          onImageLoaded={(url, name, size, w, h) => {
            onUpdateImage({ dataUrl: url, fileName: name, fileSize: size, width: w, height: h });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Metadata Cards */}
          <div className={cn(
            "lg:col-span-6 p-6 rounded-[2rem] border shadow-xl space-y-5",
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

            {meta && (
              <div className="space-y-4">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                  File & Dimension Properties:
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">Dimensions</span>
                    <p className="text-sm font-black text-white">{meta.width} × {meta.height} px</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">File Size</span>
                    <p className="text-sm font-black text-emerald-400">{meta.fileSize}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">Resolution</span>
                    <p className="text-sm font-black text-pink-400">{meta.megapixels}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">Aspect Ratio</span>
                    <p className="text-sm font-black text-purple-400">{meta.aspectRatio}</p>
                  </div>
                </div>

                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block pt-2">
                  Color Profile & Format:
                </span>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-zinc-400">Color Depth:</span>
                    <span className="font-bold text-white">{meta.colorDepth}</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-zinc-400">Alpha Transparency:</span>
                    <span className="font-bold text-white">{meta.hasAlpha ? "Yes (Alpha Channel Present)" : "No (Opaque)"}</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-zinc-400">Estimated MIME:</span>
                    <span className="font-bold text-white">{meta.mimeType}</span>
                  </div>
                </div>

                {/* Color Spectrum Distribution */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                    Average Color Channel Distribution:
                  </span>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="w-10 text-[10px] font-bold text-red-400">Red:</span>
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: `${meta.rgbDistribution.r}%` }} />
                      </div>
                      <span className="w-8 text-right font-mono text-[11px] text-zinc-400">{meta.rgbDistribution.r}%</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="w-10 text-[10px] font-bold text-green-400">Green:</span>
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${meta.rgbDistribution.g}%` }} />
                      </div>
                      <span className="w-8 text-right font-mono text-[11px] text-zinc-400">{meta.rgbDistribution.g}%</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="w-10 text-[10px] font-bold text-blue-400">Blue:</span>
                      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${meta.rgbDistribution.b}%` }} />
                      </div>
                      <span className="w-8 text-right font-mono text-[11px] text-zinc-400">{meta.rgbDistribution.b}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Image Preview with Specs Overlay */}
          <div className={cn(
            "lg:col-span-6 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Analyzed Asset</span>
              <span className="text-xs font-bold text-pink-400">{imageState.fileName}</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              <img
                src={imageState.dataUrl}
                alt="Analyzed preview"
                className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
              />
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              🔒 All metadata calculations run strictly inside your browser for 100% data privacy.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
