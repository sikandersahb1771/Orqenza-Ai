import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Code, Copy, Monitor, CheckCircle2, HelpCircle, Loader2, Maximize2, Minimize2 } from "lucide-react";
import { useTheme } from "../ThemeContext";
import { useSound } from "../SoundContext";
import { cn } from "@/src/lib/utils";
import { generateText } from "@/src/lib/gemini";

const QUICK_PROMPTS = [
  { label: "Neon Digital Clock", icon: "⏰", prompt: "A gorgeous glowing digital clock with a clean modern layout, 12/24 hour toggle, active ticking sound effect in Web Audio API, and ambient responsive background." },
  { label: "Pomodoro Focus Timer", icon: "⏳", prompt: "A modular Pomodoro Timer with interactive start/pause/reset buttons, custom session length selectors, visual progress rings, and elegant ticking animations." },
  { label: "Glassmorphic Calculator", icon: "🧮", prompt: "A sleek glassmorphic math calculator with real key press listener triggers, calculation history tracking log, high contrast display, and sound feedback." },
  { label: "Palette Copier Generator", icon: "🎨", prompt: "A random gradient color palette generator with dynamic locking controls, clean card grid designs, and rapid click-to-copy hex triggers." },
  { label: "Password Strength Gauge", icon: "🔑", prompt: "A secure random password generator with interactive strength bars, copy buttons, length sliders, and checkbox selectors for numbers/symbols." }
];

