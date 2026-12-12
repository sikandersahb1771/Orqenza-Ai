import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Wand2,
  Copy,
  Check,
  Zap,
  Info
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { analyzeBeforeYouPost } from "@/src/lib/growthlens-engine";
import { BeforeYouPostAnalysis } from "@/src/types/growthlens";
import { useToast } from "../ToastContext";

export const BeforeYouPostChecker: React.FC = () => {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [topic, setTopic] = useState("");
  const [title, setTitle] = useState("");
  const [hook, setHook] = useState("");
  const [caption, setCaption] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<BeforeYouPostAnalysis | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() && !hook.trim()) {
      showToast("Please provide at least a topic or hook to analyze", "error");
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      const result = analyzeBeforeYouPost(topic, title, hook, caption);
      setAnalysisResult(result);
      setIsAnalyzing(false);
      showToast("Content potential analysis complete!", "success");
    }, 700);
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast("Copied to clipboard!", "success");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-black uppercase mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Pre-Flight Algorithmic Check</span>
        </div>
        <h3 className={cn(
          "text-2xl sm:text-3xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          ✍️ Before You Post Checker
        </h3>
        <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1">
          Test your hook, title, and caption before publishing to eliminate drop-off traps and boost 3-second retention.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Input Form (6 cols) */}
        <div className={cn(
          "lg:col-span-6 p-6 sm:p-8 rounded-[2.5rem] border shadow-2xl space-y-4",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
          theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
          "bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000]"
        )}>
          <form onSubmit={handleCheck} className="space-y-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-zinc-400 mb-1.5">
                Content Topic / Niche:
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. 3 AI tools for freelance video editors"
                className={cn(
                  "w-full px-4 py-3 rounded-xl text-sm font-semibold outline-none border transition-all",
                  theme === "midnight" ? "bg-black/50 border-white/10 text-white focus:border-pink-500" :
                  theme === "glass" ? "bg-white border-zinc-200 text-zinc-900 focus:border-pink-500" :
                  "bg-white border-2 border-black text-black font-bold"
                )}
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-zinc-400 mb-1.5">
                Video Title / Headline:
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Stop editing like it's 2020..."
                className={cn(
                  "w-full px-4 py-3 rounded-xl text-sm font-semibold outline-none border transition-all",
                  theme === "midnight" ? "bg-black/50 border-white/10 text-white focus:border-pink-500" :
                  theme === "glass" ? "bg-white border-zinc-200 text-zinc-900 focus:border-pink-500" :
                  "bg-white border-2 border-black text-black font-bold"
                )}
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-pink-400 mb-1.5 flex items-center justify-between">
                <span>Spoken Hook (First 0-3 Seconds):</span>
                <span className="text-[10px] text-zinc-500 font-normal">Crucial for retention</span>
              </label>
              <textarea
                rows={2}
                value={hook}
                onChange={(e) => setHook(e.target.value)}
                placeholder="e.g. If you edit videos for clients, this 1 free tool will save you 4 hours today..."
                className={cn(
                  "w-full px-4 py-3 rounded-xl text-sm font-semibold outline-none border transition-all resize-none",
                  theme === "midnight" ? "bg-black/50 border-pink-500/30 text-white focus:border-pink-500" :
                  theme === "glass" ? "bg-white border-pink-300 text-zinc-900 focus:border-pink-500" :
                  "bg-yellow-50 border-2 border-black text-black font-bold"
                )}
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-zinc-400 mb-1.5">
                Caption & CTA:
              </label>
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. Which of these 3 tools do you use? Let me know below! 👇 Save for later!"
                className={cn(
                  "w-full px-4 py-3 rounded-xl text-sm font-semibold outline-none border transition-all resize-none",
                  theme === "midnight" ? "bg-black/50 border-white/10 text-white focus:border-pink-500" :
                  theme === "glass" ? "bg-white border-zinc-200 text-zinc-900 focus:border-pink-500" :
                  "bg-white border-2 border-black text-black font-bold"
                )}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isAnalyzing}
              className={cn(
                "w-full py-4 px-6 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xl",
                theme === "midnight" ? "bg-gradient-to-r from-pink-600 to-indigo-600 text-white hover:brightness-110 shadow-pink-500/25" :
                theme === "glass" ? "bg-pink-600 text-white hover:bg-pink-700 shadow-pink-500/30" :
                "bg-black text-yellow-400 border-4 border-black font-black"
              )}
            >
              {isAnalyzing ? (
                <span>Auditing Content Pacing...</span>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-yellow-300" />
                  <span>CHECK MY CONTENT</span>
                </>
              )}
            </motion.button>
          </form>
        </div>

        {/* Output Diagnostic Card (6 cols) */}
        <div className="lg:col-span-6">
          {analysisResult ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "p-6 sm:p-8 rounded-[2.5rem] border shadow-2xl space-y-6",
                theme === "midnight" ? "bg-zinc-950/90 border-white/10" :
                theme === "glass" ? "bg-white/90 border-white/60 backdrop-blur-xl" :
                "bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000]"
              )}
            >
              {/* Score Header */}
              <div className="flex items-center justify-between gap-4 pb-4 border-t-0 border-b border-white/5">
                <div>
                  <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block">
                    Content Potential Score
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-black text-pink-400">
                      {analysisResult.score}
                    </span>
                    <span className="text-sm font-bold text-zinc-500">/ 100</span>
                  </div>
                </div>

                <span className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border",
                  analysisResult.score >= 75 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                  "bg-amber-500/10 border-amber-500/20 text-amber-400"
                )}>
                  {analysisResult.score >= 75 ? "Strong Retention Hook" : "Needs Pacing Polish"}
                </span>
              </div>

              {/* What is Good & What Needs Improvement */}
              <div className="space-y-4 text-xs">
                <div>
                  <span className="font-black text-emerald-400 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    👍 What Is Good:
                  </span>
                  <ul className="space-y-1.5">
                    {analysisResult.whatIsGood.map((good, i) => (
                      <li key={i} className="text-zinc-300 font-medium flex items-start gap-2">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>{good}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="font-black text-amber-400 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    ⚠️ What Needs Improvement:
                  </span>
                  <ul className="space-y-1.5">
                    {analysisResult.whatNeedsImprovement.map((bad, i) => (
                      <li key={i} className="text-zinc-300 font-medium flex items-start gap-2">
                        <span className="text-amber-400 font-bold">›</span>
                        <span>{bad}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Improved Suggestions by AI */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                <span className="text-xs font-black text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5" />
                  🔧 AI Polished Version (Ready to Post):
                </span>

                {/* Improved Hook */}
                <div className={cn(
                  "p-3.5 rounded-xl border relative text-xs",
                  theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-200" :
                  theme === "glass" ? "bg-zinc-50 border-zinc-200 text-zinc-800" :
                  "bg-yellow-50 border-2 border-black"
                )}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black uppercase text-pink-400">Polished Hook:</span>
                    <button
                      onClick={() => copyText(analysisResult.improvedHook, "hook")}
                      className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedKey === "hook" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="font-semibold italic">{analysisResult.improvedHook}</p>
                </div>

                {/* Improved Caption */}
                <div className={cn(
                  "p-3.5 rounded-xl border relative text-xs",
                  theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-200" :
                  theme === "glass" ? "bg-zinc-50 border-zinc-200 text-zinc-800" :
                  "bg-yellow-50 border-2 border-black"
                )}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black uppercase text-purple-400">Polished Caption:</span>
                    <button
                      onClick={() => copyText(analysisResult.improvedCaption, "caption")}
                      className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedKey === "caption" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="font-medium whitespace-pre-line">{analysisResult.improvedCaption}</p>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="pt-2 text-[10px] text-zinc-500 font-medium text-center flex items-center justify-center gap-1.5">
                <Info className="w-3 h-3" />
                <span>This is an estimated content improvement analysis, not a guarantee of views or virality.</span>
              </div>
            </motion.div>
          ) : (
            <div className={cn(
              "h-full min-h-[350px] p-8 rounded-[2.5rem] border border-dashed flex flex-col items-center justify-center text-center",
              theme === "midnight" ? "border-white/10 text-zinc-500" :
              theme === "glass" ? "border-zinc-300 text-zinc-400" :
              "border-black text-zinc-700 bg-yellow-50"
            )}>
              <Wand2 className="w-10 h-10 mb-3 opacity-40 text-pink-400" />
              <h4 className="text-base font-bold mb-1">Audit Report Will Appear Here</h4>
              <p className="text-xs max-w-sm">
                Enter your draft video title or spoken hook on the left to check for 0-3 second retention drops.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
