import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Link as LinkIcon } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { cn } from '@/src/lib/utils';

export default function QRCodeGenerator() {
  const [value, setValue] = useState("https://google.com");
  const { theme } = useTheme();

  const downloadQR = () => {
    const svg = document.querySelector("#qr-code svg");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width || 256;
      canvas.height = img.height || 256;
      if (ctx && img.complete && img.naturalWidth > 0) {
        try {
          ctx.fillStyle = "white";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          const pngFile = canvas.toDataURL("image/png");
          const downloadLink = document.createElement("a");
          downloadLink.download = "qrcode.png";
          downloadLink.href = pngFile;
          downloadLink.click();
        } catch (e) {
          console.warn("Failed to render QR Code png:", e);
        }
      }
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
      <div className="space-y-6">
        <div className="space-y-2">
          <label className={cn("text-xs font-bold uppercase tracking-widest", theme === "brutalist" ? "text-black" : "text-zinc-500")}>Content / URL</label>
          <div className="relative">
            <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter text or URL..."
              className={cn(
                "w-full pl-11 pr-4 py-4 outline-none transition-all",
                theme === "midnight" ? "bg-black/40 border border-white/10 rounded-xl text-white focus:border-blue-500/50" :
                theme === "glass" ? "bg-white/20 border border-white/30 rounded-2xl text-zinc-800" :
                "border-4 border-black bg-white focus:translate-x-1 focus:translate-y-1 shadow-[4px_4px_0px_0px_#000]"
              )}
            />
          </div>
        </div>

        <button
          onClick={downloadQR}
          className={cn(
            "w-full py-4 font-bold flex items-center justify-center gap-2 transition-all",
            theme === "midnight" ? "bg-white text-black hover:bg-zinc-200 rounded-xl" :
            theme === "glass" ? "bg-zinc-800 text-white hover:bg-black rounded-2xl shadow-lg" :
            "bg-black text-white border-4 border-black hover:translate-x-1 hover:translate-y-1 shadow-[8px_8px_0px_0px_#facc15]"
          )}
        >
          <Download className="w-5 h-5" />
          Download PNG
        </button>
      </div>

      <div className="flex flex-col items-center justify-center">
        <div 
          id="qr-code"
          className={cn(
            "p-6",
            theme === "midnight" ? "bg-white rounded-3xl" :
            theme === "glass" ? "bg-white/80 rounded-[2rem] border border-white/50 backdrop-blur-md" :
            "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
          )}
        >
          <QRCodeSVG 
            value={value} 
            size={200} 
            level="H"
            includeMargin={true}
          />
        </div>
        <p className={cn("mt-4 text-xs font-bold uppercase tracking-widest", theme === "brutalist" ? "text-black" : "text-zinc-500")}>Instant Generation</p>
      </div>
    </div>
  );
}
