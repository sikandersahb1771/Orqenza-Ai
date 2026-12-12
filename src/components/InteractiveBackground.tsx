import { motion, useSpring, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState, useRef } from "react";
import { useTheme } from "./ThemeContext";
import { cn } from "@/src/lib/utils";

export function InteractiveBackground() {
  const { theme } = useTheme();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Smooth out the mouse movement
  const springConfig = { damping: 30, stiffness: 100 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Parallax effects
  const bgX = useTransform(smoothX, [0, dimensions.width], [-20, 20]);
  const bgY = useTransform(smoothY, [0, dimensions.height], [-20, 20]);

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, [mouseX, mouseY]);

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      {/* Dynamic Aura */}
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        className={cn(
          "absolute w-[600px] h-[600px] rounded-full blur-[120px] transition-colors duration-1000",
          theme === "midnight" ? "bg-blue-600/30" : 
          theme === "glass" ? "bg-pink-400/40" :
          "bg-white/40"
        )}
      />

      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          translateX: "-30%",
          translateY: "-30%",
        }}
        transition={{ delay: 0.1 }}
        className={cn(
          "absolute w-[400px] h-[400px] rounded-full blur-[100px] transition-colors duration-1000",
          theme === "midnight" ? "bg-purple-600/20" : 
          theme === "glass" ? "bg-cyan-400/30" :
          "bg-yellow-400/30"
        )}
      />

      {/* Floating Elements / Particles */}
      {theme !== "brutalist" && Array.from({ length: 15 }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -20, 0],
            x: [0, 10, 0],
            rotate: [0, 10, 0],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 5 + i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.5,
          }}
          style={{
            left: `${(i * 7) % 100}%`,
            top: `${(i * 13) % 100}%`,
            scale: 0.5 + Math.random(),
          }}
          className={cn(
            "absolute w-2 h-2 rounded-full blur-sm",
            theme === "midnight" ? "bg-blue-400/20" : "bg-pink-400/30"
          )}
        />
      ))}

      {/* Grid Overlay for Brutalist */}
      {theme === "brutalist" && (
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ 
            backgroundImage: "radial-gradient(circle, #000 1px, transparent 1px)",
            backgroundSize: "40px 40px" 
          }} />
          <motion.div 
            style={{ x: bgX, y: bgY }}
            className="absolute inset-0 border-[20px] border-black opacity-20" 
          />
        </div>
      )}

      {/* Modern Mesh Gradient for Glass Theme */}
      {theme === "glass" && (
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 opacity-40 bg-[radial-gradient(at_top_right,var(--color-pink-200),transparent),radial-gradient(at_bottom_left,var(--color-blue-200),transparent)]"
        />
      )}

    </div>
  );
}
