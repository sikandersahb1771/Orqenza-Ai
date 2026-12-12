import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, AlertTriangle, Info, XCircle, X, ExternalLink } from "lucide-react";
import { useTheme } from "./ThemeContext";
import { useSound } from "./SoundContext";
import { cn } from "@/src/lib/utils";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number; // ms
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, "id">) => string;
  removeToast: (id: string) => void;
  toast: {
    success: (title: string, message?: string, options?: Partial<Omit<ToastItem, "id" | "type" | "title" | "message">>) => string;
    error: (title: string, message?: string, options?: Partial<Omit<ToastItem, "id" | "type" | "title" | "message">>) => string;
    info: (title: string, message?: string, options?: Partial<Omit<ToastItem, "id" | "type" | "title" | "message">>) => string;
    warning: (title: string, message?: string, options?: Partial<Omit<ToastItem, "id" | "type" | "title" | "message">>) => string;
  };
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const { theme } = useTheme();
  const { play } = useSound();

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toastData: Omit<ToastItem, "id">) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastItem = {
        id,
        duration: 5000,
        ...toastData,
      };

      setToasts((prev) => [newToast, ...prev].slice(0, 5)); // Keep max 5 visible

      if (toastData.type === "error") {
        play("error");
      } else if (toastData.type === "success") {
        play("success");
      } else {
        play("click");
      }

      return id;
    },
    [play]
  );

  const toastHelpers = {
    success: useCallback(
      (title: string, message?: string, options?: Partial<Omit<ToastItem, "id" | "type" | "title" | "message">>) =>
        addToast({ type: "success", title, message, ...options }),
      [addToast]
    ),
    error: useCallback(
      (title: string, message?: string, options?: Partial<Omit<ToastItem, "id" | "type" | "title" | "message">>) =>
        addToast({ type: "error", title, message, ...options }),
      [addToast]
    ),
    info: useCallback(
      (title: string, message?: string, options?: Partial<Omit<ToastItem, "id" | "type" | "title" | "message">>) =>
        addToast({ type: "info", title, message, ...options }),
      [addToast]
    ),
    warning: useCallback(
      (title: string, message?: string, options?: Partial<Omit<ToastItem, "id" | "type" | "title" | "message">>) =>
        addToast({ type: "warning", title, message, ...options }),
      [addToast]
    ),
  };

  // Listen to custom window toast dispatches
  useEffect(() => {
    const handleCustomToast = (e: Event) => {
      const customEvent = e as CustomEvent<Omit<ToastItem, "id">>;
      if (customEvent.detail) {
        addToast(customEvent.detail);
      }
    };

    window.addEventListener("app-toast", handleCustomToast);
    return () => window.removeEventListener("app-toast", handleCustomToast);
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, toast: toastHelpers }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} theme={theme} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

function ToastContainer({
  toasts,
  removeToast,
  theme,
}: {
  toasts: ToastItem[];
  removeToast: (id: string) => void;
  theme: string;
}) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-5 right-5 z-[200] flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} theme={theme} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastCard({
  toast,
  onClose,
  theme,
}: {
  key?: string;
  toast: ToastItem;
  onClose: () => void;
  theme: string;
}) {
  const duration = toast.duration ?? 5000;

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const getIcon = () => {
    switch (toast.type) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />;
      case "error":
        return <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />;
      case "info":
      default:
        return <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />;
    }
  };

  const getCardStyle = () => {
    if (theme === "brutalist") {
      return "bg-white border-4 border-black text-black shadow-[6px_6px_0px_0px_#000]";
    }
    if (theme === "glass") {
      return "bg-white/90 border border-white/60 backdrop-blur-2xl text-zinc-900 shadow-xl shadow-black/10 rounded-2xl";
    }
    return "bg-zinc-900/95 border border-zinc-800 backdrop-blur-xl text-white shadow-2xl rounded-2xl";
  };

  const getAccentBg = () => {
    switch (toast.type) {
      case "success":
        return "bg-emerald-500/10 border-emerald-500/20";
      case "error":
        return "bg-rose-500/10 border-rose-500/20";
      case "warning":
        return "bg-amber-500/10 border-amber-500/20";
      case "info":
      default:
        return "bg-sky-500/10 border-sky-500/20";
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.9, x: 20 }}
      animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.85, x: 50, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className={cn(
        "pointer-events-auto relative overflow-hidden p-4 flex gap-3 items-start w-full group",
        getCardStyle()
      )}
    >
      <div className={cn("p-2 rounded-xl border flex items-center justify-center shrink-0", getAccentBg())}>
        {getIcon()}
      </div>

      <div className="flex-1 min-w-0 pr-2">
        <h4 className="text-xs font-black tracking-tight leading-snug break-words">
          {toast.title}
        </h4>
        {toast.message && (
          <p className="text-[11px] opacity-80 mt-1 leading-relaxed font-mono break-words whitespace-pre-wrap">
            {toast.message}
          </p>
        )}

        {toast.action && (
          <button
            onClick={() => {
              toast.action?.onClick();
              onClose();
            }}
            className="mt-2 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 text-rose-500 hover:text-rose-400 underline cursor-pointer"
          >
            {toast.action.label}
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>

      <button
        onClick={onClose}
        className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 opacity-60 hover:opacity-100 transition-all cursor-pointer shrink-0"
        aria-label="Dismiss toast"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Auto-dismiss timer progress bar */}
      {duration > 0 && (
        <motion.div
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: duration / 1000, ease: "linear" }}
          className={cn(
            "absolute bottom-0 left-0 right-0 h-1 origin-left",
            toast.type === "success" ? "bg-emerald-500" :
            toast.type === "error" ? "bg-rose-500" :
            toast.type === "warning" ? "bg-amber-500" :
            "bg-sky-500"
          )}
        />
      )}
    </motion.div>
  );
}