export default function CodeFormatter() {
  const { theme } = useTheme();
  const { play } = useSound();
  const [promptInput, setPromptInput] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Default initial code draft
  useEffect(() => {
    const demoHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      color: #f8fafc;
      font-family: 'Inter', system-ui, sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0;
      padding: 20px;
    }
    .card-pulsing {
      box-shadow: 0 0 50px rgba(99, 102, 241, 0.15);
    }
  </style>
</head>
<body>
  <div class="card-pulsing bg-white/5 border border-white/10 p-8 rounded-[2.5rem] max-w-sm w-full text-center backdrop-blur-md">
    <div class="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/30">
      <span class="text-3xl text-white">⚡</span>
    </div>
    <h2 class="text-2xl font-black mb-3 tracking-tight">AI Sandbox Live</h2>
    <p class="text-zinc-400 text-sm leading-relaxed mb-6">
      Type a custom prompt above like "<em>A stop watch with stop/lap timers</em>" or select a checklist prompt, and click generate to design a real web feature instantly!
    </p>
    <div class="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 py-1.5 px-4 rounded-full inline-block font-bold">
      Everything runs in real-time
    </div>
  </div>
</body>
</html>`;
    setCode(demoHTML);
  }, []);

  const cleanGeneratedCode = (rawResponse: string): string => {
    let clean = rawResponse.trim();
    // Strip markdown wrappers if returned by the model
    if (clean.startsWith("```html")) {
      clean = clean.replace(/^```html\s*/i, "");
    } else if (clean.startsWith("```xml")) {
      clean = clean.replace(/^```xml\s*/i, "");
    } else if (clean.startsWith("```yaml")) {
      clean = clean.replace(/^```yaml\s*/i, "");
    } else if (clean.startsWith("```")) {
      clean = clean.replace(/^```\w*\s*/i, "");
    }
    if (clean.endsWith("```")) {
      clean = clean.slice(0, -3);
    }
    return clean.trim();
  };

  const handleGenerate = async (customPrompt?: string) => {
    const activePrompt = customPrompt || promptInput;
    if (!activePrompt.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    play("whoosh");

    try {
      const gptPrompt = `You are an expert front-end sandbox engineer. Generate a fully interactive, completely self-contained HTML component page representing the prompt: "${activePrompt}".

Must-follow blueprint rules:
1. Return a SINGLE unified index.html block. Do not use external files.
2. Integrate Tailwind CSS with this script tag in your head: <script src="https://cdn.tailwindcss.com"></script>
3. Use premium UI design principles: beautiful colors, clear typography, cards with rounded corners, modern input fields, smooth CSS layout transitions, hover shadows/scales, and active feedback controls.
4. Integrate COMPLETE, clean, well-commented JavaScript functionality using embedded <script></script> tags, handling DOM listeners, custom states, math, clocks, timer intervals, or interactive resets inside the sandbox securely.
5. You can load Lucide icons if desired with <script src="https://unpkg.com/lucide@latest"></script> and trigger "lucide.createIcons()" in your script initialization block.
6. Crucial: Return ONLY the clean HTML raw layout. Do not include markdown code block wrapping (eg. no \`\`\`html) or conversational introductions/summaries. Just return pure, production-ready HTML code starting with <!DOCTYPE html>.`;

      const generated = await generateText(gptPrompt);
      if (!generated) {
        throw new Error("Received empty code generation from Gemini.");
      }
      
      const refinedCode = cleanGeneratedCode(generated);
      setCode(refinedCode);
      play("success");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate AI code. Please verify server status.");
      play("error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    play("click");
    setTimeout(() => setCopied(false), 2000);
  };

  // Safe manual editing handler
  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value);
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto">
      {/* AI Prompt Input Bar */}
      <div className={cn(
        "p-6 rounded-3xl border transition-all",
        theme === "midnight" ? "bg-zinc-950/80 border-white/5 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]" :
        theme === "glass" ? "bg-white/40 border-white/30 backdrop-blur-xl shadow-xl" :
        "bg-white border-4 border-black rounded-none shadow-[8px_8px_0px_0px_#000]"
      )}>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse fill-amber-500/20" />
            <h4 className={cn(
              "text-xs font-black uppercase tracking-widest",
              theme === "brutalist" ? "text-black" : "text-white"
            )}>Instant Prompt Component Generator</h4>
          </div>
          <div className="flex gap-3 flex-col sm:flex-row">
            <input 
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="What do you want to build? (e.g. A gorgeous music speed calculator, dark stopwatch, neon task board...)"
              className={cn(
                "flex-grow px-5 py-4 focus:outline-none transition-all font-medium text-sm",
                theme === "midnight" ? "bg-white/5 hover:bg-white/10 focus:bg-white/10 text-white rounded-2xl border border-white/10" :
                theme === "glass" ? "bg-white/60 text-zinc-800 rounded-3xl border border-white/40" :
                "border-4 border-black bg-white focus:translate-x-1 focus:translate-y-1 shadow-[4px_4px_0px_0px_#000] rounded-none focus:shadow-none font-bold"
              )}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading) {
                  handleGenerate();
                }
              }}
            />
            <button
              onClick={() => handleGenerate()}
              disabled={loading || !promptInput.trim()}
              className={cn(
                "py-4 px-8 font-black flex items-center justify-center gap-2 transition-all relative overflow-hidden text-sm self-stretch",
                theme === "midnight" ? "bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-lg shadow-blue-500/20 cursor-pointer" :
                theme === "glass" ? "bg-pink-600 hover:bg-pink-700 text-white rounded-[1.5rem] shadow-lg shadow-pink-500/20 cursor-pointer" :
                "bg-yellow-400 text-black border-4 border-black hover:translate-x-1 hover:translate-y-1 shadow-[6px_6px_0px_0px_#000] font-black cursor-pointer rounded-none"
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-white" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white shrink-0 fill-current" />
                  Design Pro
                </>
              )}
            </button>
          </div>

          {/* Quick Ideas Shortcuts */}
          <div className="mt-2">
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-widest block mb-2 opacity-60",
              theme === "brutalist" ? "text-black" : "text-zinc-400"
            )}>Click clean templates to start:</span>
            <div className="flex flex-wrap gap-2.5">
              {QUICK_PROMPTS.map((qp, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setPromptInput(qp.prompt);
                    handleGenerate(qp.prompt);
                  }}
                  disabled={loading}
                  className={cn(
                    "text-xs font-bold px-3 py-1.5 transition-all flex items-center gap-1.5 cursor-pointer",
                    theme === "midnight" ? "bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-300 rounded-xl" :
                    theme === "glass" ? "bg-white/30 border border-white/40 text-zinc-700 hover:bg-white/60 rounded-2xl" :
                    "border-2 border-black bg-white hover:bg-yellow-100 text-black"
                  )}
                >
                  <span>{qp.icon}</span>
                  {qp.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Split Code Editor (Left) & Live Preview (Right) */}
      <div className={cn(
        "grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch",
        fullScreen ? "fixed inset-0 z-50 p-6 bg-black/95 overflow-hidden animate-in fade-in" : ""
      )}>
        
        {/* Code View / Manual Editor Column */}
        <div className="flex flex-col gap-3 min-h-[500px]">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
              <Code className="w-4 h-4 text-indigo-400" />
              <span className={cn("text-xs font-bold uppercase tracking-widest", theme === "brutalist" ? "text-black" : "text-zinc-400")}>
                Dynamic Script / Code Editor
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleCopy}
                className={cn(
                  "text-[11px] font-bold uppercase tracking-widest flex items-center gap-1 transition-all cursor-pointer",
                  theme === "midnight" ? "text-blue-400 hover:text-white" :
                  theme === "glass" ? "text-pink-600 hover:text-pink-700" :
                  "text-black hover:text-zinc-600 font-extrabold"
                )}
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy Code"}
              </button>
            </div>
          </div>

          <div className={cn(
            "relative border w-full flex-grow flex flex-col overflow-hidden transition-all",
            theme === "midnight" ? "bg-black/80 border-white/5 rounded-3xl" :
            theme === "glass" ? "bg-white/20 border-white/30 rounded-[2.5rem]" :
            "border-4 border-black bg-white shadow-[4px_4px_0px_0px_#000]"
          )}>
            <div className={cn(
              "px-6 py-2 border-b text-[10px] font-mono select-none flex justify-between items-center opacity-70",
              theme === "midnight" ? "border-white/5" : "border-black/5"
            )}>
              <span>HTML5 + Embedded Tailwind CSS CDN</span>
              <span>Rich Text (Editable)</span>
            </div>
            <textarea
              value={code}
              onChange={handleEditorChange}
              spellCheck={false}
              className={cn(
                "w-full flex-grow p-6 font-mono text-xs leading-relaxed resize-none focus:outline-none overflow-y-auto min-h-[400px]",
                theme === "midnight" ? "bg-transparent text-emerald-400 placeholder-zinc-700" :
                theme === "glass" ? "bg-transparent text-zinc-900 placeholder-zinc-500" :
                "bg-transparent text-black placeholder-zinc-400 font-bold"
              )}
            />
          </div>
        </div>

        {/* Live Interactive Sandbox Preview Column */}
        <div className="flex flex-col gap-3 min-h-[500px]">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
              <Monitor className="w-4 h-4 text-rose-400" />
              <span className={cn("text-xs font-bold uppercase tracking-widest", theme === "brutalist" ? "text-black" : "text-zinc-400")}>
                Live Sandbox Render
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              {fullScreen ? (
                <button
                  onClick={() => setFullScreen(false)}
                  className="p-1 px-3 text-xs font-bold bg-white/10 hover:bg-white/20 text-white rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Minimize2 className="w-3 h-3" />
                  Exit Fullscreen
                </button>
              ) : (
                <button
                  onClick={() => setFullScreen(true)}
                  className={cn(
                    "p-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider",
                    theme === "midnight" ? "text-zinc-400 hover:text-white hover:bg-white/5" : "text-zinc-600 hover:bg-black/5"
                  )}
                  title="Expand to Fullscreen Sandbox"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Fullscreen
                </button>
              )}
            </div>
          </div>

          <div className={cn(
            "relative border w-full flex-grow rounded-3xl overflow-hidden transition-all flex flex-col group min-h-[400px]",
            theme === "midnight" ? "bg-zinc-900 border-white/5 shadow-2xl" :
            theme === "glass" ? "bg-white/40 border-white/50 backdrop-blur-md shadow-lg" :
            "border-4 border-black bg-white rounded-none shadow-[4px_4px_0px_0px_#000]"
          )}>
            {/* Real IFrame live output renderer */}
            <iframe
              ref={iframeRef}
              srcDoc={code}
              sandbox="allow-scripts allow-downloads"
              className="w-full flex-grow bg-white"
              title="AI Sandbox Terminal output"
            />
          </div>
        </div>

      </div>

      {/* Syntax Error Visualizer Panel */}
      {errorMsg && (
        <div className={cn(
          "p-4 rounded-2xl flex items-start gap-3 transition-all border animate-in slide-in-from-top-2 duration-300",
          theme === "midnight" ? "bg-red-500/10 text-red-400 border-red-500/20" :
          theme === "glass" ? "bg-red-50/70 border-red-200/50 text-red-800" :
          "bg-red-400 text-black border-4 border-black"
        )}>
          <HelpCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold text-xs uppercase tracking-widest block mb-0.5">Sandbox Error</span>
            <p className="text-sm opacity-90 font-mono text-left">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Extra helper notice */}
      <div className="text-center opacity-60">
        <p className="text-xs font-bold tracking-wide italic leading-normal">
          AI Instant Sandbox compiles your widgets entirely sandboxed in client-side Memory. Paste, edit, and click with pristine sound and rapid instant generation.
        </p>
      </div>
    </div>
  );
}
