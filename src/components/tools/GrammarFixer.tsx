import React, { useState, useMemo } from "react";
import { 
  Sparkles, 
  Copy, 
  Check, 
  Loader2, 
  ArrowRight, 
  RotateCcw, 
  Volume2, 
  CheckCircle2, 
  HelpCircle, 
  Wand2, 
  Gauge, 
  Languages, 
  ArrowLeftRight, 
  Scissors, 
  Maximize2, 
  Sparkle,
  Type,
  FileCheck
} from "lucide-react";
import { useTheme } from "../ThemeContext";
import { useToast } from "../ToastContext";
import { cn } from "@/src/lib/utils";
import { 
  GrammarAnalysisResult, 
  MistakeType 
} from "@/src/types/grammar";
import { 
  analyzeGrammar, 
  convertDialect, 
  convertVoice, 
  convertSpeech 
} from "@/src/lib/grammar-service";

type ActiveTab = "overview" | "explanations" | "rewriter" | "transformers" | "scores";

const SAMPLE_TEXTS = [
  {
    label: "Grammar Mistake",
    text: "He go to school every day and don't likes the homework."
  },
  {
    label: "Spelling & Punctuation",
    text: "The seperate goverment recieved the report tommorow and we was very suprised"
  },
  {
    label: "Active / Passive",
    text: "The student completed the project with outstanding dedication."
  },
  {
    label: "Direct Speech",
    text: "She said, \"I am learning AI today and it is fascinating.\""
  },
  {
    label: "American / British",
    text: "Please organize the color palette in the center of the theater."
  }
];

