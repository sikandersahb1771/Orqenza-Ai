import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Upload, 
  Loader2, 
  Search, 
  Eye, 
  Layers, 
  Code2, 
  GitCompare, 
  ShieldAlert, 
  Copy, 
  Check, 
  Activity, 
  Compass, 
  RefreshCw, 
  ChevronRight
} from "lucide-react";
import { useTheme } from "../ThemeContext";
import { useToast } from "../ToastContext";
import { cn } from "@/src/lib/utils";
import { 
  VisionToolMode, 
  DeepVisionAnalysisResult, 
  VisualGroundingResult, 
  QuickForensicsOverview, 
  DocumentDataResult, 
  ScreenshotToCodeResult, 
  CompareReasonResult 
} from "@/src/types/vision";
import { 
  VISION_SAMPLES, 
  runDeepVisionAnalysis, 
  runVisualGrounding, 
  runQuickForensics, 
  runDocumentDataVision, 
  runScreenshotToCode, 
  runCompareReason 
} from "@/src/lib/vision-forensics-service";

interface ImageVisionStudioProps {
  onSwitchToForensics?: () => void;
}

export default function ImageVisionStudio({ onSwitchToForensics }: ImageVisionStudioProps) {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<VisionToolMode>("deep_analysis");
  const [image, setImage] = useState<string>(VISION_SAMPLES[0].url);
  const [imageB, setImageB] = useState<string>(VISION_SAMPLES[6].url);
  const [loading, setLoading] = useState<boolean>(false);
  const [groundingQuery, setGroundingQuery] = useState<string>("Find the cars");
  const [selectedGroundingAction, setSelectedGroundingAction] = useState<"analyze" | "isolate" | "remove" | "compare">("analyze");
  const [codeExportTab, setCodeExportTab] = useState<"react" | "html" | "ux_audit">("react");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Results per mode
  const [deepResult, setDeepResult] = useState<DeepVisionAnalysisResult | null>(null);
  const [groundingResult, setGroundingResult] = useState<VisualGroundingResult | null>(null);
  const [forensicsQuickResult, setForensicsQuickResult] = useState<QuickForensicsOverview | null>(null);
  const [documentResult, setDocumentResult] = useState<DocumentDataResult | null>(null);
  const [codeResult, setCodeResult] = useState<ScreenshotToCodeResult | null>(null);
  const [compareResult, setCompareResult] = useState<CompareReasonResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputBRef = useRef<HTMLInputElement>(null);

  // Auto run default on first render
  useEffect(() => {
    handleRunAnalysis(VISION_SAMPLES[0].url, "deep_analysis");
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast("Copied to clipboard!", "success");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isSecondImage: boolean = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const b64 = event.target?.result as string;
        if (isSecondImage) {
          setImageB(b64);
        } else {
          setImage(b64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunAnalysis = async (imgToAnalyze?: string, modeToRun?: VisionToolMode) => {
    const targetImg = imgToAnalyze || image;
    const mode = modeToRun || activeTab;
    if (!targetImg) {
      showToast("Please select or upload an image first.", "warning");
      return;
    }

    setLoading(true);
    try {
      if (mode === "deep_analysis") {
        const res = await runDeepVisionAnalysis(targetImg);
        setDeepResult(res);
      } else if (mode === "visual_grounding") {
        const res = await runVisualGrounding(targetImg, groundingQuery || "target object");
        setGroundingResult(res);
      } else if (mode === "forensics_quick") {
        const res = await runQuickForensics(targetImg);
        setForensicsQuickResult(res);
      } else if (mode === "document_data") {
        const res = await runDocumentDataVision(targetImg);
        setDocumentResult(res);
      } else if (mode === "screenshot_to_code") {
        const res = await runScreenshotToCode(targetImg);
        setCodeResult(res);
      } else if (mode === "compare_reason") {
        const res = await runCompareReason([targetImg, imageB]);
        setCompareResult(res);
      }
      showToast("Analysis complete!", "success");
    } catch (err) {
      console.error(err);
      showToast("Error executing visual analysis.", "error");
    } finally {
      setLoading(false);
    }
  };

  const selectSample = (sample: typeof VISION_SAMPLES[0]) => {
    setImage(sample.url);
    if (sample.category === "document") {
      setActiveTab("document_data");
      handleRunAnalysis(sample.url, "document_data");
    } else if (sample.category === "screenshot_code") {
      setActiveTab("screenshot_to_code");
      handleRunAnalysis(sample.url, "screenshot_to_code");
    } else if (sample.category === "forensics") {
      setActiveTab("forensics_quick");
      handleRunAnalysis(sample.url, "forensics_quick");
    } else if (sample.category === "compare") {
      setActiveTab("compare_reason");
      setImage(VISION_SAMPLES[5].url);
      setImageB(VISION_SAMPLES[6].url);
      handleRunAnalysis(VISION_SAMPLES[5].url, "compare_reason");
    } else {
      setActiveTab("deep_analysis");
      handleRunAnalysis(sample.url, "deep_analysis");
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Top Header Banner */}
      <div className={cn(
        "p-6 sm:p-8 rounded-3xl border shadow-xl relative overflow-hidden",
        theme === "midnight"
          ? "bg-gradient-to-br from-indigo-950/60 via-purple-950/30 to-zinc-950 border-indigo-500/20"
          : "bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border-blue-200"
      )}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-black tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Image Vision Studio • 6 Advance Tools</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Multimodal Vision, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">Grounding, Document OCR & Code Synthesis</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
              Understand entire scenes, locate specific objects with coordinates & segmentation masks, extract invoices/tables to JSON/Excel, convert UI screenshots to React/Tailwind code with UX audits, and compare image sequences.
            </p>
          </div>

          {/* Quick Preset Badges */}
          <div className="w-full lg:w-auto shrink-0 space-y-1.5">
            <span className="text-[11px] font-bold text-zinc-400 block">Try ready-made visual samples:</span>
            <div className="flex flex-wrap gap-1.5">
              {VISION_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectSample(s)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/10 hover:bg-blue-600/30 text-zinc-300 hover:text-white border border-white/10 hover:border-blue-500/40 transition-colors cursor-pointer"
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main 6 Tool Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-2 border-b border-white/10">
        {[
          { id: "deep_analysis", label: "1. 🧠 Deep Vision Analysis ⭐", desc: "Scene, Objects, Environment & Quality" },
          { id: "visual_grounding", label: "2. 🎯 Visual Grounding & Mask", desc: "Find Objects & Segment Mask" },
          { id: "forensics_quick", label: "3. 🔬 Image Forensics", desc: "Authenticity & Risk Check" },
          { id: "document_data", label: "4. 📄 Document & Data Vision", desc: "Invoices, Tables, OCR & Mermaid" },
          { id: "screenshot_to_code", label: "5. 💻 Screenshot → Code & UI", desc: "React, Tailwind & UX Audit" },
          { id: "compare_reason", label: "6. 🔄 Compare & Reason", desc: "Multi-Image Differences" }
        ].map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as VisionToolMode);
                handleRunAnalysis(image, tab.id as VisionToolMode);
              }}
              className={cn(
                "px-4 py-2.5 rounded-2xl text-xs font-black transition-all shrink-0 flex flex-col items-start gap-0.5 cursor-pointer border",
                isSelected
                  ? "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30"
                  : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 border-white/5"
              )}
            >
              <span>{tab.label}</span>
              <span className="text-[10px] font-normal opacity-80">{tab.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Image Canvas & Upload (5 Cols) */}
        <div className={cn(
          "lg:col-span-5 p-5 rounded-3xl border flex flex-col justify-between shadow-md space-y-4",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-blue-400" />
                Input Visual Canvas
              </span>
              <label className="text-xs font-bold text-blue-400 hover:text-blue-300 cursor-pointer flex items-center gap-1">
                <Upload className="w-3 h-3" />
                Upload File
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => handleFileUpload(e, false)} 
                />
              </label>
            </div>

            {/* Canvas / Preview Container */}
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black aspect-video flex items-center justify-center group">
              <img 
                src={image} 
                alt="Vision Target" 
                className="w-full h-full object-contain"
                crossOrigin="anonymous"
              />

              {/* Visual Grounding Bounding Box Overlay */}
              {activeTab === "visual_grounding" && groundingResult?.foundItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    position: "absolute",
                    left: `${item.box.x}%`,
                    top: `${item.box.y}%`,
                    width: `${item.box.w}%`,
                    height: `${item.box.h}%`,
                    borderColor: item.segmentationColor || "#3b82f6",
                    backgroundColor: `${item.segmentationColor || "#3b82f6"}25`
                  }}
                  className="border-2 rounded-lg pointer-events-none transition-all animate-pulse"
                >
                  <div 
                    style={{ backgroundColor: item.segmentationColor || "#3b82f6" }}
                    className="absolute -top-6 left-0 px-2 py-0.5 rounded text-[10px] font-black text-white whitespace-nowrap shadow-md"
                  >
                    {item.label} ({(item.confidence * 100).toFixed(0)}%)
                  </div>
                  <div 
                    style={{ backgroundColor: item.segmentationColor || "#3b82f6" }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border border-white" 
                  />
                </div>
              ))}
            </div>

            {/* Second Image Selector for Compare & Reason mode */}
            {activeTab === "compare_reason" && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-zinc-400">Comparison Image (Image B):</span>
                  <label className="text-xs font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer flex items-center gap-1">
                    <Upload className="w-3 h-3" />
                    Upload Image B
                    <input 
                      ref={fileInputBRef}
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => handleFileUpload(e, true)} 
                    />
                  </label>
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10 bg-black aspect-video flex items-center justify-center">
                  <img src={imageB} alt="Target B" className="w-full h-full object-contain" crossOrigin="anonymous" />
                </div>
              </div>
            )}

            {/* Grounding Search Bar */}
            {activeTab === "visual_grounding" && (
              <div className="space-y-2 p-3 rounded-2xl bg-white/5 border border-white/10">
                <label className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-blue-400" />
                  Object to ground & segment:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={groundingQuery}
                    onChange={(e) => setGroundingQuery(e.target.value)}
                    placeholder='e.g. "Find the red car", "Find the pedestrian"'
                    className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-white placeholder-zinc-500 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleRunAnalysis(image, "visual_grounding")}
                    disabled={loading}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-xs text-white transition-colors cursor-pointer"
                  >
                    Locate
                  </button>
                </div>

                {/* Grounding Actions */}
                <div className="flex items-center gap-1.5 pt-2">
                  <span className="text-[10px] text-zinc-400 font-semibold">Action:</span>
                  {(["analyze", "isolate", "remove", "compare"] as const).map((act) => (
                    <button
                      key={act}
                      type="button"
                      onClick={() => {
                        setSelectedGroundingAction(act);
                        showToast(`Action "${act}" applied to segmented coordinates.`, "info");
                      }}
                      className={cn(
                        "px-2 py-0.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer",
                        selectedGroundingAction === act
                          ? "bg-blue-600 text-white"
                          : "bg-white/10 text-zinc-400 hover:text-white"
                      )}
                    >
                      {act}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Trigger */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <button
              type="button"
              onClick={() => handleRunAnalysis()}
              disabled={loading || !image}
              className="w-full py-3.5 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Vision Model...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Run Multimodal Vision Analysis</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Vision Output Inspector (7 Cols) */}
        <div className={cn(
          "lg:col-span-7 p-6 rounded-3xl border flex flex-col justify-between shadow-md min-h-[480px]",
          theme === "midnight" ? "bg-zinc-950/80 border-white/10" : "bg-white border-zinc-200"
        )}>
          {/* TAB 1: DEEP VISION ANALYSIS ⭐ */}
          {activeTab === "deep_analysis" && deepResult && (
            <div className="space-y-5 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-black uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                  <Activity className="w-4 h-4" />
                  Deep Scene Understanding
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Visual Quality</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {deepResult.qualityScore}/100
                  </span>
                </div>
              </div>

              {/* Exact user requested 4-box metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block">Scene</span>
                  <span className="text-xs font-black text-white">{deepResult.scene}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block">Environment</span>
                  <span className="text-xs font-black text-purple-300">{deepResult.environment}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block">Objects Count</span>
                  <span className="text-xs font-black text-blue-300">
                    {deepResult.objects.reduce((acc, o) => acc + o.count, 0)} detected
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block">Quality</span>
                  <span className="text-xs font-black text-emerald-400">{deepResult.qualityScore}/100</span>
                </div>
              </div>

              {/* Objects Breakdown */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-zinc-300 block">Detected Entities & Objects:</span>
                <div className="flex flex-wrap gap-2">
                  {deepResult.objects.map((obj, idx) => (
                    <div key={idx} className="px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-200 flex items-center gap-1.5">
                      <span className="font-bold text-white">{obj.count}x {obj.name}</span>
                      <span className="text-[10px] opacity-75">({(obj.confidence * 100).toFixed(0)}%)</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spatial Relationships & Visual Hierarchy */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5" />
                    Spatial Relationships
                  </span>
                  <ul className="space-y-1 text-xs text-zinc-300 list-disc list-inside">
                    {deepResult.spatialRelationships.map((sr, idx) => (
                      <li key={idx}>{sr}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-purple-400 tracking-wider flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    Visual Hierarchy
                  </span>
                  <ul className="space-y-1 text-xs text-zinc-300 list-disc list-inside">
                    {deepResult.visualHierarchy.map((vh, idx) => (
                      <li key={idx}>{vh}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Summary */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-zinc-300 leading-relaxed">
                <strong className="text-white block mb-1">Image Summary:</strong>
                {deepResult.summary}
              </div>
            </div>
          )}

          {/* TAB 2: VISUAL GROUNDING & SEGMENTATION */}
          {activeTab === "visual_grounding" && groundingResult && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-white">Visual Grounding Coordinates & Mask</h4>
                  <p className="text-xs text-zinc-400">Query: "{groundingResult.query}"</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-500/20 text-blue-300">
                  {groundingResult.foundItems.length} region located
                </span>
              </div>

              <div className="space-y-3">
                {groundingResult.foundItems.map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm flex items-center gap-2">
                        <span 
                          style={{ backgroundColor: item.segmentationColor }} 
                          className="w-3 h-3 rounded-full inline-block" 
                        />
                        {item.label}
                      </span>
                      <span className="text-emerald-400 font-bold">
                        Confidence: {(item.confidence * 100).toFixed(0)}%
                      </span>
                    </div>

                    <p className="text-zinc-300">{item.details}</p>

                    <div className="grid grid-cols-4 gap-2 pt-2 text-[11px] font-mono text-zinc-400 bg-black/40 p-2.5 rounded-xl border border-white/5">
                      <div>X: {item.box.x}%</div>
                      <div>Y: {item.box.y}%</div>
                      <div>W: {item.box.w}%</div>
                      <div>H: {item.box.h}%</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Toolbar */}
              <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/20 space-y-2">
                <span className="text-[11px] font-black uppercase text-blue-300 tracking-wider">
                  Region Interaction Controls
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => showToast("Analyzing localized feature map for selected bounding box...", "info")}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white text-center cursor-pointer transition-colors"
                  >
                    🔍 Analyze
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast("Isolating segmented object onto transparent background...", "success")}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white text-center cursor-pointer transition-colors"
                  >
                    ✂️ Isolate
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast("Object inpainting / removal simulated on canvas.", "info")}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white text-center cursor-pointer transition-colors"
                  >
                    🧹 Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast("Cross-correlating grounded object against reference features...", "info")}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white text-center cursor-pointer transition-colors"
                  >
                    ⚖️ Compare
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: QUICK FORENSICS OVERVIEW */}
          {activeTab === "forensics_quick" && forensicsQuickResult && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Forensic Integrity Overview
                </span>
                <button
                  type="button"
                  onClick={onSwitchToForensics}
                  className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-rose-600/30"
                >
                  <span>Open Full Forensics Suite</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Exact user requested format */}
              <div className="p-5 rounded-2xl bg-zinc-900 border border-white/10 space-y-3 font-mono text-xs">
                <div className="text-zinc-400 border-b border-white/10 pb-2 font-bold tracking-widest uppercase">
                  FORENSIC ANALYSIS
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-300">Manipulation Risk</span>
                  <span className="font-black text-rose-400">{forensicsQuickResult.manipulationRisk}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-300">AI Generation Risk</span>
                  <span className="font-black text-amber-400">{forensicsQuickResult.aiGenerationRisk}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-300">Metadata Anomaly</span>
                  <span className="font-black text-emerald-400">{forensicsQuickResult.metadataAnomaly}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-300">Suspicious Regions</span>
                  <span className="font-black text-orange-400">{forensicsQuickResult.suspiciousRegions}</span>
                </div>
              </div>

              {/* Evidence Highlights */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2 text-xs">
                <span className="text-[11px] font-bold text-zinc-300 block">Key Forensic Evidence:</span>
                <ul className="space-y-1 text-zinc-300 list-disc list-inside">
                  {forensicsQuickResult.evidenceHighlights.map((ev, idx) => (
                    <li key={idx}>{ev}</li>
                  ))}
                </ul>
              </div>

              {/* Bottom Actions */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onSwitchToForensics}
                  className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer text-center"
                >
                  [View Evidence Map]
                </button>
                <button
                  type="button"
                  onClick={onSwitchToForensics}
                  className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors cursor-pointer text-center shadow-md shadow-purple-600/30"
                >
                  [Generate Forensic Report]
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: DOCUMENT & DATA VISION */}
          {activeTab === "document_data" && documentResult && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Detected: {documentResult.detectedType}
                  </span>
                  <span className="text-xs text-zinc-400">
                    Confidence: {(documentResult.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const csv = documentResult.tableData 
                        ? [documentResult.tableData.headers.join(","), ...documentResult.tableData.rows.map(r => r.join(","))].join("\n")
                        : JSON.stringify(documentResult.invoiceData, null, 2);
                      handleCopy(csv, "doc-csv");
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === "doc-csv" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    Export CSV / JSON
                  </button>
                </div>
              </div>

              {/* If Invoice or Table: Render structured data view */}
              {documentResult.invoiceData && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 text-xs">
                  <div className="flex justify-between items-start border-b border-white/10 pb-2">
                    <div>
                      <span className="text-white font-bold text-sm block">{documentResult.invoiceData.vendorName}</span>
                      <span className="text-zinc-400">Invoice: {documentResult.invoiceData.invoiceNumber} • Date: {documentResult.invoiceData.date}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase text-zinc-400 block">Total Due</span>
                      <span className="text-base font-black text-emerald-400">{documentResult.invoiceData.totalAmount}</span>
                    </div>
                  </div>

                  {/* Line items table */}
                  {documentResult.invoiceData.lineItems && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-zinc-400 border-b border-white/5">
                            <th className="py-1">Description</th>
                            <th className="py-1">Qty</th>
                            <th className="py-1">Rate</th>
                            <th className="py-1 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-zinc-200">
                          {documentResult.invoiceData.lineItems.map((item, idx) => (
                            <tr key={idx}>
                              <td className="py-1.5">{item.description}</td>
                              <td className="py-1.5">{item.quantity}</td>
                              <td className="py-1.5">{item.unitPrice}</td>
                              <td className="py-1.5 text-right font-bold text-white">{item.amount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* If Diagram or Flowchart: Explain -> Recreate -> Mermaid code */}
              {documentResult.diagramData && (
                <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{documentResult.diagramData.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-indigo-500/20 text-indigo-300">
                      {documentResult.diagramData.diagramType}
                    </span>
                  </div>
                  <p className="text-zinc-300">{documentResult.diagramData.explanation}</p>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] text-zinc-400">
                      <span>Mermaid Diagram Architecture:</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(documentResult.diagramData?.mermaidCode || "", "mermaid")}
                        className="hover:text-white flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" /> Copy Mermaid
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-black/60 font-mono text-[11px] text-emerald-300 overflow-x-auto border border-white/5">
                      {documentResult.diagramData.mermaidCode}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SCREENSHOT → CODE & UI */}
          {activeTab === "screenshot_to_code" && codeResult && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                  <Code2 className="w-4 h-4" />
                  {codeResult.title}
                </span>

                {/* Sub-tabs: Code vs UX Audit */}
                <div className="flex items-center gap-1">
                  {(["react", "html", "ux_audit"] as const).map((tabKey) => (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => setCodeExportTab(tabKey)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer",
                        codeExportTab === tabKey
                          ? "bg-purple-600 text-white"
                          : "text-zinc-400 hover:text-white hover:bg-white/10"
                      )}
                    >
                      {tabKey === "react" ? "React + Tailwind" :
                       tabKey === "html" ? "HTML / CSS" : "UX Audit ⭐"}
                    </button>
                  ))}
                </div>
              </div>

              {/* React / Tailwind Code View */}
              {codeExportTab === "react" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Generated React 18+ Functional Component:</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(codeResult.reactTailwind, "react-code")}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "react-code" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy Code
                    </button>
                  </div>
                  <pre className="p-4 rounded-2xl bg-black/60 font-mono text-xs text-zinc-200 overflow-x-auto max-h-[320px] scrollbar-thin border border-white/10">
                    {codeResult.reactTailwind}
                  </pre>
                </div>
              )}

              {/* HTML / CSS View */}
              {codeExportTab === "html" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Generated HTML5 & Semantic CSS Markup:</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(codeResult.htmlCss, "html-code")}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "html-code" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy HTML
                    </button>
                  </div>
                  <pre className="p-4 rounded-2xl bg-black/60 font-mono text-xs text-zinc-200 overflow-x-auto max-h-[320px] scrollbar-thin border border-white/10">
                    {codeResult.htmlCss}
                  </pre>
                </div>
              )}

              {/* UX Audit View */}
              {codeExportTab === "ux_audit" && (
                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-950/30 border border-purple-500/20">
                    <div>
                      <span className="text-[10px] uppercase text-purple-400 font-bold block">Overall UX Score</span>
                      <strong className="text-xl font-black text-white">{codeResult.uxAudit.overallScore} / 100</strong>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300">
                      Production Grade
                    </span>
                  </div>

                  {/* 6 Dimension Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-zinc-400 block">Accessibility</span>
                      <span className="font-bold text-white">{codeResult.uxAudit.accessibility.score}%</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-zinc-400 block">Color Contrast</span>
                      <span className="font-bold text-white">{codeResult.uxAudit.contrast.score}%</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-zinc-400 block">Spacing & Rhythm</span>
                      <span className="font-bold text-white">{codeResult.uxAudit.spacing.score}%</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-zinc-400 block">Visual Hierarchy</span>
                      <span className="font-bold text-white">{codeResult.uxAudit.hierarchy.score}%</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-zinc-400 block">Navigation</span>
                      <span className="font-bold text-white">{codeResult.uxAudit.navigation.score}%</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-zinc-400 block">CTA Prominence</span>
                      <span className="font-bold text-white">{codeResult.uxAudit.cta.score}%</span>
                    </div>
                  </div>

                  {/* Key Notes */}
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-zinc-300 space-y-1">
                    <span className="font-bold text-white block">Audit Findings & Notes:</span>
                    <p>• {codeResult.uxAudit.contrast.notes.join("; ")}</p>
                    <p>• {codeResult.uxAudit.spacing.notes.join("; ")}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: COMPARE & REASON (MULTI-IMAGE) */}
          {activeTab === "compare_reason" && compareResult && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <GitCompare className="w-4 h-4" />
                  Multi-Image Difference & Reasoning
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs font-black bg-indigo-500/20 text-indigo-300">
                  {compareResult.totalChangesFound} Changes Detected
                </span>
              </div>

              {/* Exact format requested by user */}
              <div className="p-5 rounded-2xl bg-zinc-900 border border-white/10 space-y-3 font-mono text-xs">
                <div className="text-zinc-400 font-bold tracking-widest uppercase">
                  IMAGE COMPARISON
                </div>
                <div className="text-white font-bold text-sm">
                  Changes Found: {compareResult.totalChangesFound}
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex items-start gap-2 text-rose-300">
                    <span>🔴</span>
                    <span>{compareResult.removedObjects.length} objects removed: {compareResult.removedObjects.join("; ")}</span>
                  </div>
                  <div className="flex items-start gap-2 text-orange-300">
                    <span>🟠</span>
                    <span>{compareResult.movedObjects.length} objects moved: {compareResult.movedObjects.join("; ")}</span>
                  </div>
                  <div className="flex items-start gap-2 text-yellow-300">
                    <span>🟡</span>
                    <span>{compareResult.colorChanges.length} color changed: {compareResult.colorChanges.join("; ")}</span>
                  </div>
                  <div className="flex items-start gap-2 text-blue-300">
                    <span>🔵</span>
                    <span>{compareResult.structuralDifferences.length} structural difference: {compareResult.structuralDifferences.join("; ")}</span>
                  </div>
                </div>
              </div>

              {/* Cross-Image Relationships */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-xs text-zinc-300 space-y-1">
                <strong className="text-white block">Visual Reasoning Summary:</strong>
                <p>{compareResult.reasoningSummary}</p>
              </div>
            </div>
          )}

          {/* Bottom helper */}
          <div className="pt-4 border-t border-white/10 mt-4 flex items-center justify-between text-xs text-zinc-400">
            <span>Powered by Gemini 3.8 Flash Multimodal Vision</span>
            <button
              type="button"
              onClick={() => handleRunAnalysis()}
              className="text-blue-400 hover:text-blue-300 flex items-center gap-1 font-bold cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Re-scan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
