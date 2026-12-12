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

interface PassportSize {
  id: string;
  name: string;
  country: string;
  widthMm: number;
  heightMm: number;
  pixelW: number;
  pixelH: number;
}

const PASSPORT_SIZES: PassportSize[] = [
  { id: "in-eu", name: "India / UK / EU (35×45 mm)", country: "India & Europe", widthMm: 35, heightMm: 45, pixelW: 413, pixelH: 531 },
  { id: "us", name: "US Passport / Visa (2×2 in)", country: "USA", widthMm: 51, heightMm: 51, pixelW: 600, pixelH: 600 },
  { id: "schengen", name: "Schengen Visa (35×45 mm)", country: "Europe", widthMm: 35, heightMm: 45, pixelW: 413, pixelH: 531 },
  { id: "canada", name: "Canada Passport (50×70 mm)", country: "Canada", widthMm: 50, heightMm: 70, pixelW: 590, pixelH: 826 },
  { id: "stamp", name: "Stamp / ID Card (30×40 mm)", country: "General ID", widthMm: 30, heightMm: 40, pixelW: 354, pixelH: 472 }
];

const PASSPORT_BGS = [
  { label: "Pure White", hex: "#ffffff", border: true },
  { label: "Light Off-White", hex: "#f4f4f5", border: true },
  { label: "Soft Light Blue", hex: "#bae6fd", border: false },
  { label: "Passport Blue", hex: "#3b82f6", border: false },
  { label: "Light Gray", hex: "#e4e4e7", border: true }
];

