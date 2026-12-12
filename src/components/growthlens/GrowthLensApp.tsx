import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bot,
  Calendar,
  Droplets,
  Instagram,
  LayoutDashboard,
  Lightbulb,
  Lock,
  RotateCcw,
  ShieldCheck,
  Video,
  Wand2,
  X,
  Youtube,
  Zap,
  ArrowLeft
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { useSound } from "../SoundContext";
import { useToast } from "../ToastContext";
import { SocialPlatform, GrowthLensScanResult } from "@/src/types/growthlens";
import { scanAccount } from "@/src/lib/growthlens-engine";
import { GrowthLensHeroScanner } from "./GrowthLensHeroScanner";
import { GrowthDiagnosisOverview } from "./GrowthDiagnosisOverview";
import { GrowthLeakDetector } from "./GrowthLeakDetector";
import { Top3ProblemsSection } from "./Top3ProblemsSection";
import { FixMyAccountTodayPlan } from "./FixMyAccountTodayPlan";
import { ContentIdeasAndDNA } from "./ContentIdeasAndDNA";
import { BeforeYouPostChecker } from "./BeforeYouPostChecker";
import { SevenDayGrowthPlan } from "./SevenDayGrowthPlan";
import { GrowthLensAssistantChat } from "./GrowthLensAssistantChat";

export type GrowthLensTab =
  | "diagnosis"
  | "fix"
  | "leak"
  | "ideas"
  | "before-post"
  | "plan"
  | "assistant";

interface GrowthLensAppProps {
  onBackToMainTools?: () => void;
}

