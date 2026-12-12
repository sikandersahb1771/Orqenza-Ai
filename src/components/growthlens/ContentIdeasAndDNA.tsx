import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Lightbulb,
  Dna,
  Copy,
  Check,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { ContentIdeaItem, ContentDNA, ContentComparison } from "@/src/types/growthlens";
import { useToast } from "../ToastContext";

interface ContentIdeasAndDNAProps {
  contentIdeas: ContentIdeaItem[];
  contentDNA: ContentDNA;
  contentComparison: ContentComparison;
  onNavigateTab: (tab: string) => void;
}

export const ContentIdeasAndDNA: React.FC<ContentIdeasAndDNAProps> = ({
  contentIdeas,
  contentDNA,
  contentComparison,
  onNavigateTab
}) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<"ideas" | "dna" | "comparison">("ideas");

  const copyHook = (hook: string, id: string) => {
    navigator.clipboard.writeText(hook);
    setCopiedId(id);
    showToast("Hook script copied to clipboard!", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10 w-fit">
        <button
          onClick={() => setActiveSubTab("ideas")}
          className={cn(
            "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2",
            activeSubTab === "ideas"
              ? "bg-pink-600 text-white shadow-lg shadow-pink-500/20"
              : "text-zinc-400 hover:text-white"
          )}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>What Should I Post Next? (10 Ideas)</span>
        </button>

        <button
          onClick={() => setActiveSubTab("dna")}
          className={cn(
            "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2",
            activeSubTab === "dna"
              ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20"
              : "text-zinc-400 hover:text-white"
          )}
        >
          <Dna className="w-3.5 h-3.5" />
          <span>Your Content DNA</span>
        </button>

        <button
          onClick={() => setActiveSubTab("comparison")}
          className={cn(
            "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2",
            activeSubTab === "comparison"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
              : "text-zinc-400 hover:text-white"
          )}
        >
          <TrendingDown className="w-3.5 h-3.5" />
          <span>Why Did This Post Perform Worse?</span>
        </button>
      </div>

      {/* 1. What Should I Post Next (Ideas Tab) */}
      {activeSubTab === "ideas" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className={cn(
                "text-2xl sm:text-3xl font-black tracking-tight",
                theme === "brutalist" ? "text-black uppercase" : "text-white"
              )}>
                💡 What Should I Post Next?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1">
                Personalized concepts matched to your audience retention patterns and niche authority.
              </p>
            </div>
            <button
              onClick={() => onNavigateTab("before-post")}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
            >
              <span>Test Before Posting</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {contentIdeas.map((idea, idx) => (
              <motion.div
                key={idea.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={cn(
                  "p-6 rounded-[2rem] border shadow-lg flex flex-col justify-between transition-all",
                  theme === "midnight" ? "bg-zinc-950/80 border-white/10 hover:border-pink-500/30" :
                  theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
                  "bg-white border-4 border-black shadow-[6px_6px_0px_0px_#000]"
                )}
              >
                <div>
                  {/* Category & Format Tag */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/20">
                      Idea #{idx + 1} • {idea.bestFormat.split(" ")[0]}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400 flex items-center gap-1">
                      <Target className="w-3 h-3 text-emerald-400" />
                      Goal: {idea.targetMetric}
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className={cn(
                    "text-lg font-black tracking-tight mb-2 leading-snug",
                    theme === "brutalist" ? "text-black" : "text-white"
                  )}>
                    {idea.topic}
                  </h4>

                  <p className="text-xs text-zinc-400 font-medium mb-4 leading-relaxed">
                    <b>Why it works:</b> {idea.whyItWorks}
                  </p>

                  {/* Suggested Hook Box */}
                  <div className={cn(
                    "p-3.5 rounded-xl border mb-4 text-xs font-semibold relative group",
                    theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-200" :
                    theme === "glass" ? "bg-zinc-50 border-zinc-200 text-zinc-800" :
                    "bg-yellow-100 border-2 border-black text-black"
                  )}>
                    <span className="text-[9px] font-black uppercase text-pink-400 block mb-1">
                      Suggested Spoken Hook:
                    </span>
                    <p className="italic leading-relaxed">
                      &quot;{idea.suggestedHook}&quot;
                    </p>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
                  <span className="text-[11px] text-zinc-500 font-bold">{idea.goal}</span>
                  <button
                    onClick={() => copyHook(idea.suggestedHook, idea.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer text-xs",
                      copiedId === idea.id
                        ? "bg-emerald-500 text-black font-black"
                        : "bg-white/10 hover:bg-white/20 text-white"
                    )}
                  >
                    {copiedId === idea.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Hook</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Your Content DNA Tab */}
      {activeSubTab === "dna" && (
        <div className="space-y-6">
          <div>
            <h3 className={cn(
              "text-2xl sm:text-3xl font-black tracking-tight",
              theme === "brutalist" ? "text-black uppercase" : "text-white"
            )}>
              🧬 What Works Best For Your Account? (Content DNA)
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1">
              Your algorithmic profile signature based on audience velocity and watch patterns.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Best Topics Card */}
            <div className={cn(
              "p-6 rounded-[2rem] border shadow-xl",
              theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
              theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
              "bg-white border-4 border-black"
            )}>
              <span className="text-xs font-black uppercase tracking-wider text-pink-400 block mb-3">
                ⭐ Your Best Content Topics
              </span>
              <ul className="space-y-2.5">
                {contentDNA.bestTopics.map((topic, i) => (
                  <li key={i} className="text-xs font-bold flex items-center gap-2 text-zinc-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Best Format & Style */}
            <div className={cn(
              "p-6 rounded-[2rem] border shadow-xl",
              theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
              theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
              "bg-white border-4 border-black"
            )}>
              <span className="text-xs font-black uppercase tracking-wider text-purple-400 block mb-3">
                🎬 Best Format & Style
              </span>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-zinc-500 font-bold block text-[10px] uppercase">Format:</span>
                  <span className="font-bold text-zinc-200">{contentDNA.bestFormat}</span>
                </div>
                <div>
                  <span className="text-zinc-500 font-bold block text-[10px] uppercase">Video Style:</span>
                  <span className="font-bold text-zinc-200">{contentDNA.recommendedVideoStyle}</span>
                </div>
                <div>
                  <span className="text-zinc-500 font-bold block text-[10px] uppercase">Sweet Spot Duration:</span>
                  <span className="font-bold text-emerald-400">{contentDNA.sweetSpotDuration}</span>
                </div>
              </div>
            </div>

            {/* Things That Hurt Performance */}
            <div className={cn(
              "p-6 rounded-[2rem] border shadow-xl",
              theme === "midnight" ? "bg-zinc-950/80 border-rose-500/20" :
              theme === "glass" ? "bg-rose-50 border-rose-200" :
              "bg-rose-50 border-4 border-black"
            )}>
              <span className="text-xs font-black uppercase tracking-wider text-rose-400 block mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Things That Hurt Performance
              </span>
              <ul className="space-y-2.5">
                {contentDNA.hurtsPerformance.map((item, i) => (
                  <li key={i} className="text-xs font-semibold flex items-start gap-2 text-zinc-300">
                    <span className="text-rose-400 font-black">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 3. Failed vs Successful Comparison Tab */}
      {activeSubTab === "comparison" && (
        <div className="space-y-6">
          <div>
            <h3 className={cn(
              "text-2xl sm:text-3xl font-black tracking-tight",
              theme === "brutalist" ? "text-black uppercase" : "text-white"
            )}>
              ⚖️ Why Did This Post Perform Worse?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1">
              Side-by-side analysis contrasting high-performing hooks against low-velocity uploads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Successful Post Card */}
            <div className={cn(
              "p-7 rounded-[2rem] border shadow-xl",
              theme === "midnight" ? "bg-emerald-950/20 border-emerald-500/30" :
              theme === "glass" ? "bg-emerald-50/70 border-emerald-200" :
              "bg-emerald-50 border-4 border-black"
            )}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  Top Performing Content
                </span>
                <span className="text-xs font-bold text-emerald-300">
                  {contentComparison.successfulPost.performanceMetric}
                </span>
              </div>

              <h4 className={cn(
                "text-lg font-black mb-4",
                theme === "brutalist" ? "text-black" : "text-white"
              )}>
                {contentComparison.successfulPost.title}
              </h4>

              <ul className="space-y-2.5 mb-4">
                {contentComparison.successfulPost.points.map((point, idx) => (
                  <li key={idx} className="text-xs font-medium text-zinc-300 flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Poor Performing Post Card */}
            <div className={cn(
              "p-7 rounded-[2rem] border shadow-xl",
              theme === "midnight" ? "bg-rose-950/20 border-rose-500/30" :
              theme === "glass" ? "bg-rose-50/70 border-rose-200" :
              "bg-rose-50 border-4 border-black"
            )}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <TrendingDown className="w-4 h-4" />
                  Underperforming Post
                </span>
                <span className="text-xs font-bold text-rose-300">
                  {contentComparison.poorPost.performanceMetric}
                </span>
              </div>

              <h4 className={cn(
                "text-lg font-black mb-4",
                theme === "brutalist" ? "text-black" : "text-white"
              )}>
                {contentComparison.poorPost.title}
              </h4>

              <ul className="space-y-2.5 mb-4">
                {contentComparison.poorPost.points.map((point, idx) => (
                  <li key={idx} className="text-xs font-medium text-zinc-300 flex items-start gap-2">
                    <span className="text-rose-400 font-bold">⚠</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Main Reason Conclusion Card */}
          <div className={cn(
            "p-6 sm:p-8 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-6",
            theme === "midnight" ? "bg-zinc-950 border-white/10" :
            theme === "glass" ? "bg-white/90 border-zinc-200" :
            "bg-yellow-200 border-4 border-black"
          )}>
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-black text-pink-400 uppercase tracking-widest block">
                MAIN DIAGNOSTIC REASON
              </span>
              <p className={cn(
                "text-sm font-bold leading-relaxed",
                theme === "brutalist" ? "text-black" : "text-zinc-200"
              )}>
                {contentComparison.mainReason}
              </p>
              <p className="text-xs text-zinc-400 font-medium">
                <b>Actionable takeaway:</b> {contentComparison.actionableTakeaway}
              </p>
            </div>

            <button
              onClick={() => onNavigateTab("before-post")}
              className="px-6 py-3.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shrink-0 flex items-center gap-2"
            >
              <span>CREATE A BETTER VERSION</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
