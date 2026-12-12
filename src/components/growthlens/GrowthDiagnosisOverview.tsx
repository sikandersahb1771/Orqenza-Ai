import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Zap,
  HelpCircle,
  TrendingDown,
  CheckCircle2,
  Lock,
  RotateCcw,
  X,
  Compass
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { GrowthLensScanResult } from "@/src/types/growthlens";

interface GrowthDiagnosisOverviewProps {
  scanResult: GrowthLensScanResult;
  onNavigateTab: (tab: string) => void;
  onRescan: () => void;
  onOpenConnectModal: () => void;
}

export const GrowthDiagnosisOverview: React.FC<GrowthDiagnosisOverviewProps> = ({
  scanResult,
  onNavigateTab,
  onRescan,
  onOpenConnectModal
}) => {
  const { theme } = useTheme();
  const [showWhyModal, setShowWhyModal] = useState(false);

  const score = scanResult.growthHealthScore;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="space-y-8">
      {/* Disclaimer and Quick Re-scan Bar */}
      <div className={cn(
        "flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border text-xs font-semibold",
        theme === "midnight" ? "bg-white/5 border-white/10 text-zinc-300" :
        theme === "glass" ? "bg-white/60 border-white/50 text-zinc-700 backdrop-blur-md" :
        "bg-yellow-100 border-2 border-black text-black font-bold"
      )}>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Quick Analysis based on publicly available and accessible {scanResult.platform} information.</span>
          {scanResult.isDemo && (
            <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-400 font-black uppercase text-[10px]">
              Sample Demo Profile
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onRescan}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Scan Another Handle</span>
          </button>

          <button
            onClick={onOpenConnectModal}
            className="px-3 py-1.5 rounded-xl bg-pink-600/20 border border-pink-500/30 text-pink-400 hover:bg-pink-600/30 font-bold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Connect for Deep Audit</span>
          </button>
        </div>
      </div>

      {/* Main Top Section: Score + 🔴 YOUR BIGGEST GROWTH PROBLEM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Health Gauge Card (4 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "lg:col-span-4 p-8 rounded-[2.5rem] border shadow-2xl flex flex-col items-center justify-between text-center relative overflow-hidden",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
            theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
            "bg-white border-8 border-black shadow-[12px_12px_0px_0px_#000]"
          )}
        >
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-400">Account Health</span>
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border",
              score >= 75 ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" :
              score >= 65 ? "bg-amber-500/10 border-amber-500/30 text-amber-400" :
              "bg-rose-500/10 border-rose-500/30 text-rose-400"
            )}>
              {scanResult.growthStatus}
            </span>
          </div>

          {/* Animated Circular Health Score */}
          <div className="relative w-44 h-44 flex items-center justify-center my-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-zinc-800/40"
                strokeWidth="8"
                fill="transparent"
              />
              {/* Animated value circle */}
              <motion.circle
                cx="50"
                cy="50"
                r="45"
                stroke="url(#gradientScore)"
                strokeWidth="8"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                strokeLinecap="round"
                fill="transparent"
              />
              <defs>
                <linearGradient id="gradientScore" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#EC4899" />
                  <stop offset="50%" stopColor="#A855F7" />
                  <stop offset="100%" stopColor="#6366F1" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute flex flex-col items-center justify-center">
              <span className={cn(
                "text-5xl font-black tracking-tighter leading-none",
                theme === "brutalist" ? "text-black" : "text-white"
              )}>
                {score}
              </span>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest mt-1">/ 100</span>
            </div>
          </div>

          <div className="w-full pt-4 border-t border-white/5 space-y-2">
            <p className="text-xs text-zinc-400 font-medium">
              Calculated based on 0-3s hook velocity, profile follow ratio, and discussion trigger rates.
            </p>
            <button
              onClick={() => setShowWhyModal(true)}
              className={cn(
                "w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer",
                theme === "midnight" ? "bg-white/10 hover:bg-white/20 text-white" :
                theme === "glass" ? "bg-zinc-100 hover:bg-zinc-200 text-zinc-800" :
                "bg-yellow-400 text-black border-2 border-black font-black"
              )}
            >
              <HelpCircle className="w-4 h-4 text-pink-400" />
              <span>Why Am I Not Growing?</span>
            </button>
          </div>
        </motion.div>

        {/* Right: 🔴 YOUR BIGGEST GROWTH PROBLEM (8 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={cn(
            "lg:col-span-8 p-8 md:p-10 rounded-[2.5rem] border shadow-2xl flex flex-col justify-between relative overflow-hidden",
            theme === "midnight" ? "bg-gradient-to-br from-rose-950/40 via-zinc-950 to-zinc-950 border-rose-500/30" :
            theme === "glass" ? "bg-gradient-to-br from-rose-50/80 via-white/80 to-white/80 border-rose-200 backdrop-blur-xl" :
            "bg-white border-8 border-black shadow-[12px_12px_0px_0px_#000]"
          )}
        >
          {/* Header */}
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-black tracking-wider uppercase mb-4">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>🔴 Your Biggest Growth Problem</span>
            </div>

            <h2 className={cn(
              "text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-snug mb-6",
              theme === "brutalist" ? "text-black uppercase" : "text-white"
            )}>
              {scanResult.biggestProblem.title}
            </h2>

            {/* Why & What To Do First Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <div className={cn(
                "p-5 rounded-2xl border",
                theme === "midnight" ? "bg-black/40 border-white/5" :
                theme === "glass" ? "bg-white/60 border-zinc-200" :
                "bg-yellow-50 border-2 border-black"
              )}>
                <span className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5 mb-2">
                  <TrendingDown className="w-4 h-4" />
                  Why is this happening?
                </span>
                <p className={cn(
                  "text-sm font-medium leading-relaxed",
                  theme === "brutalist" ? "text-black" : "text-zinc-300"
                )}>
                  {scanResult.biggestProblem.why}
                </p>
              </div>

              <div className={cn(
                "p-5 rounded-2xl border",
                theme === "midnight" ? "bg-black/40 border-white/5" :
                theme === "glass" ? "bg-white/60 border-zinc-200" :
                "bg-emerald-50 border-2 border-black"
              )}>
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4" />
                  What to do first
                </span>
                <p className={cn(
                  "text-sm font-medium leading-relaxed",
                  theme === "brutalist" ? "text-black" : "text-zinc-300"
                )}>
                  {scanResult.biggestProblem.whatToDoFirst}
                </p>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="text-xs text-zinc-400 font-semibold flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Fixing this single bottleneck can increase follower growth by up to 2.4x</span>
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigateTab("fix")}
                className={cn(
                  "px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xl",
                  theme === "midnight" ? "bg-gradient-to-r from-rose-600 via-pink-600 to-indigo-600 text-white hover:brightness-110 shadow-rose-500/30" :
                  theme === "glass" ? "bg-rose-600 text-white hover:bg-rose-700 shadow-rose-500/30" :
                  "bg-black text-yellow-400 border-4 border-black font-black shadow-[6px_6px_0px_0px_#000]"
                )}
              >
                <span>SHOW ME HOW TO FIX THIS</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* "WHY AM I NOT GROWING?" Modal Diagnosis */}
      <AnimatePresence>
        {showWhyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "w-full max-w-2xl p-8 rounded-[2.5rem] border shadow-2xl relative text-left",
                theme === "midnight" ? "bg-zinc-950 border-white/15" :
                theme === "glass" ? "bg-white border-zinc-200" :
                "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
              )}
            >
              <button
                onClick={() => setShowWhyModal(false)}
                className="absolute right-6 top-6 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-black uppercase mb-4">
                <Compass className="w-3.5 h-3.5" />
                <span>AI Growth Doctor Diagnosis</span>
              </div>

              <h3 className={cn(
                "text-2xl sm:text-3xl font-black mb-2",
                theme === "brutalist" ? "text-black" : "text-white"
              )}>
                Here&apos;s Exactly What&apos;s Happening
              </h3>
              <p className="text-sm text-zinc-400 mb-6 font-medium">
                We diagnosed your public pattern and identified why your reach isn&apos;t turning into compound growth:
              </p>

              <div className="space-y-4 mb-6">
                <div className={cn(
                  "p-5 rounded-2xl border",
                  theme === "midnight" ? "bg-rose-500/10 border-rose-500/20" :
                  theme === "glass" ? "bg-rose-50 border-rose-200" :
                  "bg-yellow-100 border-2 border-black"
                )}>
                  <span className="text-xs font-black text-rose-400 uppercase tracking-wider block mb-1">
                    Primary Culprit:
                  </span>
                  <h4 className={cn(
                    "text-lg font-bold",
                    theme === "brutalist" ? "text-black" : "text-white"
                  )}>
                    {scanResult.biggestProblem.title}
                  </h4>
                  <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                    {scanResult.biggestProblem.why}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className={cn(
                    "p-4 rounded-xl border",
                    theme === "midnight" ? "bg-emerald-500/10 border-emerald-500/20" :
                    theme === "glass" ? "bg-emerald-50 border-emerald-200" :
                    "bg-emerald-100 border-2 border-black"
                  )}>
                    <span className="text-xs font-black text-emerald-400 uppercase tracking-wider block mb-1">
                      ✅ Fix This First:
                    </span>
                    <p className="text-xs text-zinc-300 font-semibold leading-relaxed">
                      {scanResult.biggestProblem.whatToDoFirst}
                    </p>
                  </div>

                  <div className={cn(
                    "p-4 rounded-xl border",
                    theme === "midnight" ? "bg-amber-500/10 border-amber-500/20" :
                    theme === "glass" ? "bg-amber-50 border-amber-200" :
                    "bg-amber-100 border-2 border-black"
                  )}>
                    <span className="text-xs font-black text-amber-400 uppercase tracking-wider block mb-1">
                      ⚠️ Don&apos;t Focus On This Yet:
                    </span>
                    <p className="text-xs text-zinc-300 font-semibold leading-relaxed">
                      {scanResult.biggestProblem.dontFocusOnYet}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowWhyModal(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-all cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowWhyModal(false);
                    onNavigateTab("fix");
                  }}
                  className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-pink-600 hover:bg-pink-700 text-white transition-all cursor-pointer shadow-lg"
                >
                  Open Action Plan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