export const PassportPhotoMakerTool: React.FC<ToolProps> = ({
  imageState,
  onUpdateImage
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [selectedSize, setSelectedSize] = useState<PassportSize>(PASSPORT_SIZES[0]);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [sheetLayout, setSheetLayout] = useState<"single" | "4-grid" | "6-grid" | "8-grid">("single");
  const showFaceGuide = true;
  const [passportUrl, setPassportUrl] = useState<string | null>(null);

  // Generate Passport Canvas
  useEffect(() => {
    if (!imageState.dataUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      // 1. Render single cropped photo first
      const singleCanvas = document.createElement("canvas");
      singleCanvas.width = selectedSize.pixelW;
      singleCanvas.height = selectedSize.pixelH;
      const sCtx = singleCanvas.getContext("2d");
      if (!sCtx) return;

      // Fill background color
      sCtx.fillStyle = bgColor;
      sCtx.fillRect(0, 0, selectedSize.pixelW, selectedSize.pixelH);

      // Draw portrait centered & scaled to fill
      const scaleFactor = Math.max(
        selectedSize.pixelW / img.naturalWidth,
        selectedSize.pixelH / img.naturalHeight
      );
      const scaledW = img.naturalWidth * scaleFactor;
      const scaledH = img.naturalHeight * scaleFactor;
      const posX = (selectedSize.pixelW - scaledW) / 2;
      const posY = (selectedSize.pixelH - scaledH) / 2;

      sCtx.drawImage(img, posX, posY, scaledW, scaledH);

      // Subtle cutting border
      sCtx.strokeStyle = "rgba(0, 0, 0, 0.15)";
      sCtx.lineWidth = 1;
      sCtx.strokeRect(0, 0, selectedSize.pixelW, selectedSize.pixelH);

      if (sheetLayout === "single") {
        setPassportUrl(singleCanvas.toDataURL("image/jpeg", 0.95));
      } else {
        // Multi-photo print sheet (Standard 4x6 inch / 1200x1800 px)
        const sheetCanvas = document.createElement("canvas");
        sheetCanvas.width = 1800;
        sheetCanvas.height = 1200;
        const shCtx = sheetCanvas.getContext("2d");
        if (!shCtx) return;

        // White paper background
        shCtx.fillStyle = "#ffffff";
        shCtx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);

        let cols = 2;
        let rows = 2;
        if (sheetLayout === "6-grid") {
          cols = 3;
          rows = 2;
        } else if (sheetLayout === "8-grid") {
          cols = 4;
          rows = 2;
        }

        const marginX = 80;
        const marginY = 80;
        const spacingX = 40;
        const spacingY = 40;

        const cellW = (sheetCanvas.width - marginX * 2 - spacingX * (cols - 1)) / cols;
        const cellH = (cellW / selectedSize.pixelW) * selectedSize.pixelH;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = marginX + c * (cellW + spacingX);
            const y = marginY + r * (cellH + spacingY);

            shCtx.drawImage(singleCanvas, x, y, cellW, cellH);

            // Cutting dash marks
            shCtx.strokeStyle = "rgba(0, 0, 0, 0.25)";
            shCtx.lineWidth = 1;
            shCtx.setLineDash([4, 4]);
            shCtx.strokeRect(x, y, cellW, cellH);
            shCtx.setLineDash([]);
          }
        }

        setPassportUrl(sheetCanvas.toDataURL("image/jpeg", 0.95));
      }
    };
    img.src = imageState.dataUrl;
  }, [imageState.dataUrl, selectedSize, bgColor, sheetLayout]);

  const handleDownload = () => {
    if (!passportUrl) return;
    const suffix = sheetLayout === "single" ? `-${selectedSize.id}` : `-print-sheet-${sheetLayout}`;
    const name = imageState.fileName.replace(/\.[^/.]+$/, "") + `${suffix}.jpg`;
    downloadDataUrl(passportUrl, name);
    showToast(`Passport photo ${sheetLayout === "single" ? "photo" : "print sheet"} downloaded!`, "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-2xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          🛂 Passport & Visa Photo Maker
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Generate official standard passport photos with compliant backgrounds and printable multi-photo sheets.
        </p>
      </div>

      {!imageState.dataUrl ? (
        <SharedImageDropzone
          image={null}
          fileName=""
          title="Upload headshot / portrait for passport photo"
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

            {/* Country Standard Size Selection */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Standard Passport Size:
              </span>
              <div className="space-y-1.5">
                {PASSPORT_SIZES.map((size) => {
                  const isSelected = selectedSize.id === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between",
                        isSelected
                          ? "bg-pink-600 border-pink-500 text-white"
                          : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                      )}
                    >
                      <div>
                        <p className="text-xs font-black">{size.name}</p>
                        <p className="text-[10px] text-zinc-400">{size.country} • {size.pixelW}×{size.pixelH} px</p>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Passport Background Colors */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Official Background Color:
              </span>
              <div className="flex flex-wrap gap-2">
                {PASSPORT_BGS.map((bg) => (
                  <button
                    key={bg.hex}
                    type="button"
                    onClick={() => setBgColor(bg.hex)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5",
                      bgColor === bg.hex
                        ? "border-pink-500 bg-pink-500/20 text-white"
                        : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-black/20" style={{ backgroundColor: bg.hex }} />
                    <span>{bg.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Print Sheet Layout */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Print Sheet Layout:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "single", label: "Single Photo (1x)" },
                  { id: "4-grid", label: "4 Photos (2×2 Grid)" },
                  { id: "6-grid", label: "6 Photos (3×2 Grid)" },
                  { id: "8-grid", label: "8 Photos (4×2 Grid)" }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSheetLayout(item.id as any)}
                    className={cn(
                      "p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center",
                      sheetLayout === item.id
                        ? "bg-pink-600 border-pink-500 text-white"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    {item.label}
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
              <span>Download {sheetLayout === "single" ? "Single Passport Photo" : "Printable Sheet"}</span>
            </button>
          </div>

          {/* Preview */}
          <div className={cn(
            "lg:col-span-7 p-6 rounded-[2rem] border shadow-xl flex flex-col justify-between items-center",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
          )}>
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/5">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Passport Layout Preview</span>
              <span className="text-xs font-bold text-pink-400">
                {selectedSize.name}
              </span>
            </div>

            <div className="my-auto py-6 max-w-full flex items-center justify-center overflow-hidden">
              {passportUrl ? (
                <div className="relative">
                  <img
                    src={passportUrl}
                    alt="Passport Preview"
                    className="max-h-[380px] w-auto object-contain rounded-xl shadow-2xl border border-white/10"
                  />
                  {sheetLayout === "single" && showFaceGuide && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className="w-[60%] h-[75%] rounded-[50%] border-2 border-dashed border-pink-500/50" />
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <div className="w-full pt-4 border-t border-white/5 text-[11px] text-zinc-400 text-center">
              🖨️ Ready to print at any photo studio or on standard 4×6 inch photo paper.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
