import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Droplets,
  ArrowRight,
  AlertCircle,
  Zap,
  X
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { GrowthLeakInfo, GrowthLeakStage } from "@/src/types/growthlens";

interface GrowthLeakDetectorProps {
  growthLeak: GrowthLeakInfo;
  onNavigateTab: (tab: string) => void;
}

export const GrowthLeakDetector: React.FC<GrowthLeakDetectorProps> = ({
  growthLeak,
  onNavigateTab
}) => {
  const { theme } = useTheme();
  const [showFixModal, setShowFixModal] = useState(false);

  const funnelStages: {
    name: GrowthLeakStage;
    key: keyof GrowthLeakInfo["funnelStatus"];
    label: string;
    description: string;
  }[] = [
    { name: "Content", key: "content", label: "1. Content Creation", description: "Video quality, audio clarity & frequency" },
    { name: "Reach", key: "reach", label: "2. Algorithmic Reach", description: "Initial feed test distribution" },
    { name: "Views", key: "views", label: "3. 3-Second Views", description: "Hook retention & swipe prevention" },
    { name: "Engagement", key: "engagement", label: "4. Viewer Interaction", description: "Comments, shares, saves, replay loops" },
    { name: "Profile Visits", key: "profileVisits", label: "5. Profile Clicks", description: "Viewers clicking your username" },
    { name: "Followers", key: "followers", label: "6. Follow Conversion", description: "Turning visitors into permanent followers" }
  ];

  return (
    <div className="space-y-6">
      {/* Container Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "p-8 md:p-10 rounded-[2.5rem] border shadow-2xl relative overflow-hidden",
          theme === "midnight" ? "bg-zinc-950/90 border-white/10" :
          theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
          "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
        )}
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-black uppercase mb-3">
              <Droplets className="w-3.5 h-3.5" />
              <span>Proprietary Growth Leak Funnel</span>
            </div>
            <h3 className={cn(
              "text-2xl sm:text-3xl font-black tracking-tight",
              theme === "brutalist" ? "text-black uppercase" : "text-white"
            )}>
              Where Is Your Audience Leaking Away?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1">
              Social media algorithms follow a strict conversion funnel. We identify the exact step where you lose viewers.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 font-black uppercase">
              1 Major Bottleneck Detected
            </span>
          </div>
        </div>

        {/* Visual Funnel Pipeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-8">
          {funnelStages.map((stage, idx) => {
            const status = growthLeak.funnelStatus[stage.key];
            const isLeakStage = stage.name === growthLeak.stage;

            return (
              <div
                key={stage.name}
                className={cn(
                  "p-4 rounded-2xl border flex flex-col justify-between transition-all relative",
                  isLeakStage
                    ? "bg-rose-500/15 border-rose-500/50 shadow-lg ring-2 ring-rose-500/40"
                    : status === "Good"
                    ? (theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-300" :
                       theme === "glass" ? "bg-white/50 border-zinc-200" :
                       "bg-yellow-50 border-2 border-black")
                    : (theme === "midnight" ? "bg-amber-500/10 border-amber-500/20 text-amber-300" :
                       theme === "glass" ? "bg-amber-50 border-amber-200" :
                       "bg-amber-100 border-2 border-black")
                )}
              >
                {isLeakStage && (
                  <div className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[9px] font-black uppercase tracking-wider animate-pulse">
                    Leak Point
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                      Step {idx + 1}
                    </span>
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-md border",
                      status === "Good" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                      status === "Average" ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                      "bg-rose-500/20 border-rose-500/30 text-rose-400 font-black"
                    )}>
                      {status}
                    </span>
                  </div>

                  <h4 className={cn(
                    "text-sm font-bold mb-1",
                    theme === "brutalist" ? "text-black" : "text-white"
                  )}>
                    {stage.name}
                  </h4>
                  <p className="text-[11px] text-zinc-400 leading-tight">
                    {stage.description}
                  </p>
                </div>

                {/* Progress dot */}
                <div className="mt-4 pt-2 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] text-zinc-500">Flow</span>
                  <div className="flex gap-1">
                    <div className={cn("w-1.5 h-1.5 rounded-full", isLeakStage ? "bg-rose-500 animate-ping" : status === "Good" ? "bg-emerald-500" : "bg-amber-500")} />
                    <div className={cn("w-1.5 h-1.5 rounded-full", isLeakStage ? "bg-rose-500" : status === "Good" ? "bg-emerald-500" : "bg-amber-500")} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Leak Highlight Card */}
        <div className={cn(
          "p-6 sm:p-8 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-6",
          theme === "midnight" ? "bg-rose-950/30 border-rose-500/30" :
          theme === "glass" ? "bg-rose-50/80 border-rose-200" :
          "bg-yellow-200 border-4 border-black"
        )}>
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-rose-400" />
              <h4 className={cn(
                "text-xl font-black",
                theme === "brutalist" ? "text-black uppercase" : "text-white"
              )}>
                🔴 {growthLeak.headline}
              </h4>
            </div>
            <p className={cn(
              "text-xs sm:text-sm font-medium leading-relaxed",
              theme === "brutalist" ? "text-black" : "text-zinc-300"
            )}>
              {growthLeak.summary}
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowFixModal(true)}
            className={cn(
              "px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center gap-2.5 transition-all cursor-pointer shadow-xl shrink-0",
              theme === "midnight" ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/30" :
              theme === "glass" ? "bg-rose-600 text-white hover:bg-rose-700 shadow-rose-500/30" :
              "bg-black text-yellow-400 border-4 border-black shadow-[6px_6px_0px_0px_#000]"
            )}
          >
            <Zap className="w-4 h-4 text-yellow-300" />
            <span>FIX THIS LEAK</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </motion.div>

      {/* Step-by-Step Fix Leak Modal */}
      <AnimatePresence>
        {showFixModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "w-full max-w-2xl p-8 rounded-[2.5rem] border shadow-2xl relative text-left max-h-[90vh] overflow-y-auto",
                theme === "midnight" ? "bg-zinc-950 border-white/15" :
                theme === "glass" ? "bg-white border-zinc-200" :
                "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
              )}
            >
              <button
                onClick={() => setShowFixModal(false)}
                className="absolute right-6 top-6 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-black uppercase mb-4">
                <Droplets className="w-3.5 h-3.5" />
                <span>Leak Repair Protocol</span>
              </div>

              <h3 className={cn(
                "text-2xl sm:text-3xl font-black mb-3",
                theme === "brutalist" ? "text-black" : "text-white"
              )}>
                {growthLeak.fixActionTitle}
              </h3>

              <div className="space-y-6 my-6">
                <div>
                  <h5 className="text-xs font-black text-zinc-400 uppercase tracking-wider mb-2">
                    Key Reasons for Leakage:
                  </h5>
                  <div className="space-y-2">
                    {growthLeak.possibleReasons.map((reason, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 font-medium">
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-xs font-black text-emerald-400 uppercase tracking-wider mb-2">
                    Actionable Fix Steps (Plug the Leak):
                  </h5>
                  <div className="space-y-2.5">
                    {growthLeak.fixSteps.map((step, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "p-3.5 rounded-xl border flex items-start gap-3 text-xs font-semibold",
                          theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-200" :
                          theme === "glass" ? "bg-zinc-50 border-zinc-200 text-zinc-800" :
                          "bg-yellow-50 border-2 border-black text-black"
                        )}
                      >
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  onClick={() => setShowFixModal(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-all cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowFixModal(false);
                    onNavigateTab("fix");
                  }}
                  className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-rose-600 hover:bg-rose-700 text-white transition-all cursor-pointer shadow-lg"
                >
                  Apply in Today&apos;s Action Plan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
