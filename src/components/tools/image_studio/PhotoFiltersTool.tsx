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

interface FilterDef {
  id: string;
  name: string;
  desc: string;
  css: string;
}

const FILTERS: FilterDef[] = [
  { id: "normal", name: "Original", desc: "No filter applied", css: "none" },
  { id: "bw", name: "B&W Noir", desc: "Classic high-contrast black & white", css: "grayscale(100%) contrast(120%)" },
  { id: "sepia", name: "Vintage Sepia", desc: "1970s warm nostalgic film tone", css: "sepia(80%) contrast(110%) brightness(95%)" },
  { id: "cyber", name: "Cyberpunk", desc: "Vibrant neon magenta and electric cyan", css: "hue-rotate(290deg) saturate(180%) contrast(120%)" },
  { id: "golden", name: "Golden Hour", desc: "Warm sunset radiance and glowing highlights", css: "sepia(35%) saturate(140%) brightness(105%)" },
  { id: "cinema", name: "Moody Cinema", desc: "Hollywood blockbuster matte grading", css: "contrast(125%) saturate(90%) brightness(95%)" },
  { id: "street", name: "Street Mono", desc: "Dramatic deep shadows and stark blacks", css: "grayscale(100%) contrast(170%) brightness(90%)" },
  { id: "cool", name: "Cool Teal", desc: "Calming nordic blue tone", css: "hue-rotate(180deg) saturate(110%)" },
  { id: "amber", name: "Warm Amber", desc: "Cozy interior cafe aesthetics", css: "sepia(45%) saturate(130%) brightness(102%)" },
  { id: "hdr", name: "Dramatic HDR", desc: "Punchy contrast and vibrant details", css: "contrast(135%) saturate(150%) brightness(102%)" },
  { id: "pastel", name: "Pastel Dream", desc: "Soft, gentle highlights and muted tones", css: "brightness(115%) contrast(85%) saturate(115%)" },
  { id: "invert", name: "Negative Invert", desc: "Artistic inverted negative film", css: "invert(100%)" }
];

export const PhotoFiltersTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [selectedFilter, setSelectedFilter] = useState<string>("bw");
  const [intensity, setIntensity] = useState<number>(100); // 0% - 100%
  const [filteredUrl, setFilteredUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imageState.dataUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const f = FILTERS.find((item) => item.id === selectedFilter) || FILTERS[0];

      if (f.id === "normal" || intensity === 0) {
        ctx.drawImage(img, 0, 0);
      } else {
        // Draw filtered image
        ctx.filter = f.css;
        ctx.drawImage(img, 0, 0);
        ctx.filter = "none";

        // Blend with original according to intensity
        if (intensity < 100) {
          const tempCanvas = document.createElement("canvas");
          tempCanvas.width = canvas.width;
          tempCanvas.height = canvas.height;
          const tempCtx = tempCanvas.getContext("2d");
          if (tempCtx) {
            tempCtx.drawImage(img, 0, 0);
            ctx.globalAlpha = 1 - intensity / 100;
            ctx.drawImage(tempCanvas, 0, 0);
            ctx.globalAlpha = 1;
          }
        }
      }

      setFilteredUrl(canvas.toDataURL("image/jpeg", 0.95));
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, selectedFilter, intensity]);

  const handleDownload = () => {
    if (!filteredUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + `-${selectedFilter}.jpg`;
    downloadDataUrl(filteredUrl, name);
    showToast("Filtered photo downloaded!", "success");
  };

  const handleApplyToShared = () => {
    if (!filteredUrl) return;
    onUpdateImage({
      dataUrl: filteredUrl,
      fileName: imageState.fileName.replace(/\.[^/.]+$/, "") + `-${selectedFilter}.jpg`
    });
    showToast("Filter applied to active working image!", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          ✨ Photo Filters (12+ Styles)
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Transform your photographs with one click using artistic color grading presets.
        </p>
      </div>

      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          title="Upload photo to apply aesthetic filters"
          onImageLoaded={(url, name, size, w, h) => {
            onUpdateImage({ dataUrl: url, fileName: name, fileSize: size, width: w, height: h });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Filter Selection Grid & Controls */}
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

            {/* Filter Intensity Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Filter Strength (Intensity):</span>
                <span className="text-pink-400 font-mono">{intensity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={intensity}
                onChange={(e) => setIntensity(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
            </div>

            {/* 12 Filter Cards */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Choose Aesthetic Style:
              </span>
              <div className="grid grid-cols-2 gap-2 max-h-[280px] overflow-y-auto pr-1">
                {FILTERS.map((f) => {
                  const isSelected = selectedFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFilter(f.id)}
                      className={cn(
                        "p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between",
                        isSelected
                          ? "bg-pink-600 border-pink-500 text-white shadow-md"
                          : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                      )}
                    >
                      <div>
                        <p className="text-xs font-black">{f.name}</p>
                        <p className="text-[10px] text-zinc-400 line-clamp-1">{f.desc}</p>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0 ml-1" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Download & Apply Buttons */}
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
                <span>Download Filtered Photo</span>
              </button>

              <button
                type="button"
                onClick={handleApplyToShared}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Save & Continue In Other Tools</span>
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Filtered Preview</span>
              <span className="text-xs font-bold text-pink-400">
                {FILTERS.find((f) => f.id === selectedFilter)?.name} ({intensity}%)
              </span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {filteredUrl ? (
                <img
                  src={filteredUrl}
                  alt="Filtered Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
                />
              ) : null}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              🎨 Instant color correction and cinema styling with zero quality loss.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
