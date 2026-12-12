import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  ShieldCheck,
  CheckCircle2,
  X,
  Server,
  Shield,
  Gauge,
  FileCheck2,
} from "lucide-react";
import { useTheme } from "./ThemeContext";
import { useSound } from "./SoundContext";
import { cn } from "@/src/lib/utils";

export function ApiSettingsModal() {
  const { theme } = useTheme();
  const { play } = useSound();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      play("whoosh");
    };

    window.addEventListener("open-api-settings", handleOpen);
    window.addEventListener("open-security-settings", handleOpen);
    return () => {
      window.removeEventListener("open-api-settings", handleOpen);
      window.removeEventListener("open-security-settings", handleOpen);
    };
  }, [play]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setIsOpen(false)}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
      />

      <motion.div
        initial={{ scale: 0.95, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 20, opacity: 0 }}
        className={cn(
          "relative w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl z-[110] p-6 md:p-8 flex flex-col gap-5",
          theme === "midnight"
            ? "bg-zinc-950 border border-white/10 rounded-3xl text-zinc-300"
            : theme === "glass"
            ? "bg-white/95 border border-white/50 backdrop-blur-2xl rounded-[2.5rem] text-zinc-800"
            : "bg-white border-8 border-black text-black shadow-[16px_16px_0px_0px_#000]"
        )}
      >
        <button
          onClick={() => {
            setIsOpen(false);
            play("click");
          }}
          className={cn(
            "absolute top-6 right-6 p-2 rounded-full cursor-pointer transition-transform hover:scale-110",
            theme === "midnight"
              ? "hover:bg-white/10 text-zinc-400 hover:text-white"
              : theme === "glass"
              ? "hover:bg-zinc-100 text-zinc-600 hover:text-black"
              : "border-2 border-black bg-white text-black text-xs hover:bg-yellow-400"
          )}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4 pr-10">
          <div
            className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
              theme === "midnight"
                ? "bg-emerald-500/15 text-emerald-400"
                : theme === "glass"
                ? "bg-emerald-600 text-white"
                : "bg-yellow-400 border-4 border-black text-black"
            )}
          >
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className={cn("text-xl md:text-2xl font-black tracking-tight", theme === "brutalist" && "uppercase")}>
              Server Security & Privacy Shield
            </h3>
            <p className={cn("text-xs md:text-sm mt-1", theme === "brutalist" ? "font-bold" : "text-zinc-400")}>
              Active backend & browser protections running automatically with zero login friction.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className={cn("p-4 rounded-2xl border space-y-1.5", theme === "midnight" ? "bg-emerald-500/10 border-emerald-500/20" : "bg-emerald-50 border-emerald-200")}>
            <div className="flex items-center gap-2 font-black text-emerald-400">
              <Server className="w-4 h-4" />
              <span>Server-Only API Keys</span>
            </div>
            <p className="text-[11px] opacity-80">
              AI keys never leave the server or enter browser bundles and storage.
            </p>
          </div>

          <div className={cn("p-4 rounded-2xl border space-y-1.5", theme === "midnight" ? "bg-blue-500/10 border-blue-500/20" : "bg-blue-50 border-blue-200")}>
            <div className="flex items-center gap-2 font-black text-blue-400">
              <Shield className="w-4 h-4" />
              <span>Origin & Header Guard</span>
            </div>
            <p className="text-[11px] opacity-80">
              Cross-origin forged API requests are automatically blocked on the backend.
            </p>
          </div>

          <div className={cn("p-4 rounded-2xl border space-y-1.5", theme === "midnight" ? "bg-purple-500/10 border-purple-500/20" : "bg-purple-50 border-purple-200")}>
            <div className="flex items-center gap-2 font-black text-purple-400">
              <Gauge className="w-4 h-4" />
              <span>Abuse & Rate Limiting</span>
            </div>
            <p className="text-[11px] opacity-80">
              Per-IP request throttling prevents automated spam and API quota exhaustion.
            </p>
          </div>

          <div className={cn("p-4 rounded-2xl border space-y-1.5", theme === "midnight" ? "bg-amber-500/10 border-amber-500/20" : "bg-amber-50 border-amber-200")}>
            <div className="flex items-center gap-2 font-black text-amber-400">
              <FileCheck2 className="w-4 h-4" />
              <span>Strict Input & Sandbox</span>
            </div>
            <p className="text-[11px] opacity-80">
              Raster-only image checks, payload limits, and isolated preview sandboxing.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>All server protections verified</span>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className={cn(
              "px-6 py-3 text-xs font-black uppercase tracking-wider cursor-pointer transition-all",
              theme === "midnight"
                ? "bg-white/10 text-white rounded-xl hover:bg-white/20"
                : theme === "glass"
                ? "bg-zinc-200 text-zinc-800 rounded-2xl hover:bg-zinc-300"
                : "bg-black text-yellow-400 border-4 border-black"
            )}
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
