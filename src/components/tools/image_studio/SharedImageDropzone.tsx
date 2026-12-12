import React, { useRef } from "react";
import { Upload, Sparkles, Image as ImageIcon, RotateCcw } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../../ThemeContext";
import { SAMPLE_IMAGES, formatBytes } from "@/src/lib/image-studio-utils";

interface SharedImageDropzoneProps {
  image: string | null;
  fileName: string;
  fileSize?: number;
  width?: number;
  height?: number;
  onImageLoaded: (dataUrl: string, name: string, size?: number, w?: number, h?: number) => void;
  onClear?: () => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export const SharedImageDropzone: React.FC<SharedImageDropzoneProps> = ({
  image,
  fileName,
  fileSize,
  width,
  height,
  onImageLoaded,
  onClear,
  title = "Drop your image here, browse, or paste (Ctrl+V)",
  subtitle = "Supports JPG, PNG, WebP, GIF, SVG (Up to 25MB)",
  compact = false
}) => {
  const { theme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        onImageLoaded(dataUrl, file.name, file.size, img.naturalWidth, img.naturalHeight);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const loadSample = async (sample: typeof SAMPLE_IMAGES[0]) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        onImageLoaded(dataUrl, sample.name, 450000, img.naturalWidth, img.naturalHeight);
      }
    };
    img.src = sample.url;
  };

  if (image && compact) {
    return (
      <div className={cn(
        "p-3 rounded-2xl border flex items-center justify-between gap-4",
        theme === "midnight" ? "bg-white/5 border-white/10" :
        theme === "glass" ? "bg-white/70 border-zinc-200" :
        "bg-yellow-50 border-2 border-black"
      )}>
        <div className="flex items-center gap-3 overflow-hidden">
          <img src={image} alt="Preview thumbnail" className="w-12 h-12 object-cover rounded-xl border border-white/10" />
          <div className="truncate">
            <p className="text-xs font-bold truncate text-white dark:text-white light:text-zinc-900">{fileName}</p>
            <p className="text-[11px] text-zinc-400">
              {width && height ? `${width} × ${height} px` : ""} {fileSize ? `• ${formatBytes(fileSize)}` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
          >
            Change Image
          </button>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
              title="Clear Image"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className={cn(
        "p-8 md:p-12 rounded-[2.5rem] border-2 border-dashed transition-all text-center relative group",
        theme === "midnight"
          ? "bg-zinc-950/60 border-white/15 hover:border-pink-500/50 hover:bg-zinc-900/40"
          : theme === "glass"
          ? "bg-white/60 border-zinc-300 hover:border-pink-500 hover:bg-white/90"
          : "bg-white border-black hover:bg-yellow-50 shadow-[8px_8px_0px_0px_#000]"
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-tr from-pink-500/20 to-purple-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
          <Upload className="w-8 h-8" />
        </div>

        <div>
          <h4 className={cn(
            "text-lg sm:text-xl font-black tracking-tight",
            theme === "brutalist" ? "text-black" : "text-white"
          )}>
            {title}
          </h4>
          <p className="text-xs text-zinc-400 mt-1">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg",
              theme === "midnight" ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" :
              theme === "glass" ? "bg-pink-600 hover:bg-pink-700 text-white shadow-pink-500/20" :
              "bg-black text-yellow-400 border-2 border-black"
            )}
          >
            Choose Image File
          </button>
        </div>

        {/* 1-Click Sample Image Quick Load */}
        <div className="pt-4 border-t border-white/5">
          <p className="text-[11px] font-bold text-zinc-400 mb-2 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3 h-3 text-pink-400" />
            <span>Or try with an instant sample photo:</span>
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {SAMPLE_IMAGES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => loadSample(sample)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5",
                  theme === "midnight" ? "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white" :
                  theme === "glass" ? "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50" :
                  "bg-yellow-100 border-2 border-black text-black font-bold"
                )}
              >
                <ImageIcon className="w-3 h-3 text-pink-400" />
                <span>{sample.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
