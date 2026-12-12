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

const MEME_PRESETS = [
  { top: "ONE DOES NOT SIMPLY", bottom: "CREATE 20 IMAGE TOOLS IN ONE SITTING" },
  { top: "WHEN THE CODE WORKS", bottom: "ON THE VERY FIRST TRY" },
  { top: "NOBODY:", bottom: "ME AT 3 AM OPTIMIZING CODE" },
  { top: "EXPECTATION", bottom: "REALITY" }
];

export const MemeGeneratorTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [topText, setTopText] = useState<string>("WHEN YOUR REACH GOES UP");
  const [bottomText, setBottomText] = useState<string>("AND ENGAGEMENT 10X EXPLODES");
  const [fontSize, setFontSize] = useState<number>(42);
  const [textColor, setTextColor] = useState<string>("#ffffff");
  const [allCaps, setAllCaps] = useState<boolean>(true);
  const [memeUrl, setMemeUrl] = useState<string | null>(null);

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

      // Draw base image
      ctx.drawImage(img, 0, 0);

      // Meme text styling
      ctx.font = `900 ${fontSize}px Impact, "Arial Black", sans-serif`;
      ctx.fillStyle = textColor;
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(3, fontSize / 8);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";

      // Render Top Text
      if (topText.trim()) {
        const textToDraw = allCaps ? topText.toUpperCase() : topText;
        ctx.strokeText(textToDraw, canvas.width / 2, 24);
        ctx.fillText(textToDraw, canvas.width / 2, 24);
      }

      // Render Bottom Text
      if (bottomText.trim()) {
        ctx.textBaseline = "bottom";
        const textToDraw = allCaps ? bottomText.toUpperCase() : bottomText;
        ctx.strokeText(textToDraw, canvas.width / 2, canvas.height - 24);
        ctx.fillText(textToDraw, canvas.width / 2, canvas.height - 24);
      }

      setMemeUrl(canvas.toDataURL("image/jpeg", 0.95));
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, topText, bottomText, fontSize, textColor, allCaps]);

  const handleDownload = () => {
    if (!memeUrl) return;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + "-meme.jpg";
    downloadDataUrl(memeUrl, name);
    showToast("Meme downloaded! Share it with the world.", "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          😂 Meme Generator
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Add iconic top & bottom impact text with black stroke outlines to create viral memes.
        </p>
      </div>

      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          title="Upload image or template photo to create your meme"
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

            {/* Top Text Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-zinc-400">Top Header Caption</label>
              <input
                type="text"
                value={topText}
                onChange={(e) => setTopText(e.target.value)}
                placeholder="TOP TEXT..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold bg-white/5 border border-white/10 text-white outline-none focus:border-pink-500 font-mono uppercase"
              />
            </div>

            {/* Bottom Text Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-zinc-400">Bottom Footer Caption</label>
              <input
                type="text"
                value={bottomText}
                onChange={(e) => setBottomText(e.target.value)}
                placeholder="BOTTOM TEXT..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold bg-white/5 border border-white/10 text-white outline-none focus:border-pink-500 font-mono uppercase"
              />
            </div>

            {/* Font Options */}
            <div className="space-y-3 pt-2 border-t border-white/5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-zinc-300">Text Size:</span>
                  <span className="text-pink-400 font-mono">{fontSize}px</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="90"
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value))}
                  className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allCaps}
                    onChange={(e) => setAllCaps(e.target.checked)}
                    className="w-4 h-4 rounded accent-pink-500"
                  />
                  <span className="text-xs font-bold text-zinc-300">Force ALL CAPS (Meme Standard)</span>
                </label>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTextColor("#ffffff")}
                    className={cn("w-6 h-6 rounded-full bg-white border cursor-pointer", textColor === "#ffffff" ? "ring-2 ring-pink-500" : "")}
                  />
                  <button
                    type="button"
                    onClick={() => setTextColor("#facc15")}
                    className={cn("w-6 h-6 rounded-full bg-yellow-400 border cursor-pointer", textColor === "#facc15" ? "ring-2 ring-pink-500" : "")}
                  />
                </div>
              </div>
            </div>

            {/* Quick Viral Presets */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Quick Meme Templates:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {MEME_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setTopText(p.top);
                      setBottomText(p.bottom);
                    }}
                    className="p-2 rounded-xl text-[10px] font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-left cursor-pointer transition-all truncate"
                  >
                    "{p.top}..."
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
              <span>Download Meme</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Meme Canvas</span>
              <span className="text-xs font-bold text-pink-400">Viral Ready</span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {memeUrl ? (
                <img
                  src={memeUrl}
                  alt="Meme Preview"
                  className="max-h-[380px] w-auto object-contain rounded-2xl shadow-xl border border-white/10"
                />
              ) : null}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              🔥 Ready to export and post directly on Reddit, Instagram, and group chats.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
