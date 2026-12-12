import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Clock,
  Award,
  Flame,
  Check
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { TodayActionTask } from "@/src/types/growthlens";
import { useSound } from "../SoundContext";

interface FixMyAccountTodayPlanProps {
  tasks: TodayActionTask[];
  onNavigateTab: (tab: string) => void;
}

export const FixMyAccountTodayPlan: React.FC<FixMyAccountTodayPlanProps> = ({
  tasks: initialTasks,
  onNavigateTab
}) => {
  const { theme } = useTheme();
  const { play } = useSound();
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const toggleTask = (id: string) => {
    play("click");
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allCompleted = completedIds.length === initialTasks.length && initialTasks.length > 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className={cn(
        "p-8 md:p-10 rounded-[2.5rem] border shadow-2xl relative overflow-hidden",
        theme === "midnight" ? "bg-gradient-to-br from-indigo-950/50 via-zinc-950 to-zinc-950 border-indigo-500/30" :
        theme === "glass" ? "bg-gradient-to-br from-pink-50/70 via-white/80 to-white/80 border-pink-200 backdrop-blur-xl" :
        "bg-yellow-300 border-8 border-black shadow-[16px_16px_0px_0px_#000]"
      )}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-400 text-xs font-black uppercase mb-3">
              <Flame className="w-3.5 h-3.5" />
              <span>Today&apos;s High-Velocity Sprint</span>
            </div>
            <h3 className={cn(
              "text-3xl sm:text-4xl font-black tracking-tight",
              theme === "brutalist" ? "text-black uppercase" : "text-white"
            )}>
              🚨 Your Action Plan For Today
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1 max-w-xl">
              Do not overwhelm yourself with 30 tasks. Complete these 3 focused actions today to immediately fix your primary growth bottleneck.
            </p>
          </div>

          {/* Progress counter */}
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-4 rounded-2xl border text-center min-w-[120px]",
              theme === "midnight" ? "bg-black/50 border-white/10" :
              theme === "glass" ? "bg-white border-zinc-200" :
              "bg-white border-4 border-black font-black"
            )}>
              <span className="text-2xl font-black text-pink-400">
                {completedIds.length} / {initialTasks.length}
              </span>
              <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">
                Completed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Completion Celebration banner */}
      {allCompleted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-6 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-between gap-4 text-emerald-400"
        >
          <div className="flex items-center gap-3">
            <Award className="w-8 h-8 shrink-0" />
            <div>
              <h4 className="text-base font-black">All Daily Tasks Completed! 🔥</h4>
              <p className="text-xs text-emerald-300">Your account is now optimized for higher retention and follow conversions.</p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab("ideas")}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-black text-xs uppercase tracking-wider hover:bg-emerald-400 transition-all cursor-pointer shrink-0"
          >
            Get Next Content Ideas →
          </button>
        </motion.div>
      )}

      {/* 3 Action Tasks */}
      <div className="space-y-4">
        {initialTasks.map((task, idx) => {
          const isDone = completedIds.includes(task.id);
          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={cn(
                "p-6 sm:p-7 rounded-[2rem] border shadow-lg transition-all",
                isDone
                  ? "bg-emerald-950/20 border-emerald-500/30 opacity-80"
                  : (theme === "midnight" ? "bg-zinc-950/80 border-white/10 hover:border-white/20" :
                     theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
                     "bg-white border-4 border-black shadow-[6px_6px_0px_0px_#000]")
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  {/* Interactive Checkbox Button */}
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={cn(
                      "w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 mt-1 border",
                      isDone
                        ? "bg-emerald-500 border-emerald-500 text-black font-black"
                        : (theme === "midnight" ? "bg-white/5 border-white/15 text-transparent hover:border-pink-500" :
                           theme === "glass" ? "bg-zinc-100 border-zinc-300 text-transparent hover:border-pink-500" :
                           "bg-white border-2 border-black text-transparent hover:bg-yellow-100")
                    )}
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                  </button>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-pink-400 uppercase tracking-widest">
                        Task #{idx + 1}
                      </span>
                      <span className="text-zinc-600">•</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Impact: {task.impact}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white/5 text-zinc-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {task.timeRequired}
                      </span>
                    </div>

                    <h4 className={cn(
                      "text-xl font-black tracking-tight",
                      isDone ? "line-through text-zinc-500" : (theme === "brutalist" ? "text-black" : "text-white")
                    )}>
                      {task.title}
                    </h4>

                    {/* Step Guide */}
                    <div className="space-y-1.5 pt-2">
                      {task.stepGuide.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-start gap-2 text-xs text-zinc-300 font-medium">
                          <span className="text-pink-400 font-bold">›</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="self-end sm:self-center shrink-0">
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
                      isDone
                        ? "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                        : "bg-pink-600 text-white hover:bg-pink-700 shadow-md font-black uppercase tracking-wider"
                    )}
                  >
                    {isDone ? "Mark Incomplete" : "Mark Done ✓"}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
