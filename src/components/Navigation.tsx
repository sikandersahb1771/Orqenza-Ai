import { motion, AnimatePresence, useScroll, useSpring } from "motion/react";
import { useState, useEffect } from "react";
import { 
  Zap, 
  Menu,
  X,
  ChevronRight,
  Volume2,
  VolumeX,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import { useTheme } from "./ThemeContext";
import { useSound } from "./SoundContext";

interface NavigationProps {
  activePage?: "tools" | "socialgrow";
  onNavigate?: (page: "tools" | "socialgrow") => void;
}

export function Navigation({ activePage = "tools", onNavigate }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme } = useTheme();
  const { enabled: soundEnabled, setEnabled: setSoundEnabled, play } = useSound();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const handleNavigate = (page: "tools" | "socialgrow", targetHash?: string) => {
    play('click');
    if (onNavigate) {
      onNavigate(page);
    }
    if (targetHash) {
      window.location.hash = targetHash;
    } else {
      window.location.hash = page === "socialgrow" ? "socialgrow" : "tools";
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
      scrolled 
        ? (theme === "midnight" ? "bg-black/80 border-b border-white/10 backdrop-blur-xl py-2" :
           theme === "glass" ? "bg-white/40 border-b border-white/30 backdrop-blur-2xl py-2" :
           "bg-white border-b-8 border-black py-2")
        : "bg-transparent py-6"
    )}>
      {/* Scroll Progress Bar */}
      <motion.div
        className={cn(
          "absolute bottom-0 left-0 right-0 h-1 origin-left z-[60]",
          theme === "midnight" ? "bg-blue-600" : theme === "glass" ? "bg-pink-500" : "bg-black"
        )}
        style={{ scaleX }}
      />

      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => handleNavigate("tools")}
        >
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:rotate-12",
            theme === "midnight" ? "bg-pink-600 shadow-[0_0_20px_rgba(236,72,153,0.4)]" :
            theme === "glass" ? "bg-pink-500 shadow-lg shadow-pink-500/20" :
            "bg-yellow-400 border-2 border-black"
          )}>
            <Zap className={cn("w-6 h-6 fill-white", theme === "brutalist" && "text-black fill-black")} />
          </div>
          <span className={cn(
            "font-bold text-2xl tracking-tighter",
            theme === "brutalist" ? "text-black uppercase italic" : "text-white"
          )}>
            Orqenza-<span className={theme === "brutalist" ? "text-black" : "text-pink-400"}>Ai</span>
          </span>
        </motion.div>

        <div className="hidden md:flex items-center gap-10">
          <div className="flex items-center gap-8">
            <motion.button
              onClick={() => handleNavigate("socialgrow", "socialgrow")}
              whileHover={{ y: -2 }}
              className={cn(
                "text-sm font-black uppercase tracking-wider transition-all flex items-center gap-1.5 px-4 py-1.5 rounded-full cursor-pointer shadow-md",
                activePage === "socialgrow"
                  ? (theme === "midnight" ? "bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white shadow-pink-500/40 ring-2 ring-pink-500" :
                     theme === "glass" ? "bg-pink-600 text-white shadow-pink-500/30 ring-2 ring-pink-300" :
                     "bg-black text-yellow-400 border-2 border-black")
                  : (theme === "midnight" ? "bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-300 border border-pink-500/30 hover:text-white hover:border-pink-500/50" :
                     theme === "glass" ? "bg-pink-100 text-pink-600 border border-pink-200 hover:bg-pink-200" :
                     "bg-yellow-400 text-black border-2 border-black hover:bg-yellow-300")
              )}
            >
              <Zap className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
              <span>AI Growth Doctor</span>
            </motion.button>

            <motion.button
              onClick={() => handleNavigate("tools", "tools")}
              whileHover={{ y: -2 }}
              className={cn(
                "text-sm font-bold uppercase tracking-widest transition-colors cursor-pointer",
                activePage === "tools"
                  ? (theme === "midnight" ? "text-white underline underline-offset-8 decoration-pink-500 decoration-2" :
                     theme === "glass" ? "text-pink-600 underline underline-offset-8 decoration-pink-500 decoration-2" :
                     "text-black underline underline-offset-8 font-black")
                  : (theme === "midnight" ? "text-zinc-400 hover:text-white" :
                     theme === "glass" ? "text-zinc-600 hover:text-pink-600" :
                     "text-black hover:underline underline-offset-4")
              )}
            >
              Utilities
            </motion.button>

            {['Features', 'About'].map((item, i) => (
              <motion.button
                key={item}
                onClick={() => handleNavigate("tools", item.toLowerCase())}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -2 }}
                className={cn(
                  "text-sm font-bold uppercase tracking-widest transition-colors cursor-pointer",
                  theme === "midnight" ? "text-zinc-400 hover:text-white" :
                  theme === "glass" ? "text-zinc-600 hover:text-pink-600" :
                  "text-black hover:underline underline-offset-4"
                )}
              >
                {item}
              </motion.button>
            ))}
          </div>
          
          <div className="flex items-center gap-6 ml-6 pl-6 border-l border-white/10">
            <button
              onClick={() => {
                const newState = !soundEnabled;
                setSoundEnabled(newState);
                if (newState) {
                  // Small delay to ensure state is set if needed, though useSound uses closure
                  setTimeout(() => {
                    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                    const oscillator = audioCtx.createOscillator();
                    const gainNode = audioCtx.createGain();
                    oscillator.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                    oscillator.start();
                    oscillator.stop(audioCtx.currentTime + 0.1);
                  }, 50);
                }
              }}
              className={cn(
                "p-2 rounded-full transition-all",
                theme === "midnight" ? "text-zinc-500 hover:text-white bg-white/5" :
                theme === "glass" ? "text-zinc-600 hover:text-pink-600 bg-white/50" :
                "text-black border-2 border-black bg-white hover:bg-yellow-400"
              )}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <ThemeToggle />
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                window.dispatchEvent(new Event("open-security-settings"));
              }}
              className={cn(
                "px-5 py-2.5 text-sm font-black transition-all flex items-center gap-2 cursor-pointer",
                theme === "midnight" ? "bg-emerald-600 text-white rounded-full hover:bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]" :
                theme === "glass" ? "bg-emerald-600 text-white rounded-full hover:bg-emerald-700 shadow-xl shadow-emerald-500/20" :
                "bg-yellow-400 text-black border-2 border-black hover:translate-x-1 hover:translate-y-1 shadow-[4px_4px_0px_0px_#000]"
              )}
            >
              <ShieldCheck className="w-4 h-4" />
              Security
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        <div className="flex items-center gap-4 md:hidden">
          <ThemeToggle />
          <button 
            className={cn("p-2 transition-transform active:scale-90", theme === "brutalist" ? "text-black" : "text-white")}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "md:hidden absolute top-full left-0 right-0 overflow-hidden transition-colors border-b",
              theme === "midnight" ? "bg-black/95 border-white/10 backdrop-blur-2xl shadow-2xl" :
              theme === "glass" ? "bg-white/95 border-white/30 backdrop-blur-2xl shadow-xl" :
              "bg-white border-black border-b-8"
            )}
          >
            <div className="flex flex-col p-8 gap-5">
              <motion.button
                onClick={() => handleNavigate("tools", "tools")}
                className={cn(
                  "text-left text-2xl font-bold uppercase tracking-tighter transition-all p-3 rounded-xl",
                  activePage === "tools"
                    ? (theme === "midnight" ? "bg-white/10 text-white" :
                       theme === "glass" ? "bg-pink-100 text-pink-600" :
                       "bg-yellow-400 text-black border-2 border-black font-black")
                    : (theme === "midnight" ? "text-zinc-400 hover:text-white" :
                       theme === "glass" ? "text-zinc-600 hover:text-pink-600" :
                       "text-black hover:bg-yellow-100")
                )}
              >
                🛠️ Tools & Utilities
              </motion.button>

              <motion.button
                onClick={() => handleNavigate("socialgrow", "socialgrow")}
                className={cn(
                  "text-left text-2xl font-black uppercase tracking-tighter transition-all p-3 rounded-xl flex items-center justify-between",
                  activePage === "socialgrow"
                    ? (theme === "midnight" ? "bg-gradient-to-r from-indigo-600 to-pink-600 text-white shadow-lg" :
                       theme === "glass" ? "bg-pink-600 text-white shadow-lg" :
                       "bg-black text-yellow-400 border-2 border-black")
                    : (theme === "midnight" ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20" :
                       theme === "glass" ? "bg-pink-50 text-pink-600 border border-pink-200" :
                       "bg-yellow-300 text-black border-2 border-black")
                )}
              >
                <span className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-pink-400" />
                  GrowthLens AI
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-pink-500 text-white font-bold">PRO</span>
              </motion.button>

              {['Features', 'About'].map((item, i) => (
                <motion.button
                  key={item}
                  onClick={() => handleNavigate("tools", item.toLowerCase())}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={cn(
                    "text-left text-2xl font-bold uppercase tracking-tighter transition-all p-3 rounded-xl",
                    theme === "midnight" ? "text-zinc-400 hover:text-white" :
                    theme === "glass" ? "text-zinc-600 hover:text-pink-600" :
                    "text-black hover:bg-yellow-100"
                  )}
                >
                  {item}
                </motion.button>
              ))}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                onClick={() => {
                  setIsOpen(false);
                  window.dispatchEvent(new Event("open-security-settings"));
                }}
                className={cn(
                  "mt-4 w-full py-5 text-lg font-black transition-all cursor-pointer flex items-center justify-center gap-2",
                  theme === "midnight" ? "bg-emerald-600 text-white rounded-2xl hover:bg-emerald-500" :
                  theme === "glass" ? "bg-emerald-600 text-white rounded-3xl shadow-xl" :
                  "bg-yellow-400 text-black border-4 border-black"
                )}
              >
                <ShieldCheck className="w-5 h-5" />
                Security & Privacy Status
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
