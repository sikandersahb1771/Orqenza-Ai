import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Sparkles,
  CheckCircle2,
  Instagram,
  Youtube,
  Video,
  Facebook,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  AlertCircle
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { SocialPlatform } from "@/src/types/growthlens";
import { DEMO_ACCOUNTS } from "@/src/lib/growthlens-engine";

interface GrowthLensHeroScannerProps {
  onScan: (username: string, platform: SocialPlatform, isDemo?: boolean) => void;
  isScanning: boolean;
  scanStep: number;
}

export const GrowthLensHeroScanner: React.FC<GrowthLensHeroScannerProps> = ({
  onScan,
  isScanning,
  scanStep
}) => {
  const { theme } = useTheme();
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>("Instagram");
  const [usernameInput, setUsernameInput] = useState("");
  const [inputError, setInputError] = useState("");

  const platforms: { name: SocialPlatform; icon: any; color: string; placeholder: string }[] = [
    { name: "Instagram", icon: Instagram, color: "text-pink-500", placeholder: "@your_instagram" },
    { name: "YouTube", icon: Youtube, color: "text-red-500", placeholder: "@your_channel" },
    { name: "TikTok", icon: Video, color: "text-cyan-400", placeholder: "@your_tiktok" },
    { name: "Facebook", icon: Facebook, color: "text-blue-500", placeholder: "@your_page" },
  ];

  const scanStepsText = [
    "Connecting to public account indexer...",
    "Profile detected & metadata verified",
    "Content structure & video pacing analyzed",
    "Recent 15-post performance patterns scanned",
    "Audience retention & drop-off signals measured",
    "Identifying primary growth leak & bottlenecks...",
    "Your Growth Analysis Is Ready!"
  ];

  const handleStartScan = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!usernameInput.trim()) {
      setInputError("Please enter your account username or handle");
      return;
    }
    setInputError("");
    onScan(usernameInput.trim(), selectedPlatform, false);
  };

  const handleDemoClick = (demo: typeof DEMO_ACCOUNTS[0]) => {
    setSelectedPlatform(demo.platform);
    setUsernameInput(demo.username);
    setInputError("");
    onScan(demo.username, demo.platform, true);
  };

  return (
    <div className="relative max-w-5xl mx-auto px-4 py-12 md:py-16 text-center">
      {/* Brand Badge */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs font-black tracking-widest uppercase mb-6 shadow-sm"
      >
        <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
        <span>GrowthLens AI • Doctor for Social Media Growth</span>
      </motion.div>

      {/* Main Tagline Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={cn(
          "text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.1] mb-6",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}
      >
        Enter Your Username. <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400">
          Discover What&apos;s Stopping Your Growth.
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={cn(
          "max-w-2xl mx-auto text-base sm:text-xl font-medium leading-relaxed mb-10",
          theme === "brutalist" ? "text-black font-bold" : "text-zinc-400"
        )}
      >
        No complicated spreadsheets or manual number crunching. Simply enter your handle to diagnose viewer drop-offs, fix profile leaks, and get your 7-day action plan.
      </motion.p>

      {/* Interactive Scan Box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className={cn(
          "p-6 sm:p-8 rounded-[2.5rem] border shadow-2xl relative overflow-hidden text-left max-w-3xl mx-auto",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10 backdrop-blur-2xl" :
          theme === "glass" ? "bg-white/70 border-white/60 backdrop-blur-2xl" :
          "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
        )}
      >
        {/* Step 1: Platform Selection */}
        <div className="mb-6">
          <label className={cn(
            "block text-xs font-black uppercase tracking-wider mb-3",
            theme === "brutalist" ? "text-black" : "text-zinc-300"
          )}>
            1. Select Your Platform
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {platforms.map((p) => {
              const Icon = p.icon;
              const isSelected = selectedPlatform === p.name;
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setSelectedPlatform(p.name)}
                  className={cn(
                    "flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-sm font-bold transition-all cursor-pointer border",
                    isSelected
                      ? (theme === "midnight" ? "bg-white/15 border-pink-500/50 text-white shadow-lg ring-2 ring-pink-500/30" :
                         theme === "glass" ? "bg-pink-600 text-white border-pink-600 shadow-md" :
                         "bg-yellow-400 text-black border-4 border-black font-black")
                      : (theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-400 hover:bg-white/10 hover:text-white" :
                         theme === "glass" ? "bg-white/50 border-white/40 text-zinc-700 hover:bg-white" :
                         "bg-white text-black border-2 border-black hover:bg-yellow-100")
                  )}
                >
                  <Icon className={cn("w-4 h-4", isSelected && theme === "glass" ? "text-white" : p.color)} />
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Username Input & Scan Button */}
        <form onSubmit={handleStartScan} className="space-y-4">
          <div>
            <label className={cn(
              "block text-xs font-black uppercase tracking-wider mb-2",
              theme === "brutalist" ? "text-black" : "text-zinc-300"
            )}>
              2. Enter Username or Channel Name
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 pointer-events-none" />
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => {
                    setUsernameInput(e.target.value);
                    if (inputError) setInputError("");
                  }}
                  placeholder={platforms.find((p) => p.name === selectedPlatform)?.placeholder || "@username"}
                  className={cn(
                    "w-full pl-12 pr-4 py-4 rounded-2xl text-base font-semibold transition-all outline-none border",
                    theme === "midnight" ? "bg-black/50 border-white/10 text-white placeholder:text-zinc-600 focus:border-pink-500" :
                    theme === "glass" ? "bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:border-pink-500 shadow-inner" :
                    "bg-white border-4 border-black text-black placeholder:text-zinc-500 font-bold"
                  )}
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isScanning}
                className={cn(
                  "py-4 px-8 rounded-2xl font-black text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xl shrink-0",
                  theme === "midnight" ? "bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white hover:brightness-110 shadow-pink-500/25" :
                  theme === "glass" ? "bg-pink-600 text-white hover:bg-pink-700 shadow-pink-500/30" :
                  "bg-black text-yellow-400 border-4 border-black shadow-[6px_6px_0px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5"
                )}
              >
                {isScanning ? (
                  <>
                    <Activity className="w-5 h-5 animate-spin" />
                    <span>Scanning...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 text-yellow-300" />
                    <span>ANALYZE MY ACCOUNT</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </div>
            {inputError && (
              <p className="mt-2 text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                {inputError}
              </p>
            )}
          </div>
        </form>

        {/* Demo Accounts Bar */}
        <div className="mt-6 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <span className={cn(
            "font-bold uppercase tracking-wider text-[11px]",
            theme === "brutalist" ? "text-black" : "text-zinc-400"
          )}>
            ⚡ Try sample account:
          </span>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((demo) => (
              <button
                key={demo.username}
                type="button"
                onClick={() => handleDemoClick(demo)}
                className={cn(
                  "px-3 py-1.5 rounded-lg font-bold transition-all border cursor-pointer flex items-center gap-1.5 text-xs",
                  theme === "midnight" ? "bg-white/5 border-white/10 text-zinc-300 hover:bg-pink-500/20 hover:text-pink-300 hover:border-pink-500/30" :
                  theme === "glass" ? "bg-white/80 border-zinc-200 text-zinc-800 hover:bg-pink-50 hover:text-pink-600 hover:border-pink-300" :
                  "bg-yellow-200 border-2 border-black text-black hover:bg-yellow-300 font-black"
                )}
              >
                <span>{demo.username}</span>
                <span className="text-[10px] opacity-70">({demo.category.split(" ")[0]})</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Scanning Animation Modal */}
      <AnimatePresence>
        {isScanning && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={cn(
                "w-full max-w-lg p-8 rounded-[2.5rem] border shadow-2xl text-left",
                theme === "midnight" ? "bg-zinc-950 border-white/15" :
                theme === "glass" ? "bg-white border-zinc-200" :
                "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
              )}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 animate-pulse">
                  <Activity className="w-6 h-6 animate-spin" />
                </div>
                <div>
                  <h3 className={cn(
                    "text-xl font-black",
                    theme === "brutalist" ? "text-black" : "text-white"
                  )}>
                    AI Growth Diagnosis in Progress
                  </h3>
                  <p className="text-xs text-zinc-400 font-semibold">
                    Scanning {selectedPlatform} account: <b className="text-pink-400">{usernameInput || "@creator"}</b>
                  </p>
                </div>
              </div>

              {/* Step by step checklist */}
              <div className="space-y-3 mb-6">
                {scanStepsText.map((step, idx) => {
                  const isDone = scanStep > idx;
                  const isCurrent = scanStep === idx;
                  return (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={cn(
                        "flex items-center gap-3 p-2.5 rounded-xl text-xs font-semibold transition-all",
                        isDone ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                        isCurrent ? "bg-pink-500/10 text-pink-400 border border-pink-500/30 font-bold" :
                        "text-zinc-600 opacity-50"
                      )}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : isCurrent ? (
                        <Activity className="w-4 h-4 text-pink-400 animate-spin shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-zinc-700 shrink-0" />
                      )}
                      <span>{step}</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (scanStep / (scanStepsText.length - 1)) * 100)}%` }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Safety & Non-Intrusive Banner */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500">
        <span className="flex items-center gap-1.5 font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          No Password or Login Required for Quick Scan
        </span>
        <span className="flex items-center gap-1.5 font-semibold">
          <Zap className="w-4 h-4 text-yellow-400" />
          Real Public Account Pattern Analysis
        </span>
      </div>
    </div>
  );
};