export const GrowthLensApp: React.FC<GrowthLensAppProps> = ({ onBackToMainTools }) => {
  const { theme } = useTheme();
  const { play } = useSound();
  const { showToast } = useToast();

  const [scanResult, setScanResult] = useState<GrowthLensScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [activeTab, setActiveTab] = useState<GrowthLensTab>("diagnosis");
  const [showConnectModal, setShowConnectModal] = useState(false);

  const handleStartScan = (username: string, platform: SocialPlatform, isDemo = false) => {
    play("click");
    setIsScanning(true);
    setScanStep(0);

    // Multi-step scanning animation interval
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      setScanStep(currentStep);

      if (currentStep >= 6) {
        clearInterval(interval);
        setTimeout(() => {
          const result = scanAccount(username, platform, isDemo);
          setScanResult(result);
          setIsScanning(false);
          setActiveTab("diagnosis");
          play("success");
          showToast(`Growth diagnosis ready for ${result.username}!`, "success");
        }, 500);
      }
    }, 450);
  };

  const handleResetScan = () => {
    play("click");
    setScanResult(null);
    setActiveTab("diagnosis");
  };

  const tabs: { id: GrowthLensTab; label: string; icon: any; badge?: string }[] = [
    { id: "diagnosis", label: "My Diagnosis", icon: LayoutDashboard },
    { id: "fix", label: "Fix My Account", icon: Zap, badge: "Today" },
    { id: "leak", label: "Growth Leak", icon: Droplets },
    { id: "ideas", label: "Content Ideas & DNA", icon: Lightbulb },
    { id: "before-post", label: "Before You Post", icon: Wand2 },
    { id: "plan", label: "7-Day Plan", icon: Calendar },
    { id: "assistant", label: "AI Doctor Chat", icon: Bot },
  ];

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Top Bar with Back Button & Brand */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          {onBackToMainTools && (
            <button
              onClick={onBackToMainTools}
              className={cn(
                "px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5",
                theme === "midnight" ? "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white" :
                theme === "glass" ? "bg-white/60 border-zinc-200 text-zinc-700 hover:bg-white" :
                "bg-yellow-100 border-2 border-black text-black font-black"
              )}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Tools</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md">
              G
            </div>
            <div>
              <span className={cn(
                "text-base font-black tracking-tight flex items-center gap-1.5",
                theme === "brutalist" ? "text-black uppercase" : "text-white"
              )}>
                GrowthLens <span className="text-pink-400">AI</span>
              </span>
              <span className="text-[10px] text-zinc-400 block font-medium">
                Doctor for Social Media Growth
              </span>
            </div>
          </div>
        </div>

        {/* Account Info Pill if Scanned */}
        {scanResult && (
          <div className="flex items-center gap-3">
            <div className={cn(
              "px-3.5 py-1.5 rounded-xl border flex items-center gap-2 text-xs font-bold",
              theme === "midnight" ? "bg-white/5 border-white/10 text-white" :
              theme === "glass" ? "bg-white/80 border-zinc-200 text-zinc-900" :
              "bg-white border-2 border-black text-black"
            )}>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{scanResult.username}</span>
              <span className="text-zinc-500 font-normal">({scanResult.platform})</span>
            </div>

            <button
              onClick={handleResetScan}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer text-xs flex items-center gap-1"
              title="Scan different handle"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Change</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Viewport */}
      {!scanResult ? (
        <GrowthLensHeroScanner
          onScan={handleStartScan}
          isScanning={isScanning}
          scanStep={scanStep}
        />
      ) : (
        <div className="space-y-8">
          {/* Dashboard Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-white/5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    play("click");
                    setActiveTab(tab.id);
                  }}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 border",
                    isActive
                      ? (theme === "midnight" ? "bg-pink-600 border-pink-500 text-white shadow-lg shadow-pink-500/25" :
                         theme === "glass" ? "bg-pink-600 text-white border-pink-600 shadow-md shadow-pink-500/30" :
                         "bg-yellow-400 text-black border-2 border-black font-black")
                      : (theme === "midnight" ? "bg-white/5 border-white/5 text-zinc-400 hover:bg-white/10 hover:text-white" :
                         theme === "glass" ? "bg-white/60 border-zinc-200 text-zinc-700 hover:bg-white" :
                         "bg-white text-black border-2 border-black hover:bg-yellow-100")
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[9px] font-black uppercase">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content Display */}
          <div className="space-y-8">
            {activeTab === "diagnosis" && (
              <div className="space-y-10">
                <GrowthDiagnosisOverview
                  scanResult={scanResult}
                  onNavigateTab={(tab) => setActiveTab(tab as GrowthLensTab)}
                  onRescan={handleResetScan}
                  onOpenConnectModal={() => setShowConnectModal(true)}
                />

                <GrowthLeakDetector
                  growthLeak={scanResult.growthLeak}
                  onNavigateTab={(tab) => setActiveTab(tab as GrowthLensTab)}
                />

                <Top3ProblemsSection
                  problems={scanResult.top3Problems}
                  onNavigateTab={(tab) => setActiveTab(tab as GrowthLensTab)}
                />
              </div>
            )}

            {activeTab === "fix" && (
              <FixMyAccountTodayPlan
                tasks={scanResult.todayActionPlan}
                onNavigateTab={(tab) => setActiveTab(tab as GrowthLensTab)}
              />
            )}

            {activeTab === "leak" && (
              <GrowthLeakDetector
                growthLeak={scanResult.growthLeak}
                onNavigateTab={(tab) => setActiveTab(tab as GrowthLensTab)}
              />
            )}

            {activeTab === "ideas" && (
              <ContentIdeasAndDNA
                contentIdeas={scanResult.contentIdeas}
                contentDNA={scanResult.contentDNA}
                contentComparison={scanResult.contentComparison}
                onNavigateTab={(tab) => setActiveTab(tab as GrowthLensTab)}
              />
            )}

            {activeTab === "before-post" && <BeforeYouPostChecker />}

            {activeTab === "plan" && (
              <SevenDayGrowthPlan
                plan={scanResult.sevenDayPlan}
                onOpenConnectModal={() => setShowConnectModal(true)}
              />
            )}

            {activeTab === "assistant" && (
              <GrowthLensAssistantChat scanResult={scanResult} />
            )}
          </div>
        </div>
      )}

      {/* Official Platform Authorization Modal */}
      <AnimatePresence>
        {showConnectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "w-full max-w-xl p-8 rounded-[2.5rem] border shadow-2xl relative text-left",
                theme === "midnight" ? "bg-zinc-950 border-white/15" :
                theme === "glass" ? "bg-white border-zinc-200" :
                "bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000]"
              )}
            >
              <button
                onClick={() => setShowConnectModal(false)}
                className="absolute right-6 top-6 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-black uppercase mb-3">
                <Lock className="w-3.5 h-3.5" />
                <span>Secure Official Connection</span>
              </div>

              <h3 className={cn(
                "text-2xl font-black mb-2",
                theme === "brutalist" ? "text-black" : "text-white"
              )}>
                Want A More Accurate Analysis?
              </h3>

              <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
                Connect your account through supported official authorization methods to unlock private retention graphs, watch time metrics, and personalized audience benchmarks.
              </p>

              {/* Platform Connect Options */}
              <div className="space-y-3 mb-6">
                {[
                  { name: "Instagram / Meta Graph API", icon: Instagram, color: "text-pink-500" },
                  { name: "YouTube Creator Studio Analytics", icon: Youtube, color: "text-red-500" },
                  { name: "TikTok Business & Creator Center", icon: Video, color: "text-cyan-400" },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => {
                      showToast(`Authorization handoff ready for ${item.name}!`, "success");
                    }}
                    className={cn(
                      "w-full p-4 rounded-2xl border flex items-center justify-between transition-all cursor-pointer text-xs font-bold",
                      theme === "midnight" ? "bg-white/5 border-white/10 text-white hover:bg-white/10" :
                      theme === "glass" ? "bg-zinc-50 border-zinc-200 text-zinc-800 hover:bg-white" :
                      "bg-yellow-50 border-2 border-black text-black"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className={cn("w-5 h-5", item.color)} />
                      <span>{item.name}</span>
                    </div>
                    <span className="text-[10px] uppercase font-black text-pink-400">
                      Connect Account →
                    </span>
                  </button>
                ))}
              </div>

              {/* Security Privacy Notice */}
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-start gap-2.5 mb-6">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <b>Privacy Guarantee:</b> Your account password is never collected or stored. Official platform OAuth tokens are used solely to read authorized insights.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setShowConnectModal(false)}
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all cursor-pointer"
                >
                  Continue With Quick Analysis
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
