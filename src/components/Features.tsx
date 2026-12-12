import { motion } from "motion/react";
import { Shield, Zap, Sparkles, Smartphone, Code, Terminal } from "lucide-react";
import { useTheme } from "./ThemeContext";
import { cn } from "@/src/lib/utils";

export function Features() {
  const { theme } = useTheme();

  const features = [
    {
      title: "Privacy First",
      description: "Unlike other tools, UtilityX Pro processes your files directly in your browser. Your data never touches our servers.",
      icon: Shield,
      color: "text-blue-500"
    },
    {
      title: "Blazing Speed",
      description: "Powered by WebAssembly and optimized algorithms for instant results without any cloud latency.",
      icon: Zap,
      color: "text-yellow-500"
    },
    {
      title: "AI Enhanced",
      description: "Leverage advanced Google Gemini AI for complex tasks like image analysis and text summarization.",
      icon: Sparkles,
      color: "text-purple-500"
    },
    {
      title: "Mobile Optimized",
      description: "A fully responsive experience that gives you desktop-class tools on your phone or tablet.",
      icon: Smartphone,
      color: "text-emerald-500"
    },
    {
      title: "Developer Ready",
      description: "Built by developers for developers. Clean outputs, easy copying, and syntax highlighting.",
      icon: Code,
      color: "text-orange-500"
    },
    {
      title: "Zero Account",
      description: "No sign-ups, no subscriptions, no tracking. Just professional tools available for everyone.",
      icon: Terminal,
      color: "text-pink-500"
    }
  ];

  return (
    <section id="features" className={cn(
      "py-24 transition-all",
      theme === "midnight" ? "bg-white/[0.02] border-y border-white/5" :
      theme === "glass" ? "bg-white/10 border-y border-white/20" :
      "bg-white border-y-8 border-black"
    )}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className={cn(
            "text-3xl md:text-5xl font-bold mb-6",
            theme === "brutalist" ? "text-black font-display uppercase italic underline underline-offset-8" : "text-white"
          )}>
            Designed for Excellence
          </h2>
          <p className={cn(
            "max-w-2xl mx-auto",
            theme === "brutalist" ? "text-black font-bold uppercase tracking-tight" : "text-zinc-400"
          )}>
            Everything you need for your digital workflow, under one roof. No compromises on security or performance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ 
                y: -8,
                transition: { duration: 0.3 }
              }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              viewport={{ once: true, margin: "-100px" }}
              className={cn(
                "p-10 transition-all group flex flex-col items-center text-center md:items-start md:text-left",
                theme === "midnight" ? "rounded-3xl bg-zinc-900/50 border border-white/5 hover:border-blue-500/30 hover:bg-zinc-900 shadow-2xl" :
                theme === "glass" ? "rounded-[2.5rem] bg-white/30 border border-white/40 hover:bg-white/50 backdrop-blur-md shadow-lg" :
                "bg-white border-4 border-black shadow-[12px_12px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[16px_16px_0px_0px_#000]"
              )}
            >
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 group-hover:rotate-3",
                theme === "midnight" ? "bg-white/5" :
                theme === "glass" ? "bg-pink-500/10" :
                "bg-yellow-400 border-2 border-black"
              )}>
                <f.icon className={cn(
                  "w-8 h-8", 
                  theme === "brutalist" ? "text-black" : (theme === "glass" ? "text-pink-600" : f.color)
                )} />
              </div>
              <h3 className={cn(
                "text-2xl font-bold mb-4 tracking-tight",
                theme === "brutalist" ? "text-black uppercase font-display" : "text-white"
              )}>
                {f.title}
              </h3>
              <p className={cn(
                "text-base leading-relaxed grow",
                theme === "brutalist" ? "text-black font-medium" : "text-zinc-400"
              )}>
                {f.description}
              </p>
              <div className={cn(
                "mt-8 w-12 h-1 rounded-full opacity-20",
                theme === "midnight" ? "bg-blue-500" : theme === "glass" ? "bg-pink-500" : "bg-black"
              )} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
