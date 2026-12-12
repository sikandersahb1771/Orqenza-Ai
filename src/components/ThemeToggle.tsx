import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { Palette, Sparkles, Zap, Box } from "lucide-react";
import { useTheme, Theme } from "./ThemeContext";
import { cn } from "@/src/lib/utils";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const themes: { id: Theme; name: string; icon: any; color: string }[] = [
    { id: "midnight", name: "Midnight Pro", icon: Zap, color: "text-blue-500" },
    { id: "glass", name: "Frosty Glass", icon: Sparkles, color: "text-pink-500" },
    { id: "brutalist", name: "Neo Brutalist", icon: Box, color: "text-yellow-500" },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface border border-border hover:surface-hover transition-all"
        title="Change Theme"
      >
        <Palette className="w-5 h-5" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-2 w-56 z-50 p-2 rounded-2xl bg-zinc-900 border border-white/10 shadow-2xl backdrop-blur-xl"
            >
              <div className="px-3 py-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                Interface Style
              </div>
              <div className="flex flex-col gap-1">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTheme(t.id);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                      theme === t.id 
                        ? "bg-white/10 text-white" 
                        : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn("p-1.5 rounded-lg bg-surface border border-border group-hover:scale-110 transition-transform", t.color)}>
                        <t.icon className="w-4 h-4" />
                      </div>
                      {t.name}
                    </div>
                    {theme === t.id && (
                      <div className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
