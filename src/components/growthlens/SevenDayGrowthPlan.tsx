import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Calendar,
  Sparkles,
  TrendingUp,
  Clock,
  Target,
  Copy,
  Check
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { DayActionPlan } from "@/src/types/growthlens";
import { useToast } from "../ToastContext";

interface SevenDayGrowthPlanProps {
  plan: DayActionPlan[];
  onOpenConnectModal: () => void;
}

export const SevenDayGrowthPlan: React.FC<SevenDayGrowthPlanProps> = ({
  plan,
  onOpenConnectModal
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [copiedDay, setCopiedDay] = useState<number | null>(null);

  const toggleDay = (day: number) => {
    setCompletedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const copyDayPlan = (item: DayActionPlan) => {
    const text = `📅 Day ${item.day}: ${item.title}\n🎯 Goal: ${item.mainGoal}\n💡 Topic: ${item.topic}\n🎙️ Hook: "${item.hookIdea}"`;
    navigator.clipboard.writeText(text);
    setCopiedDay(item.day);
    showToast(`Day ${item.day} plan copied!`, "success");
    setTimeout(() => setCopiedDay(null), 2000);
  };

  return (
    <div className="space-y-10">
      {/* Header Banner */}
      <div className={cn(
        "p-8 md:p-10 rounded-[2.5rem] border shadow-2xl relative overflow-hidden",
        theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
        theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
        "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
      )}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-black uppercase mb-3">
              <Calendar className="w-3.5 h-3.5" />
              <span>Sprint Roadmap</span>
            </div>
            <h3 className={cn(
              "text-3xl sm:text-4xl font-black tracking-tight",
              theme === "brutalist" ? "text-black uppercase" : "text-white"
            )}>
              📅 Your 7-Day Action Plan
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1 max-w-xl">
              A structured step-by-step roadmap to repair viewer retention, generate saves, and boost profile follow conversion.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenConnectModal}
              className={cn(
                "px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg",
                theme === "midnight" ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white" :
                theme === "glass" ? "bg-pink-600 text-white hover:bg-pink-700" :
                "bg-black text-yellow-400 border-2 border-black"
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate My Next 30-Day Strategy</span>
            </button>
          </div>
        </div>
      </div>

      {/* 7-Day Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {plan.map((item) => {
          const isDone = completedDays.includes(item.day);
          return (
            <motion.div
              key={item.day}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: item.day * 0.05 }}
              className={cn(
                "p-6 rounded-[2rem] border shadow-lg flex flex-col justify-between transition-all relative overflow-hidden",
                isDone
                  ? "bg-emerald-950/20 border-emerald-500/40 opacity-80"
                  : (theme === "midnight" ? "bg-zinc-950/80 border-white/10 hover:border-pink-500/30" :
                     theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
                     "bg-white border-4 border-black shadow-[6px_6px_0px_0px_#000]")
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black uppercase tracking-wider text-pink-400">
                    Day {item.day} • {item.type}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.timeToCreate}
                  </span>
                </div>

                <h4 className={cn(
                  "text-lg font-black tracking-tight mb-2",
                  isDone ? "line-through text-zinc-500" : (theme === "brutalist" ? "text-black" : "text-white")
                )}>
                  {item.title}
                </h4>

                <div className="space-y-2 text-xs mb-4">
                  <div className="text-zinc-300">
                    <b className="text-zinc-500 font-bold uppercase text-[10px] block">Topic:</b>
                    <span className="font-semibold">{item.topic}</span>
                  </div>

                  <div className={cn(
                    "p-3 rounded-xl border text-xs font-semibold",
                    theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-200" :
                    theme === "glass" ? "bg-zinc-50 border-zinc-200 text-zinc-800" :
                    "bg-yellow-50 border-2 border-black"
                  )}>
                    <span className="text-[9px] font-black uppercase text-pink-400 block mb-1">Hook Script:</span>
                    <p className="italic leading-relaxed">&quot;{item.hookIdea}&quot;</p>
                  </div>

                  <div className="text-emerald-400 font-bold text-[11px] flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    <span>Goal: {item.mainGoal}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
                <button
                  onClick={() => toggleDay(item.day)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5",
                    isDone ? "bg-emerald-500 text-black font-black" : "bg-white/10 hover:bg-white/20 text-white"
                  )}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isDone ? "Completed" : "Mark Done"}</span>
                </button>

                <button
                  onClick={() => copyDayPlan(item)}
                  className="text-zinc-400 hover:text-white transition-colors cursor-pointer p-1"
                >
                  {copiedDay === item.day ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Progress Tracker Section ("DID THIS FIX WORK?") */}
      <div className={cn(
        "p-8 md:p-10 rounded-[2.5rem] border shadow-2xl space-y-6",
        theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
        theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
        "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
      )}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-black uppercase mb-2">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Feedback Loop Engine</span>
            </div>
            <h3 className={cn(
              "text-2xl sm:text-3xl font-black tracking-tight",
              theme === "brutalist" ? "text-black uppercase" : "text-white"
            )}>
              📈 Did This Fix Work? (Progress Tracker)
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1">
              Track the exact impact of recommendations across recent uploads.
            </p>
          </div>
        </div>

        {/* Progress Benchmark Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={cn(
            "p-6 rounded-2xl border",
            theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-300" :
            theme === "glass" ? "bg-zinc-50 border-zinc-200" :
            "bg-yellow-50 border-2 border-black"
          )}>
            <span className="text-xs font-black uppercase text-zinc-500 block mb-1">Target Problem:</span>
            <h5 className="text-base font-bold text-white mb-2">Low Audience Attention</h5>
            <span className="text-xs font-bold text-pink-400">Action Taken: Improved 0-3s Video Hook</span>
          </div>

          <div className={cn(
            "p-6 rounded-2xl border flex items-center justify-around text-center",
            theme === "midnight" ? "bg-white/5 border-white/5" :
            theme === "glass" ? "bg-zinc-50 border-zinc-200" :
            "bg-yellow-50 border-2 border-black"
          )}>
            <div>
              <span className="text-[10px] font-black uppercase text-zinc-500 block mb-1">Before:</span>
              <span className="text-3xl font-black text-zinc-400">45</span>
            </div>
            <div className="text-zinc-600 font-black text-xl">→</div>
            <div>
              <span className="text-[10px] font-black uppercase text-emerald-400 block mb-1">After:</span>
              <span className="text-3xl font-black text-emerald-400">61</span>
            </div>
          </div>

          <div className={cn(
            "p-6 rounded-2xl border flex flex-col justify-between bg-emerald-950/20 border-emerald-500/30 text-emerald-400",
            theme === "brutalist" ? "bg-emerald-100 border-2 border-black text-black" : ""
          )}>
            <span className="text-xs font-black uppercase tracking-wider block">Net Score Gain:</span>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-4xl font-black">+16 Points</span>
              <span className="text-xs font-bold opacity-80">(+35% retention velocity)</span>
            </div>
            <p className="text-[11px] font-medium opacity-90">
              The AI learns which recommendations yield highest velocity for your specific account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
