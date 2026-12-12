import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  HelpCircle,
  X,
  Target
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { ProblemCard } from "@/src/types/growthlens";

interface Top3ProblemsSectionProps {
  problems: ProblemCard[];
  onNavigateTab: (tab: string) => void;
}

export const Top3ProblemsSection: React.FC<Top3ProblemsSectionProps> = ({
  problems,
  onNavigateTab
}) => {
  const { theme } = useTheme();
  const [activeModalProblem, setActiveModalProblem] = useState<ProblemCard | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-black uppercase mb-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Priority Doctor Diagnosis</span>
          </div>
          <h3 className={cn(
            "text-2xl sm:text-3xl font-black tracking-tight",
            theme === "brutalist" ? "text-black uppercase" : "text-white"
          )}>
            🚨 Fix These 3 Things First
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1">
            Focus on high-impact bottlenecks rather than minor tweaks like hashtags or optimal posting minutes.
          </p>
        </div>
      </div>

      {/* 3 Problem Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {problems.map((prob, idx) => (
          <motion.div
            key={prob.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={cn(
              "p-6 sm:p-7 rounded-[2rem] border shadow-xl flex flex-col justify-between transition-all group relative overflow-hidden",
              theme === "midnight" ? "bg-zinc-950/80 border-white/10 hover:border-white/20" :
              theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl hover:shadow-2xl" :
              "bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000] hover:translate-x-1 hover:translate-y-1"
            )}
          >
            <div>
              {/* Impact Badge */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border",
                  prob.impact === "Critical" ? "bg-rose-500/20 border-rose-500/30 text-rose-400" :
                  prob.impact === "High" ? "bg-amber-500/20 border-amber-500/30 text-amber-400" :
                  "bg-indigo-500/20 border-indigo-500/30 text-indigo-400"
                )}>
                  Impact: {prob.impact}
                </span>

                <span className="text-xs font-bold text-zinc-500">
                  Priority #{idx + 1}
                </span>
              </div>

              {/* Title */}
              <h4 className={cn(
                "text-lg font-black tracking-tight mb-2 leading-snug",
                theme === "brutalist" ? "text-black" : "text-white"
              )}>
                {prob.title}
              </h4>

              <p className={cn(
                "text-xs leading-relaxed mb-6 font-medium",
                theme === "brutalist" ? "text-zinc-700" : "text-zinc-400"
              )}>
                {prob.shortDescription}
              </p>

              {/* Quick Fix Tip Preview */}
              <div className={cn(
                "p-3.5 rounded-xl border mb-6 text-xs",
                theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-300" :
                theme === "glass" ? "bg-zinc-50 border-zinc-200 text-zinc-800" :
                "bg-yellow-50 border-2 border-black text-black"
              )}>
                <span className="text-[10px] font-black uppercase text-emerald-400 block mb-1">
                  Core Fix Strategy:
                </span>
                <p className="font-semibold text-xs leading-relaxed">
                  {prob.whatToDoFirst}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-4 border-t border-white/5">
              <button
                onClick={() => setActiveModalProblem(prob)}
                className={cn(
                  "w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                  theme === "midnight" ? "bg-white/10 hover:bg-white/20 text-white" :
                  theme === "glass" ? "bg-zinc-100 hover:bg-zinc-200 text-zinc-800" :
                  "bg-yellow-300 text-black border-2 border-black font-black"
                )}
              >
                <HelpCircle className="w-3.5 h-3.5 text-pink-400" />
                <span>SHOW ME HOW</span>
              </button>

              <button
                onClick={() => onNavigateTab(prob.actionTargetTab || "fix")}
                className={cn(
                  "w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md",
                  theme === "midnight" ? "bg-pink-600 hover:bg-pink-700 text-white" :
                  theme === "glass" ? "bg-pink-600 hover:bg-pink-700 text-white" :
                  "bg-black text-yellow-400 border-2 border-black font-black"
                )}
              >
                <span>{prob.actionButtonLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Step-by-Step Fix Solution Modal */}
      <AnimatePresence>
        {activeModalProblem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "w-full max-w-xl p-8 rounded-[2.5rem] border shadow-2xl relative text-left max-h-[90vh] overflow-y-auto",
                theme === "midnight" ? "bg-zinc-950 border-white/15" :
                theme === "glass" ? "bg-white border-zinc-200" :
                "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
              )}
            >
              <button
                onClick={() => setActiveModalProblem(null)}
                className="absolute right-6 top-6 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-black uppercase mb-3">
                <Target className="w-3.5 h-3.5" />
                <span>Step-by-Step Prescription</span>
              </div>

              <h3 className={cn(
                "text-2xl font-black mb-2",
                theme === "brutalist" ? "text-black" : "text-white"
              )}>
                {activeModalProblem.title}
              </h3>

              <div className="space-y-4 my-6">
                <div className={cn(
                  "p-4 rounded-xl border",
                  theme === "midnight" ? "bg-rose-500/10 border-rose-500/20" :
                  theme === "glass" ? "bg-rose-50 border-rose-200" :
                  "bg-rose-100 border-2 border-black"
                )}>
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-400 block mb-1">
                    The Underlying Root Cause:
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                    {activeModalProblem.whyHappening}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-400 block mb-2">
                    Follow These Practical Steps:
                  </span>
                  <div className="space-y-2">
                    {activeModalProblem.fixSteps.map((step, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "p-3 rounded-xl border flex items-start gap-3 text-xs font-semibold",
                          theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-200" :
                          theme === "glass" ? "bg-zinc-50 border-zinc-200 text-zinc-800" :
                          "bg-yellow-50 border-2 border-black text-black"
                        )}
                      >
                        <span className="w-5 h-5 rounded-full bg-pink-500/20 text-pink-400 flex items-center justify-center font-bold text-[10px] shrink-0">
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
                  onClick={() => setActiveModalProblem(null)}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-all cursor-pointer"
                >
                  Done
                </button>
                <button
                  onClick={() => {
                    const tab = activeModalProblem.actionTargetTab || "fix";
                    setActiveModalProblem(null);
                    onNavigateTab(tab);
                  }}
                  className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-pink-600 hover:bg-pink-700 text-white transition-all cursor-pointer shadow-lg"
                >
                  {activeModalProblem.actionButtonLabel}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
