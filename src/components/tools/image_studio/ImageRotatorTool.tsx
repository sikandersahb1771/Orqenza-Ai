import React, { useState, useEffect } from "react";
import { Download, RotateCw, RotateCcw, FlipHorizontal, FlipVertical, Check } from "lucide-react";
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

export const ImageRotatorTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [rotationDegrees, setRotationDegrees] = useState<number>(0); // 0, 90, 180, 270
  const [fineAngle, setFineAngle] = useState<number>(0); // -45 to +45
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [transformedUrl, setTransformedUrl] = useState<string | null>(null);

  const rotateBy = (deg: number) => {
    setRotationDegrees((prev) => (prev + deg + 360) % 360);
  };

  useEffect(() => {
    if (!imageState.dataUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const totalAngle = (rotationDegrees + fineAngle) * (Math.PI / 180);
      const is90or270 = Math.abs(rotationDegrees % 180) === 90 && fineAngle === 0;

      const canvas = document.createElement("canvas");
      if (is90or270) {
        canvas.width = img.naturalHeight;
        canvas.height = img.naturalWidth;
      } else {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(totalAngle);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();

      setTransformedUrl(canvas.toDataURL("image/png"));
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, rotationDegrees, fineAngle, flipH, flipV]);

  const handleDownload = () => {
    if (!transformedUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + "-transformed.png";
    downloadDataUrl(transformedUrl, name);
    showToast("Rotated/Flipped image downloaded!", "success");
  };

  const handleApplyToShared = () => {
    if (!transformedUrl) return;
    onUpdateImage({
      dataUrl: transformedUrl,
      fileName: imageState.fileName.replace(/\.[^/.]+$/, "") + "-rotated.png"
    });
    showToast("Updated image saved across all tools!", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          🔄 Rotate & Flip Image
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Rotate 90°, 180°, fine-tilt straighten horizon, and mirror flip horizontally or vertically.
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

            {/* 90° Rotation Buttons */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">90° Step Rotation:</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => rotateBy(-90)}
                  className="p-3 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <RotateCcw className="w-4 h-4 text-pink-400" />
                  <span>90° Left (CCW)</span>
                </button>
                <button
                  type="button"
                  onClick={() => rotateBy(90)}
                  className="p-3 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <RotateCw className="w-4 h-4 text-pink-400" />
                  <span>90° Right (CW)</span>
                </button>
              </div>
            </div>

            {/* Mirror Flipping Buttons */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Mirror & Flip:</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFlipH(!flipH)}
                  className={cn(
                    "p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-2",
                    flipH
                      ? "bg-pink-600 border-pink-500 text-white"
                      : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                  )}
                >
                  <FlipHorizontal className="w-4 h-4" />
                  <span>Flip Horizontal (Mirror)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV(!flipV)}
                  className={cn(
                    "p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-2",
                    flipV
                      ? "bg-pink-600 border-pink-500 text-white"
                      : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                  )}
                >
                  <FlipVertical className="w-4 h-4" />
                  <span>Flip Vertical</span>
                </button>
              </div>
            </div>

            {/* Fine Tilt Straighten */}
            <div className="space-y-1.5 pt-2 border-t border-white/5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-300">Fine Tilt Horizon Straightener:</span>
                <span className="text-pink-400 font-mono">{fineAngle}°</span>
              </div>
              <input
                type="range"
                min="-45"
                max="45"
                value={fineAngle}
                onChange={(e) => setFineAngle(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-500">
                <span>-45°</span>
                <span>0° Center</span>
                <span>+45°</span>
              </div>
            </div>

            {/* Action Buttons */}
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
                <span>Download Rotated Image</span>
              </button>

              <button
                type="button"
                onClick={handleApplyToShared}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Apply & Continue With Other Tools</span>
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Orientation Preview</span>
              <span className="text-xs font-bold text-pink-400">
                {rotationDegrees + fineAngle}° Total Angle
              </span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {transformedUrl ? (
                <img
                  src={transformedUrl}
                  alt="Rotated Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
                />
              ) : null}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              💡 Mirroring is great for selfies where phone camera flipped your photo backwards.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
