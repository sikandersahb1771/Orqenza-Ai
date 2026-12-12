import React, { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import {
  Bot,
  User,
  Send,
  Sparkles
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { GrowthLensScanResult } from "@/src/types/growthlens";

interface Message {
  id: string;
  sender: "ai" | "user";
  text: string;
  structure?: {
    problem?: string;
    reason?: string;
    solution?: string;
  };
  timestamp: string;
}

interface GrowthLensAssistantChatProps {
  scanResult: GrowthLensScanResult;
}

export const GrowthLensAssistantChat: React.FC<GrowthLensAssistantChatProps> = ({
  scanResult
}) => {
  const { theme } = useTheme();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg-1",
      sender: "ai",
      text: `Hello ${scanResult.displayName}! I am your AI Growth Doctor for ${scanResult.platform}. I have analyzed your recent public signals. What questions do you have about your views, retention, or follower conversion?`,
      timestamp: "Just now"
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickQuestions = [
    "Why are my views low?",
    "What should I post today?",
    "Why am I not getting followers?",
    "What should I fix first?",
    "Which content works best?",
    "Why did this post fail?"
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: text.trim(),
      timestamp: "Just now"
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText("");
    setIsTyping(true);

    setTimeout(() => {
      const lower = text.toLowerCase();
      let responseStruct: Message["structure"] = {};
      let fallbackText = "";

      if (lower.includes("view") || lower.includes("reach") || lower.includes("low")) {
        responseStruct = {
          problem: "0–3 Second Video Drop-Off",
          reason: "The algorithm pushes your video to 200–500 test viewers, but a slow opening greeting causes viewers to swipe away in the first 2 seconds.",
          solution: "Cut your introduction. Start directly with the punchline, an eye-level text hook, or a bold problem."
        };
      } else if (lower.includes("post today") || lower.includes("idea") || lower.includes("topic")) {
        responseStruct = {
          problem: "Topic Selection Paralysis",
          reason: `Your best engagement comes from '${scanResult.contentDNA.bestTopics[0]}'.`,
          solution: `Post a 30-second video today using the hook: "${scanResult.contentIdeas[0].suggestedHook}". End with a comment debate question.`
        };
      } else if (lower.includes("follower") || lower.includes("conversion") || lower.includes("profile")) {
        responseStruct = {
          problem: "Profile Visit → Follow Leak",
          reason: "Viewers click on your username after watching a video, but bounce because your bio doesn't clearly explain what value they will get tomorrow.",
          solution: "Rewrite your bio using: Who you help + What you teach + 3 Pinned best videos."
        };
      } else if (lower.includes("fix first") || lower.includes("priority")) {
        responseStruct = {
          problem: scanResult.biggestProblem.title,
          reason: scanResult.biggestProblem.why,
          solution: scanResult.biggestProblem.whatToDoFirst
        };
      } else {
        responseStruct = {
          problem: "Algorithmic Indexing & Retention",
          reason: `On ${scanResult.platform}, consistent 24-38 second video pacing in ${scanResult.category} yields the highest algorithmic recommendation score.`,
          solution: "Follow your 7-Day Sprint: Focus strictly on strong hooks, fast visual cuts every 2.5s, and a clear follow CTA."
        };
      }

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: fallbackText,
        structure: responseStruct,
        timestamp: "Just now"
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-black uppercase mb-3">
          <Bot className="w-3.5 h-3.5" />
          <span>AI Growth Doctor Assistant</span>
        </div>
        <h3 className={cn(
          "text-2xl sm:text-3xl font-black tracking-tight",
          theme === "brutalist" ? "text-black uppercase" : "text-white"
        )}>
          💬 Ask Your Growth Doctor
        </h3>
        <p className="text-xs sm:text-sm text-zinc-400 font-medium mt-1">
          Ask specific questions regarding your {scanResult.platform} account diagnosis. Answers follow a strict <b>Problem → Reason → Solution</b> framework.
        </p>
      </div>

      {/* Quick Question Chips */}
      <div className="flex flex-wrap gap-2">
        {quickQuestions.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5",
              theme === "midnight" ? "bg-white/5 border-white/10 text-zinc-300 hover:bg-pink-500/20 hover:text-pink-300 hover:border-pink-500/30" :
              theme === "glass" ? "bg-white border-zinc-200 text-zinc-800 hover:bg-pink-50 hover:text-pink-600" :
              "bg-yellow-100 border-2 border-black text-black hover:bg-yellow-200 font-black"
            )}
          >
            <Sparkles className="w-3 h-3 text-pink-400" />
            <span>{q}</span>
          </button>
        ))}
      </div>

      {/* Chat Window Container */}
      <div className={cn(
        "p-6 rounded-[2.5rem] border shadow-2xl flex flex-col h-[520px] justify-between",
        theme === "midnight" ? "bg-zinc-950/80 border-white/10" :
        theme === "glass" ? "bg-white/80 border-white/60 backdrop-blur-xl" :
        "bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000]"
      )}>
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map((m) => {
            const isAI = m.sender === "ai";
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn("flex gap-3", isAI ? "justify-start" : "justify-end")}
              >
                {isAI && (
                  <div className="w-8 h-8 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center font-bold shrink-0 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={cn(
                  "p-4 rounded-2xl max-w-[85%] text-xs font-medium leading-relaxed border",
                  isAI
                    ? (theme === "midnight" ? "bg-white/5 border-white/10 text-zinc-200" :
                       theme === "glass" ? "bg-white border-zinc-200 text-zinc-900" :
                       "bg-yellow-50 border-2 border-black text-black")
                    : (theme === "midnight" ? "bg-pink-600 border-pink-500 text-white font-semibold" :
                       theme === "glass" ? "bg-pink-600 text-white font-semibold" :
                       "bg-black text-yellow-400 border-2 border-black font-black")
                )}>
                  {m.text && <p className="mb-2">{m.text}</p>}

                  {m.structure && (
                    <div className="space-y-3 pt-1">
                      {m.structure.problem && (
                        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300">
                          <b className="text-[10px] uppercase tracking-wider block text-rose-400">🔴 Problem:</b>
                          <span>{m.structure.problem}</span>
                        </div>
                      )}

                      {m.structure.reason && (
                        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300">
                          <b className="text-[10px] uppercase tracking-wider block text-amber-400">⚠️ Why It Happens:</b>
                          <span>{m.structure.reason}</span>
                        </div>
                      )}

                      {m.structure.solution && (
                        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold">
                          <b className="text-[10px] uppercase tracking-wider block text-emerald-400">✅ Solution:</b>
                          <span>{m.structure.solution}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {!isAI && (
                  <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </motion.div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Bot className="w-4 h-4 text-pink-400 animate-spin" />
              <span>AI Doctor is diagnosing...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="pt-4 border-t border-white/5 flex gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask your Growth Doctor a question..."
            className={cn(
              "flex-1 px-4 py-3 rounded-xl text-xs font-semibold outline-none border transition-all",
              theme === "midnight" ? "bg-black/50 border-white/10 text-white focus:border-pink-500" :
              theme === "glass" ? "bg-white border-zinc-200 text-zinc-900 focus:border-pink-500" :
              "bg-white border-2 border-black text-black font-bold"
            )}
          />
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