export default function GrammarFixer() {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [inputText, setInputText] = useState<string>("He go to school every day.");
  const [loading, setLoading] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<GrammarAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [mistakeFilter, setMistakeFilter] = useState<MistakeType | "all">("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick transformer state
  const [dialectMode, setDialectMode] = useState<"us" | "uk">("uk");
  const [voiceMode, setVoiceMode] = useState<"active" | "passive">("passive");
  const [speechMode, setSpeechMode] = useState<"direct" | "indirect">("indirect");

  const handleCopy = (textToCopy: string, key: string) => {
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopiedKey(key);
    showToast("Copied to clipboard!", "success");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSpeak = (textToSpeak: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      showToast("Text-to-speech is not supported in this browser.", "info");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
    showToast("Reading aloud...", "info");
  };

  const handleAnalyze = async (textToUse?: string) => {
    const text = (textToUse !== undefined ? textToUse : inputText).trim();
    if (!text) {
      showToast("Please enter some text first.", "warning");
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeGrammar(text);
      setAnalysis(result);
      showToast("Grammar analysis complete!", "success");
    } catch (err: any) {
      console.error("Grammar analysis error:", err);
      showToast("Could not complete analysis. Using local check.", "warning");
    } finally {
      setLoading(false);
    }
  };

  // Quick rewrite action handler
  const handleQuickRewrite = (type: "improve" | "shorten" | "expand" | "simplify" | "paraphrase") => {
    if (!analysis) {
      handleAnalyze();
      return;
    }

    let targetText = "";
    switch (type) {
      case "improve":
        targetText = analysis.rewrites.improved;
        break;
      case "shorten":
        targetText = analysis.rewrites.shortened;
        break;
      case "expand":
        targetText = analysis.rewrites.expanded;
        break;
      case "simplify":
        targetText = analysis.rewrites.simplified;
        break;
      case "paraphrase":
        targetText = analysis.rewrites.paraphrased;
        break;
    }

    if (targetText) {
      setInputText(targetText);
      handleAnalyze(targetText);
      showToast(`Applied ${type} rewrite!`, "success");
    }
  };

  const filteredMistakes = useMemo(() => {
    if (!analysis) return [];
    if (mistakeFilter === "all") return analysis.mistakes;
    return analysis.mistakes.filter(m => m.type === mistakeFilter);
  }, [analysis, mistakeFilter]);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className={cn(
        "p-6 sm:p-7 rounded-3xl border shadow-lg relative overflow-hidden",
        theme === "midnight" ? "bg-gradient-to-br from-indigo-950/40 via-zinc-950 to-blue-950/30 border-blue-500/20" : "bg-gradient-to-r from-blue-50 via-white to-indigo-50 border-blue-200"
      )}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-black tracking-wider uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Comprehensive AI Writing Suite</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              AI Grammar Fixer & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Linguistic Doctor</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
              Detect mistakes, explain rules with clear reasoning, rewrite with tone controls, analyze readability, convert voice & speech, and switch British ↔ American English.
            </p>
          </div>

          {/* Sample prompts */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            <span className="text-[11px] font-bold text-zinc-400 shrink-0 w-full sm:w-auto">Try sample:</span>
            {SAMPLE_TEXTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setInputText(sample.text);
                  handleAnalyze(sample.text);
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Editor & Input Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Input Text Editor */}
        <div className={cn(
          "p-5 rounded-3xl border flex flex-col justify-between shadow-md",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-zinc-400">Input Text</span>
                <span className="text-[11px] font-semibold text-zinc-500">
                  ({inputText.trim().split(/\s+/).filter(Boolean).length} words • {inputText.length} chars)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInputText("")}
                className="text-xs font-bold text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste or type any text to check grammar, spelling, punctuation, and tone..."
              rows={8}
              className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-sm font-medium text-white placeholder-zinc-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all resize-none leading-relaxed"
            />
          </div>

          {/* Quick Rewrite Action Bar */}
          <div className="pt-4 border-t border-white/10 mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Wand2 className="w-3.5 h-3.5 text-blue-400" />
                Rewrite with AI
              </span>
              <span className="text-[10px] text-zinc-500">1-click instant variations</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => handleQuickRewrite("improve")}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-blue-600/30 text-white border border-white/10 hover:border-blue-500/50 transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-blue-400" />
                Improve
              </button>
              <button
                type="button"
                onClick={() => handleQuickRewrite("shorten")}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-amber-600/30 text-white border border-white/10 hover:border-amber-500/50 transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Scissors className="w-3 h-3 text-amber-400" />
                Shorten
              </button>
              <button
                type="button"
                onClick={() => handleQuickRewrite("expand")}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-purple-600/30 text-white border border-white/10 hover:border-purple-500/50 transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Maximize2 className="w-3 h-3 text-purple-400" />
                Expand
              </button>
              <button
                type="button"
                onClick={() => handleQuickRewrite("simplify")}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-emerald-600/30 text-white border border-white/10 hover:border-emerald-500/50 transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <FileCheck className="w-3 h-3 text-emerald-400" />
                Simplify
              </button>
              <button
                type="button"
                onClick={() => handleQuickRewrite("paraphrase")}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-cyan-600/30 text-white border border-white/10 hover:border-cyan-500/50 transition-all flex items-center justify-center gap-1 cursor-pointer col-span-2 sm:col-span-1"
              >
                <RotateCcw className="w-3 h-3 text-cyan-400" />
                Paraphrase
              </button>
            </div>

            {/* Main Submit Button */}
            <button
              type="button"
              onClick={() => handleAnalyze()}
              disabled={loading || !inputText.trim()}
              className="w-full py-3.5 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Scanning Grammar & Analyzing Rules...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Fix Grammar & Explain Mistakes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Polished / Corrected Result Card */}
        <div className={cn(
          "p-5 rounded-3xl border flex flex-col justify-between shadow-md",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Corrected & Polished Output
                </span>
                {analysis && analysis.mistakes.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {analysis.mistakes.length} issues fixed
                  </span>
                )}
              </div>

              {analysis && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleSpeak(analysis.correctedText)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                    title="Listen / Read aloud"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(analysis.correctedText, "main-corrected")}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1 text-xs font-bold"
                    title="Copy corrected text"
                  >
                    {copiedKey === "main-corrected" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>

            <div className="min-h-[190px] p-4 rounded-2xl bg-white/5 border border-white/10 text-sm font-medium text-white leading-relaxed flex flex-col justify-between">
              {analysis ? (
                <p className="whitespace-pre-wrap">{analysis.correctedText}</p>
              ) : (
                <div className="my-auto text-center py-8 space-y-2 text-zinc-500">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-zinc-600" />
                  <p className="text-xs font-bold">Your corrected sentence and AI explanation will appear here</p>
                  <p className="text-[11px] text-zinc-600">Click "Fix Grammar & Explain Mistakes" to begin</p>
                </div>
              )}

              {analysis && (
                <div className="pt-3 mt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[11px] font-bold text-zinc-400">
                    Tone: <strong className="text-white">{analysis.tone.primary}</strong> • Clarity: <strong className="text-blue-400">{analysis.scores.clarity}%</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText(analysis.correctedText);
                      showToast("Replaced input with corrected text!", "success");
                    }}
                    className="text-[11px] font-bold text-blue-400 hover:text-blue-300 underline underline-offset-2 cursor-pointer"
                  >
                    Use as input
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics Pills */}
          {analysis && (
            <div className="grid grid-cols-4 gap-2 pt-4 border-t border-white/10 mt-4 text-center">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] font-bold uppercase text-zinc-400 block">Grammar</span>
                <span className="text-sm font-black text-emerald-400">{analysis.scores.grammar}%</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] font-bold uppercase text-zinc-400 block">Clarity</span>
                <span className="text-sm font-black text-blue-400">{analysis.scores.clarity}%</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] font-bold uppercase text-zinc-400 block">Vocab</span>
                <span className="text-sm font-black text-purple-400">{analysis.scores.vocabulary}%</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] font-bold uppercase text-zinc-400 block">Readability</span>
                <span className="text-sm font-black text-cyan-400">{analysis.scores.readability}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Sub-Tabs for In-Depth Features */}
      {analysis && (
        <div className="space-y-6 pt-2">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-white/10">
            {[
              { id: "overview", label: "Explain My Mistakes", icon: HelpCircle, count: analysis.mistakes.length },
              { id: "rewriter", label: "Sentence Rewriter & Paraphraser", icon: Wand2 },
              { id: "transformers", label: "Voice, Speech & Dialects", icon: ArrowLeftRight },
              { id: "scores", label: "Tone & Quality Scores", icon: Gauge }
            ].map((tab) => {
              const isSelected = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as ActiveTab)}
                  className={cn(
                    "px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer",
                    isSelected
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className={cn(
                      "px-1.5 py-0.2 rounded-full text-[10px] font-black",
                      isSelected ? "bg-white/20 text-white" : "bg-white/10 text-zinc-400"
                    )}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: EXPLAIN MY MISTAKES (Detailed cards) */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <span>Explain My Mistakes</span>
                    <span className="text-xs font-normal text-zinc-400">
                      (Clear reasons for every grammar, spelling, and punctuation error)
                    </span>
                  </h3>
                </div>

                {/* Filter pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(["all", "grammar", "spelling", "punctuation", "vocabulary"] as const).map((filterKey) => (
                    <button
                      key={filterKey}
                      type="button"
                      onClick={() => setMistakeFilter(filterKey)}
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer",
                        mistakeFilter === filterKey
                          ? "bg-white/20 text-white border border-white/30"
                          : "bg-white/5 text-zinc-400 hover:text-white"
                      )}
                    >
                      {filterKey}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMistakes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredMistakes.map((mistake) => (
                    <div
                      key={mistake.id}
                      className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3 shadow-md hover:border-blue-500/40 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className={cn(
                          "px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider",
                          mistake.type === "grammar" ? "bg-red-500/20 text-red-400 border border-red-500/30" :
                          mistake.type === "spelling" ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" :
                          mistake.type === "punctuation" ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" :
                          "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                        )}>
                          {mistake.type} error
                        </span>
                        <span className="text-[11px] font-bold text-zinc-500">{mistake.rule}</span>
                      </div>

                      {/* Before / After Comparison */}
                      <div className="space-y-1.5 p-3 rounded-xl bg-white/5 border border-white/5">
                        <div className="flex items-start gap-2 text-xs">
                          <span className="text-red-400 font-bold shrink-0">❌ Wrong:</span>
                          <span className="text-red-300 line-through">{mistake.original}</span>
                        </div>
                        <div className="flex items-start gap-2 text-xs">
                          <span className="text-emerald-400 font-bold shrink-0">✅ Correct:</span>
                          <span className="text-emerald-300 font-semibold">{mistake.corrected}</span>
                        </div>
                      </div>

                      {/* Explanation */}
                      <div className="text-xs text-zinc-300 leading-relaxed bg-blue-950/30 p-3 rounded-xl border border-blue-500/20">
                        <div className="flex items-center gap-1.5 text-blue-400 font-bold mb-1">
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Why this happened:</span>
                        </div>
                        <p>{mistake.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-zinc-950/60 border border-white/10 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
                  <h4 className="text-sm font-bold text-white">No mistakes found in this category!</h4>
                  <p className="text-xs text-zinc-400">Your sentence structure and syntax are clear.</p>
                </div>
              )}

              {/* Vocabulary Improvement Suggestions */}
              {analysis.vocabularySuggestions && analysis.vocabularySuggestions.length > 0 && (
                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-purple-500/20 space-y-3 mt-4">
                  <div className="flex items-center gap-2">
                    <Sparkle className="w-4 h-4 text-purple-400" />
                    <h4 className="text-sm font-black text-white">Vocabulary Improver Suggestions</h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {analysis.vocabularySuggestions.map((v, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-400 line-through">{v.original}</span>
                          <ArrowRight className="w-3 h-3 text-purple-400" />
                          <span className="font-bold text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-md">{v.improved}</span>
                        </div>
                        <p className="text-[11px] text-zinc-400">{v.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SENTENCE REWRITER & PARAPHRASER */}
          {activeTab === "rewriter" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-black text-white">Sentence Rewriter & Paraphraser</h3>
                <p className="text-xs text-zinc-400">Choose the ideal phrasing style for your context or audience.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Improved Fluency */}
                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      Natural & Fluent
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(analysis.rewrites.improved, "rw-improved")}
                      className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "rw-improved" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-white leading-relaxed p-3 rounded-xl bg-white/5">
                    {analysis.rewrites.improved}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText(analysis.rewrites.improved);
                      showToast("Loaded into input!", "success");
                    }}
                    className="text-xs font-bold text-blue-400 hover:text-blue-300 cursor-pointer"
                  >
                    Use this version →
                  </button>
                </div>

                {/* 2. Simplified (Sentence Simplifier) */}
                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Sentence Simplifier (Easy English)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(analysis.rewrites.simplified, "rw-simplified")}
                      className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "rw-simplified" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-white leading-relaxed p-3 rounded-xl bg-white/5">
                    {analysis.rewrites.simplified}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText(analysis.rewrites.simplified);
                      showToast("Loaded into input!", "success");
                    }}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                  >
                    Use this version →
                  </button>
                </div>

                {/* 3. Shorten (Concise) */}
                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      Shortened & Punchy
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(analysis.rewrites.shortened, "rw-shortened")}
                      className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "rw-shortened" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-white leading-relaxed p-3 rounded-xl bg-white/5">
                    {analysis.rewrites.shortened}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText(analysis.rewrites.shortened);
                      showToast("Loaded into input!", "success");
                    }}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                  >
                    Use this version →
                  </button>
                </div>

                {/* 4. Expanded & Detailed */}
                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      Expanded & Descriptive
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(analysis.rewrites.expanded, "rw-expanded")}
                      className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "rw-expanded" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-white leading-relaxed p-3 rounded-xl bg-white/5">
                    {analysis.rewrites.expanded}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText(analysis.rewrites.expanded);
                      showToast("Loaded into input!", "success");
                    }}
                    className="text-xs font-bold text-purple-400 hover:text-purple-300 cursor-pointer"
                  >
                    Use this version →
                  </button>
                </div>

                {/* 5. Paraphraser (Different words, same meaning) */}
                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                      Paraphraser (Same meaning, fresh vocabulary)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(analysis.rewrites.paraphrased, "rw-paraphrased")}
                      className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "rw-paraphrased" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-white leading-relaxed p-3 rounded-xl bg-white/5">
                    {analysis.rewrites.paraphrased}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText(analysis.rewrites.paraphrased);
                      showToast("Loaded into input!", "success");
                    }}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    Use this version →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TRANSFORMERS (Active/Passive, Direct/Indirect, British/American) */}
          {activeTab === "transformers" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-white">Grammar Transformers</h3>
                <p className="text-xs text-zinc-400">Transform voice, speech structures, and English dialect instantly.</p>
              </div>

              {/* 1. Active ↔ Passive Voice */}
              <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4 text-blue-400" />
                    <div>
                      <h4 className="text-sm font-black text-white">Active ↔ Passive Voice</h4>
                      <p className="text-[11px] text-zinc-400">
                        e.g., "The student completed the project." ↔ "The project was completed by the student."
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setVoiceMode("active")}
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                        voiceMode === "active" ? "bg-blue-600 text-white" : "text-zinc-400 hover:text-white"
                      )}
                    >
                      Active Voice
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceMode("passive")}
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                        voiceMode === "passive" ? "bg-blue-600 text-white" : "text-zinc-400 hover:text-white"
                      )}
                    >
                      Passive Voice
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                      {voiceMode === "active" ? "Active Voice Output" : "Passive Voice Output"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(
                        voiceMode === "active" ? (analysis.transformations.activeVoice || convertVoice(analysis.correctedText, "active")) : (analysis.transformations.passiveVoice || convertVoice(analysis.correctedText, "passive")),
                        "voice-output"
                      )}
                      className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "voice-output" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {voiceMode === "active" 
                      ? (analysis.transformations.activeVoice || convertVoice(analysis.correctedText, "active")) 
                      : (analysis.transformations.passiveVoice || convertVoice(analysis.correctedText, "passive"))}
                  </p>
                </div>
              </div>

              {/* 2. Direct ↔ Indirect Speech */}
              <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-emerald-400" />
                    <div>
                      <h4 className="text-sm font-black text-white">Direct ↔ Indirect Speech</h4>
                      <p className="text-[11px] text-zinc-400">
                        e.g., She said, "I am learning" ↔ She said that she was learning
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setSpeechMode("direct")}
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                        speechMode === "direct" ? "bg-emerald-600 text-white" : "text-zinc-400 hover:text-white"
                      )}
                    >
                      Direct Quotes
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpeechMode("indirect")}
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                        speechMode === "indirect" ? "bg-emerald-600 text-white" : "text-zinc-400 hover:text-white"
                      )}
                    >
                      Indirect / Reported
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      {speechMode === "direct" ? "Direct Speech Version" : "Reported Speech Version"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(
                        speechMode === "direct" ? (analysis.transformations.directSpeech || convertSpeech(analysis.correctedText, "direct")) : (analysis.transformations.indirectSpeech || convertSpeech(analysis.correctedText, "indirect")),
                        "speech-output"
                      )}
                      className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "speech-output" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {speechMode === "direct"
                      ? (analysis.transformations.directSpeech || convertSpeech(analysis.correctedText, "direct"))
                      : (analysis.transformations.indirectSpeech || convertSpeech(analysis.correctedText, "indirect"))}
                  </p>
                </div>
              </div>

              {/* 3. British ↔ American English */}
              <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-purple-400" />
                    <div>
                      <h4 className="text-sm font-black text-white">British ↔ American English</h4>
                      <p className="text-[11px] text-zinc-400">
                        Color ↔ Colour • Organize ↔ Organise • Center ↔ Centre • Realize ↔ Realise
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setDialectMode("us")}
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                        dialectMode === "us" ? "bg-purple-600 text-white" : "text-zinc-400 hover:text-white"
                      )}
                    >
                      🇺🇸 American (US)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDialectMode("uk")}
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                        dialectMode === "uk" ? "bg-purple-600 text-white" : "text-zinc-400 hover:text-white"
                      )}
                    >
                      🇬🇧 British (UK)
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
                      {dialectMode === "us" ? "American English Spelling" : "British English Spelling"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(
                        dialectMode === "us" ? (analysis.transformations.americanEnglish || convertDialect(analysis.correctedText, "us")) : (analysis.transformations.britishEnglish || convertDialect(analysis.correctedText, "uk")),
                        "dialect-output"
                      )}
                      className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "dialect-output" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {dialectMode === "us"
                      ? (analysis.transformations.americanEnglish || convertDialect(analysis.correctedText, "us"))
                      : (analysis.transformations.britishEnglish || convertDialect(analysis.correctedText, "uk"))}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: TONE & QUALITY SCORES */}
          {activeTab === "scores" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-white">Tone Detector & Readability Score</h3>
                <p className="text-xs text-zinc-400">Deep linguistic diagnostics on tone perception, reading level, and syntactic complexity.</p>
              </div>

              {/* Tone Detector Card */}
              <div className="p-6 rounded-3xl bg-zinc-950/80 border border-blue-500/20 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Gauge className="w-5 h-5 text-blue-400" />
                    <h4 className="text-sm font-black text-white">Detected Tone & Atmosphere</h4>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    {analysis.tone.primary} Tone
                  </span>
                </div>

                <p className="text-xs text-zinc-300 bg-white/5 p-3 rounded-xl border border-white/5">
                  {analysis.tone.notes}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <span className="text-[10px] font-bold uppercase text-zinc-400 block">Tone Style</span>
                    <span className="text-sm font-black text-white">{analysis.tone.primary}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <span className="text-[10px] font-bold uppercase text-zinc-400 block">Clarity Rating</span>
                    <span className="text-sm font-black text-blue-400">{analysis.tone.clarityPercent}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <span className="text-[10px] font-bold uppercase text-zinc-400 block">Grammar Accuracy</span>
                    <span className="text-sm font-black text-emerald-400">{analysis.tone.grammarPercent}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <span className="text-[10px] font-bold uppercase text-zinc-400 block">Readability Level</span>
                    <span className="text-sm font-black text-purple-400">{analysis.tone.readabilityLevel}</span>
                  </div>
                </div>
              </div>

              {/* Readability & Quality Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300">Grammar Score</span>
                    <span className="text-sm font-black text-emerald-400">{analysis.scores.grammar} / 100</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500" 
                      style={{ width: `${analysis.scores.grammar}%` }} 
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500">Measures syntax, subject-verb concord, tense consistency, and punctuation.</p>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300">Clarity Score</span>
                    <span className="text-sm font-black text-blue-400">{analysis.scores.clarity} / 100</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500" 
                      style={{ width: `${analysis.scores.clarity}%` }} 
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500">Measures conciseness, absence of redundant filler words, and natural flow.</p>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300">Vocabulary Variety</span>
                    <span className="text-sm font-black text-purple-400">{analysis.scores.vocabulary} / 100</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full transition-all duration-500" 
                      style={{ width: `${analysis.scores.vocabulary}%` }} 
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500">Evaluates lexical diversity, advanced terminology, and word precision.</p>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300">Readability Ease</span>
                    <span className="text-sm font-black text-cyan-400">{analysis.scores.readability} / 100</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 rounded-full transition-all duration-500" 
                      style={{ width: `${analysis.scores.readability}%` }} 
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500">Flesch Reading Ease benchmark — accessible for wide general readership.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
