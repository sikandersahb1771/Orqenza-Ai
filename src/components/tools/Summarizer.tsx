import React, { useState, useMemo } from "react";
import { 
  Sparkles, 
  Copy, 
  Check, 
  Loader2, 
  BookOpen, 
  GraduationCap, 
  HelpCircle, 
  ListChecks, 
  FileText, 
  Zap, 
  Volume2, 
  Download, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  Layers
} from "lucide-react";
import { useTheme } from "../ThemeContext";
import { useToast } from "../ToastContext";
import { cn } from "@/src/lib/utils";
import { 
  SummaryTab, 
  SummarizerResult 
} from "@/src/types/summarizer";
import { 
  summarizeContent, 
  SAMPLE_TEXTS, 
  formatAsMarkdown 
} from "@/src/lib/summarizer-service";

type QuestionFilter = "all" | "mcq" | "short" | "long" | "true_false";

export default function Summarizer() {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [inputText, setInputText] = useState<string>(SAMPLE_TEXTS[0].text);
  const [topicInput, setTopicInput] = useState<string>(SAMPLE_TEXTS[0].topic);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<SummarizerResult | null>(null);
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<SummaryTab>("short");
  
  // Question & Exam states
  const [questionFilter, setQuestionFilter] = useState<QuestionFilter>("all");
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [userSelectedOptions, setUserSelectedOptions] = useState<Record<string, number>>({});
  const [userTfAnswers, setUserTfAnswers] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Character and word counts
  const wordCount = useMemo(() => {
    return inputText.trim().split(/\s+/).filter(Boolean).length;
  }, [inputText]);

  const estimatedReadingTime = useMemo(() => {
    return Math.max(1, Math.ceil(wordCount / 200));
  }, [wordCount]);

  const handleCopy = (content: string, key: string) => {
    if (!content) return;
    navigator.clipboard.writeText(content);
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

  const handleDownload = (format: "markdown" | "text") => {
    if (!result) return;
    const content = formatAsMarkdown(result, showAllAnswers);
    const blob = new Blob([content], { type: format === "markdown" ? "text/markdown" : "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.metadata.topic.toLowerCase().replace(/\s+/g, "_")}_study_pack.${format === "markdown" ? "md" : "txt"}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${result.metadata.topic} study notes!`, "success");
  };

  const handleGenerate = async (customText?: string, customTopic?: string) => {
    const textToAnalyze = (customText !== undefined ? customText : inputText).trim();
    if (!textToAnalyze) {
      showToast("Please paste or type text first.", "warning");
      return;
    }

    setLoading(true);
    try {
      const summaryResult = await summarizeContent(textToAnalyze, customTopic || topicInput);
      setResult(summaryResult);
      if (summaryResult.metadata.topic && !topicInput) {
        setTopicInput(summaryResult.metadata.topic);
      }
      showToast("Study Pack & Summary generated!", "success");
    } catch (err: any) {
      console.error("Summarizer generation error:", err);
      showToast("Could not complete generation. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleAnswer = (id: string) => {
    setRevealedAnswers(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSelectMCQ = (questionId: string, optionIndex: number) => {
    setUserSelectedOptions(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSelectTF = (questionId: string, val: boolean) => {
    setUserTfAnswers(prev => ({
      ...prev,
      [questionId]: val
    }));
  };

  const loadSample = (sample: typeof SAMPLE_TEXTS[0]) => {
    setInputText(sample.text);
    setTopicInput(sample.topic);
    handleGenerate(sample.text, sample.topic);
  };

  // Reduction stat
  const wordReductionPercent = useMemo(() => {
    if (!result) return 0;
    const shortWords = result.shortSummary.split(/\s+/).filter(Boolean).length;
    const orig = result.metadata.originalWordCount || wordCount || 1;
    return Math.max(10, Math.min(95, Math.round(((orig - shortWords) / orig) * 100)));
  }, [result, wordCount]);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Top Header Banner */}
      <div className={cn(
        "p-6 sm:p-7 rounded-3xl border shadow-lg relative overflow-hidden",
        theme === "midnight" 
          ? "bg-gradient-to-br from-purple-950/40 via-zinc-950 to-indigo-950/30 border-purple-500/20" 
          : "bg-gradient-to-r from-purple-50 via-white to-indigo-50 border-purple-200"
      )}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400 text-xs font-black tracking-wider uppercase mb-2">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>AI Summarizer & Master Study Suite</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Instant Summaries, <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400">Chapter Study Notes & Exam Prep</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
              Generate Short, Detailed, One-Line Summaries & Key Points. Produce chapter-wise notes (Topic, Definition, Key Concepts, Important Points), exam-wise revision (Pros/Cons, Examples, Questions), and full interactive quizzes with AI model answers.
            </p>
          </div>

          {/* Quick Sample Presets */}
          <div className="w-full lg:w-auto">
            <span className="text-[11px] font-bold text-zinc-400 block mb-1.5">Try sample chapter / text:</span>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_TEXTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => loadSample(sample)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/10 hover:bg-purple-600/30 text-zinc-300 hover:text-white border border-white/10 hover:border-purple-500/40 transition-colors cursor-pointer"
                >
                  {sample.title.split(":")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Editor & Input Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Input Box (5 cols) */}
        <div className={cn(
          "lg:col-span-5 p-5 rounded-3xl border flex flex-col justify-between shadow-md",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <div className="space-y-3">
            {/* Header & Topic input */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-purple-400" />
                Input Document / Chapter
              </span>
              <button
                type="button"
                onClick={() => {
                  setInputText("");
                  setTopicInput("");
                }}
                className="text-xs font-bold text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>

            {/* Optional Topic Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-zinc-400">Chapter / Topic Name (Optional):</label>
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="e.g. Artificial Intelligence, Photosynthesis..."
                className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-white placeholder-zinc-500 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all"
              />
            </div>

            {/* Textarea */}
            <div className="relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste your chapter text, lecture transcript, article, or notes here..."
                rows={10}
                className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-sm font-medium text-white placeholder-zinc-500 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all resize-none leading-relaxed"
              />
              <div className="absolute bottom-3 right-3 text-[10px] font-semibold text-zinc-400 bg-zinc-900/80 px-2 py-0.5 rounded-md border border-white/10">
                {wordCount} words • ~{estimatedReadingTime} min read
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4 border-t border-white/10 mt-4 space-y-2">
            <button
              type="button"
              onClick={() => handleGenerate()}
              disabled={loading || !inputText.trim()}
              className="w-full py-3.5 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing Content & Synthesizing Notes...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Summaries & Study Pack</span>
                </>
              )}
            </button>
            <p className="text-[10px] text-zinc-500 text-center">
              Powered by Gemini 3.8 Flash • Generates Summaries, Chapter Notes, Exam Prep & Questions
            </p>
          </div>
        </div>

        {/* Right Column: Output Showcase & Nav Tabs (7 cols) */}
        <div className={cn(
          "lg:col-span-7 p-5 rounded-3xl border flex flex-col justify-between shadow-md",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          {/* Main Navigation Tabs */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
                {[
                  { id: "short", label: "Short Summary", icon: Zap },
                  { id: "detailed", label: "Detailed Summary", icon: FileText },
                  { id: "oneline", label: "One Line (TL;DR)", icon: Sparkles },
                  { id: "keypoints", label: "Key Points", icon: ListChecks },
                  { id: "study_notes", label: "Study Notes", icon: BookOpen },
                  { id: "exam_notes", label: "Exam Prep", icon: GraduationCap },
                  { id: "questions", label: "Questions & Answers", icon: HelpCircle }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isSelected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as SummaryTab)}
                      className={cn(
                        "px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer",
                        isSelected
                          ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                          : "text-zinc-400 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {result && (
                <div className="flex items-center gap-1 pl-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownload("markdown")}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                    title="Download Complete Study Pack (.md)"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Results Display Window */}
            {result ? (
              <div className="space-y-4 min-h-[360px]">
                {/* 1. SHORT SUMMARY TAB */}
                {activeTab === "short" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-400 border border-purple-500/30">
                          Short Summary
                        </span>
                        <span className="text-xs text-zinc-400">
                          (~{result.shortSummary.split(/\s+/).filter(Boolean).length} words • {wordReductionPercent}% concise)
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSpeak(result.shortSummary)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                          title="Listen"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(result.shortSummary, "short-summary")}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                          title="Copy"
                        >
                          {copiedKey === "short-summary" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-sm font-medium text-white leading-relaxed whitespace-pre-wrap">
                      {result.shortSummary}
                    </div>

                    {/* Quick Metric Bar */}
                    <div className="grid grid-cols-3 gap-2 text-center pt-2">
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                        <span className="text-[10px] font-bold uppercase text-zinc-400 block">Original</span>
                        <span className="text-xs font-black text-zinc-300">{result.metadata.originalWordCount} words</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                        <span className="text-[10px] font-bold uppercase text-zinc-400 block">Summary</span>
                        <span className="text-xs font-black text-purple-400">{result.shortSummary.split(/\s+/).filter(Boolean).length} words</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                        <span className="text-[10px] font-bold uppercase text-zinc-400 block">Time Saved</span>
                        <span className="text-xs font-black text-emerald-400">{wordReductionPercent}%</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. DETAILED SUMMARY TAB */}
                {activeTab === "detailed" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30">
                          Detailed Comprehensive Breakdown
                        </span>
                        <span className="text-xs text-zinc-400">All nuances & context preserved</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSpeak(result.detailedSummary)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                          title="Listen"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(result.detailedSummary, "detailed-summary")}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                          title="Copy"
                        >
                          {copiedKey === "detailed-summary" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-sm font-medium text-white leading-relaxed whitespace-pre-wrap max-h-[380px] overflow-y-auto scrollbar-thin">
                      {result.detailedSummary}
                    </div>
                  </div>
                )}

                {/* 3. ONE LINE SUMMARY (TL;DR) */}
                {activeTab === "oneline" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        One Line Summary (TL;DR)
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSpeak(result.oneLineSummary)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(result.oneLineSummary, "oneline-summary")}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          {copiedKey === "oneline-summary" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-zinc-900 to-amber-950/20 border border-amber-500/20 text-base font-bold text-white leading-relaxed">
                      "{result.oneLineSummary}"
                    </div>

                    <p className="text-xs text-zinc-400">
                      Perfect for presentations, social media captions, or instant mental recall of the core premise.
                    </p>
                  </div>
                )}

                {/* 4. KEY POINTS EXTRACTOR */}
                {activeTab === "keypoints" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Key Points Extractor ({result.keyPoints.length} takeaways)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(result.keyPoints.map(p => `• ${p}`).join("\n"), "keypoints")}
                        className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === "keypoints" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy All Points
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                      {result.keyPoints.map((point, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-start gap-3 text-xs sm:text-sm text-zinc-200 hover:border-emerald-500/30 transition-colors">
                          <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. CHAPTER-WISE STUDY NOTES */}
                {activeTab === "study_notes" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                          Chapter Study Notes
                        </span>
                        <span className="text-xs font-bold text-white">Topic: {result.studyNotes.topic}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const formatted = `Topic: ${result.studyNotes.topic}\n\nDefinition:\n${result.studyNotes.definition}\n\nKey Concepts:\n${result.studyNotes.keyConcepts.map(c => `- ${c}`).join("\n")}\n\nImportant Points:\n${result.studyNotes.importantPoints.map(p => `- ${p}`).join("\n")}`;
                          handleCopy(formatted, "study-notes");
                        }}
                        className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === "study-notes" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy Notes
                      </button>
                    </div>

                    <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                      {/* Topic & Definition */}
                      <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 space-y-1.5">
                        <span className="text-[10px] font-black uppercase text-indigo-400 tracking-wider">Formal Definition</span>
                        <h4 className="text-sm font-bold text-white">{result.studyNotes.topic}</h4>
                        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                          {result.studyNotes.definition}
                        </p>
                      </div>

                      {/* Key Concepts */}
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                        <span className="text-[10px] font-black uppercase text-purple-400 tracking-wider flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5" />
                          Key Concepts
                        </span>
                        <div className="space-y-1.5">
                          {result.studyNotes.keyConcepts.map((concept, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                              <span className="text-purple-400 font-bold shrink-0">•</span>
                              <span>{concept}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Important Points */}
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                        <span className="text-[10px] font-black uppercase text-pink-400 tracking-wider flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Important Points
                        </span>
                        <div className="space-y-1.5">
                          {result.studyNotes.importantPoints.map((point, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                              <span className="text-pink-400 font-bold shrink-0">•</span>
                              <span>{point}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {result.studyNotes.summaryConclusion && (
                        <div className="p-3 rounded-xl bg-white/5 text-xs text-zinc-400 italic">
                          <strong>Conclusion:</strong> {result.studyNotes.summaryConclusion}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 6. EXAM-WISE REVISION NOTES */}
                {activeTab === "exam_notes" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-400 border border-rose-500/30">
                          Exam Revision Pack
                        </span>
                        <span className="text-xs font-bold text-white">{result.examNotes.topic}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const defs = result.examNotes.definitions.map(d => `${d.term}: ${d.definition}`).join("\n");
                          const pts = result.examNotes.importantPoints.map(p => `- ${p}`).join("\n");
                          const adv = result.examNotes.advantages.map(a => `+ ${a}`).join("\n");
                          const dis = result.examNotes.disadvantages.map(d => `- ${d}`).join("\n");
                          const formatted = `EXAM REVISION: ${result.examNotes.topic}\n\nDEFINITIONS:\n${defs}\n\nHIGH-YIELD POINTS:\n${pts}\n\nADVANTAGES:\n${adv}\n\nDISADVANTAGES:\n${dis}`;
                          handleCopy(formatted, "exam-notes");
                        }}
                        className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === "exam-notes" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy Exam Sheet
                      </button>
                    </div>

                    <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                      {/* Definitions */}
                      {result.examNotes.definitions.length > 0 && (
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                          <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider">
                            Key Definitions for Exams
                          </span>
                          <div className="space-y-2">
                            {result.examNotes.definitions.map((def, idx) => (
                              <div key={idx} className="p-2.5 rounded-xl bg-white/5 text-xs">
                                <span className="font-bold text-white block mb-0.5">{def.term}</span>
                                <span className="text-zinc-300 leading-relaxed">{def.definition}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Advantages & Disadvantages */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 space-y-2">
                          <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">
                            Advantages (Pros)
                          </span>
                          <div className="space-y-1.5">
                            {result.examNotes.advantages.map((adv, idx) => (
                              <div key={idx} className="flex items-start gap-1.5 text-xs text-zinc-300">
                                <span className="text-emerald-400 font-bold shrink-0">✅</span>
                                <span>{adv}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/20 space-y-2">
                          <span className="text-[10px] font-black uppercase text-rose-400 tracking-wider">
                            Disadvantages (Cons / Limitations)
                          </span>
                          <div className="space-y-1.5">
                            {result.examNotes.disadvantages.map((dis, idx) => (
                              <div key={idx} className="flex items-start gap-1.5 text-xs text-zinc-300">
                                <span className="text-rose-400 font-bold shrink-0">⚠️</span>
                                <span>{dis}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Illustrative Examples */}
                      {result.examNotes.examples.length > 0 && (
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                          <span className="text-[10px] font-black uppercase text-cyan-400 tracking-wider">
                            Examples to Write in Exam Papers
                          </span>
                          <div className="space-y-1.5">
                            {result.examNotes.examples.map((ex, idx) => (
                              <div key={idx} className="text-xs text-zinc-300 flex items-start gap-2">
                                <span className="text-cyan-400 font-bold shrink-0">📌</span>
                                <span>{ex}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Possible Exam Questions */}
                      {result.examNotes.possibleExamQuestions.length > 0 && (
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2.5">
                          <span className="text-[10px] font-black uppercase text-purple-400 tracking-wider">
                            High-Probability Exam Questions
                          </span>
                          <div className="space-y-2">
                            {result.examNotes.possibleExamQuestions.map((q, idx) => (
                              <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1 text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-white">Q{idx + 1}: {q.question}</span>
                                  {q.marks && (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-purple-500/20 text-purple-300">
                                      {q.marks}
                                    </span>
                                  )}
                                </div>
                                {q.tip && (
                                  <p className="text-[11px] text-zinc-400 italic">Tip: {q.tip}</p>
                                )}
                                {q.sampleAnswer && (
                                  <p className="text-[11px] text-zinc-300 pt-1 border-t border-white/5">
                                    <strong>Model Answer:</strong> {q.sampleAnswer}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 7. QUESTION GENERATOR & QUIZ */}
                {activeTab === "questions" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    {/* Header Controls: Filter + Master Answer Toggle */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/5 p-3 rounded-2xl border border-white/10">
                      {/* Filter pills */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                        {(["all", "mcq", "short", "long", "true_false"] as const).map((filterKey) => (
                          <button
                            key={filterKey}
                            type="button"
                            onClick={() => setQuestionFilter(filterKey)}
                            className={cn(
                              "px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer",
                              questionFilter === filterKey
                                ? "bg-purple-600 text-white"
                                : "text-zinc-400 hover:text-white hover:bg-white/10"
                            )}
                          >
                            {filterKey === "all" ? "All Questions" :
                             filterKey === "mcq" ? "MCQs" :
                             filterKey === "short" ? "Short Ans" :
                             filterKey === "long" ? "Long Ans" : "True / False"}
                          </button>
                        ))}
                      </div>

                      {/* MASTER ANSWER TOGGLE: "AI will write / reveal all answers" */}
                      <button
                        type="button"
                        onClick={() => setShowAllAnswers(!showAllAnswers)}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shrink-0",
                          showAllAnswers
                            ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                            : "bg-white/10 text-zinc-200 hover:bg-white/20"
                        )}
                      >
                        {showAllAnswers ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hide All Answers</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Reveal All AI Answers</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Question List */}
                    <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
                      {/* 1. MCQs */}
                      {(questionFilter === "all" || questionFilter === "mcq") && result.questions.mcqs.map((q, idx) => {
                        const isAnswerRevealed = showAllAnswers || revealedAnswers[q.id];
                        const selectedOption = userSelectedOptions[q.id];

                        return (
                          <div key={q.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-white">
                                <strong className="text-purple-400">MCQ {idx + 1}:</strong> {q.question}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-purple-500/20 text-purple-300 shrink-0">
                                1 Mark
                              </span>
                            </div>

                            {/* 4 Interactive Options */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {q.options.map((option, optIdx) => {
                                const isSelected = selectedOption === optIdx;
                                const isCorrect = optIdx === q.correctOptionIndex;
                                const showEvaluation = isAnswerRevealed || selectedOption !== undefined;

                                let btnStyle = "bg-white/5 hover:bg-white/10 border-white/5 text-zinc-300";
                                if (showEvaluation) {
                                  if (isCorrect) {
                                    btnStyle = "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold";
                                  } else if (isSelected && !isCorrect) {
                                    btnStyle = "bg-rose-500/20 border-rose-500/40 text-rose-300";
                                  }
                                }

                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    onClick={() => handleSelectMCQ(q.id, optIdx)}
                                    className={cn(
                                      "p-2.5 rounded-xl border text-xs text-left transition-all flex items-start gap-2 cursor-pointer",
                                      btnStyle
                                    )}
                                  >
                                    <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center font-bold text-[11px] shrink-0">
                                      {String.fromCharCode(65 + optIdx)}
                                    </span>
                                    <span className="leading-snug">{option}</span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Per-Question Answer Reveal */}
                            <div className="flex items-center justify-between pt-1">
                              <button
                                type="button"
                                onClick={() => toggleAnswer(q.id)}
                                className="text-[11px] font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer"
                              >
                                {isAnswerRevealed ? "Hide Answer" : "Show Correct Answer & Explanation →"}
                              </button>
                            </div>

                            {isAnswerRevealed && (
                              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/20 text-xs space-y-1 animate-in fade-in">
                                <p className="font-bold text-emerald-300">
                                  ✅ Correct: Option {String.fromCharCode(65 + q.correctOptionIndex)} ({q.correctAnswer})
                                </p>
                                <p className="text-zinc-300 text-[11px]">{q.explanation}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* 2. Short Answer Questions */}
                      {(questionFilter === "all" || questionFilter === "short") && result.questions.shortAns.map((q, idx) => {
                        const isAnswerRevealed = showAllAnswers || revealedAnswers[q.id];

                        return (
                          <div key={q.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-white">
                                <strong className="text-blue-400">Short Question {idx + 1}:</strong> {q.question}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-blue-500/20 text-blue-300 shrink-0">
                                {q.marks || "2-3 Marks"}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleAnswer(q.id)}
                              className="text-[11px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                            >
                              {isAnswerRevealed ? "Hide Model Answer" : "Reveal Model Answer & Key Points →"}
                            </button>

                            {isAnswerRevealed && (
                              <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/20 text-xs space-y-2 animate-in fade-in">
                                {q.keyPointsExpected.length > 0 && (
                                  <div>
                                    <span className="text-[10px] font-bold uppercase text-blue-300 block mb-1">
                                      Key Points Required by Examiner:
                                    </span>
                                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-zinc-300">
                                      {q.keyPointsExpected.map((kp, kIdx) => (
                                        <li key={kIdx}>{kp}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                <div className="pt-2 border-t border-white/5">
                                  <span className="text-[10px] font-bold uppercase text-emerald-400 block mb-1">
                                    AI Model Answer:
                                  </span>
                                  <p className="text-zinc-200 leading-relaxed whitespace-pre-wrap">{q.modelAnswer}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* 3. Long Answer Questions */}
                      {(questionFilter === "all" || questionFilter === "long") && result.questions.longAns.map((q, idx) => {
                        const isAnswerRevealed = showAllAnswers || revealedAnswers[q.id];

                        return (
                          <div key={q.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-white">
                                <strong className="text-pink-400">Long Question {idx + 1}:</strong> {q.question}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-pink-500/20 text-pink-300 shrink-0">
                                {q.marks || "5-8 Marks"}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleAnswer(q.id)}
                              className="text-[11px] font-bold text-pink-400 hover:text-pink-300 flex items-center gap-1 cursor-pointer"
                            >
                              {isAnswerRevealed ? "Hide Full Model Answer" : "Reveal Detailed Model Answer →"}
                            </button>

                            {isAnswerRevealed && (
                              <div className="p-4 rounded-xl bg-pink-950/20 border border-pink-500/20 text-xs space-y-2 animate-in fade-in">
                                {q.keyPointsExpected.length > 0 && (
                                  <div>
                                    <span className="text-[10px] font-bold uppercase text-pink-300 block mb-1">
                                      Structure / Scoring Points:
                                    </span>
                                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-zinc-300">
                                      {q.keyPointsExpected.map((kp, kIdx) => (
                                        <li key={kIdx}>{kp}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                <div className="pt-2 border-t border-white/5">
                                  <span className="text-[10px] font-bold uppercase text-emerald-400 block mb-1">
                                    Comprehensive Model Answer:
                                  </span>
                                  <p className="text-zinc-200 leading-relaxed whitespace-pre-wrap">{q.modelAnswer}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* 4. True / False Questions */}
                      {(questionFilter === "all" || questionFilter === "true_false") && result.questions.trueFalse.map((q, idx) => {
                        const isAnswerRevealed = showAllAnswers || revealedAnswers[q.id];
                        const userChoice = userTfAnswers[q.id];

                        return (
                          <div key={q.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-white">
                                <strong className="text-amber-400">T/F {idx + 1}:</strong> {q.statement}
                              </span>
                            </div>

                            {/* Interactive True/False buttons */}
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSelectTF(q.id, true)}
                                className={cn(
                                  "px-4 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                                  userChoice === true
                                    ? (q.isTrue ? "bg-emerald-500/30 border-emerald-500 text-emerald-300" : "bg-rose-500/30 border-rose-500 text-rose-300")
                                    : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                                )}
                              >
                                True
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectTF(q.id, false)}
                                className={cn(
                                  "px-4 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                                  userChoice === false
                                    ? (!q.isTrue ? "bg-emerald-500/30 border-emerald-500 text-emerald-300" : "bg-rose-500/30 border-rose-500 text-rose-300")
                                    : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                                )}
                              >
                                False
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleAnswer(q.id)}
                                className="text-[11px] font-bold text-zinc-400 hover:text-white ml-auto cursor-pointer"
                              >
                                {isAnswerRevealed ? "Hide Explanation" : "Explain →"}
                              </button>
                            </div>

                            {isAnswerRevealed && (
                              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs space-y-1 animate-in fade-in">
                                <p className="font-bold text-white">
                                  Evaluation: <span className={q.isTrue ? "text-emerald-400" : "text-rose-400"}>{q.isTrue ? "TRUE" : "FALSE"}</span>
                                </p>
                                <p className="text-zinc-400 text-[11px]">{q.explanation}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Empty state placeholder */
              <div className="min-h-[360px] flex flex-col items-center justify-center text-center p-8 space-y-3 text-zinc-500">
                <BookOpen className="w-12 h-12 text-zinc-600" />
                <h4 className="text-sm font-bold text-white">Your AI Summaries & Study Pack will appear here</h4>
                <p className="text-xs text-zinc-400 max-w-md">
                  Paste any chapter, article, or lecture text on the left and click <strong>"Generate Summaries & Study Pack"</strong> to unlock Short, Detailed, TL;DR, Chapter Notes, Exam Sheets & Quizzes.
                </p>
              </div>
            )}
          </div>

          {/* Bottom Export & Utility Bar */}
          {result && (
            <div className="pt-4 border-t border-white/10 mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-zinc-400">
                <span className="font-semibold text-white">Topic: {result.metadata.topic}</span>
                <span>•</span>
                <span>{result.metadata.originalWordCount} words</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(formatAsMarkdown(result, showAllAnswers), "all-pack")}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === "all-pack" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy Full Study Pack</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload("markdown")}
                  className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-md shadow-purple-600/30"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .md</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
