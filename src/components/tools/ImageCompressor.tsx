import React, { useState, useMemo } from "react";
import { 
  Search, 
  Sparkles, 
  ArrowLeft, 
  ChevronRight, 
  Star
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useTheme } from "../ThemeContext";
import { useToast } from "../ToastContext";
import { 
  SharedImageState, 
  IMAGE_STUDIO_TOOLS, 
  ImageStudioCategory
} from "@/src/types/image-studio";

// Import all 20 Image Tools
import { ImageCompressorTool } from "./image_studio/ImageCompressorTool";
import { ResizeImageTool } from "./image_studio/ResizeImageTool";
import { CropImageTool } from "./image_studio/CropImageTool";
import { ConvertFormatTool } from "./image_studio/ConvertFormatTool";
import { BackgroundRemoverTool } from "./image_studio/BackgroundRemoverTool";
import { BackgroundChangerTool } from "./image_studio/BackgroundChangerTool";
import { ImageUpscalerTool } from "./image_studio/ImageUpscalerTool";
import { ImageEnhancerTool } from "./image_studio/ImageEnhancerTool";
import { BlurImageTool } from "./image_studio/BlurImageTool";
import { ImageToPdfTool } from "./image_studio/ImageToPdfTool";
import { PdfToImageTool } from "./image_studio/PdfToImageTool";
import { WatermarkTool } from "./image_studio/WatermarkTool";
import { ImageRotatorTool } from "./image_studio/ImageRotatorTool";
import { ScreenshotEditorTool } from "./image_studio/ScreenshotEditorTool";
import { ColorPickerTool } from "./image_studio/ColorPickerTool";
import { MetadataViewerTool } from "./image_studio/MetadataViewerTool";
import { MemeGeneratorTool } from "./image_studio/MemeGeneratorTool";
import { PhotoFiltersTool } from "./image_studio/PhotoFiltersTool";
import { PassportPhotoMakerTool } from "./image_studio/PassportPhotoMakerTool";
import { ImageCollageMakerTool } from "./image_studio/ImageCollageMakerTool";

export default function ImageCompressor() {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ImageStudioCategory>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Shared state: when an image is loaded, it carries through across all 20 tools!
  const [sharedImage, setSharedImage] = useState<SharedImageState>({
    dataUrl: null,
    fileName: "sample.jpg",
    fileSize: 0,
    width: 0,
    height: 0
  });

  const handleUpdateSharedImage = (updates: Partial<SharedImageState>) => {
    setSharedImage((prev) => ({ ...prev, ...updates }));
  };

  const categories: { id: ImageStudioCategory; label: string; count: number }[] = [
    { id: "all", label: "All Tools", count: 20 },
    { id: "essential", label: "Resize & Crop", count: 5 },
    { id: "ai", label: "AI & Quality", count: 5 },
    { id: "docs", label: "PDF & Documents", count: 4 },
    { id: "creative", label: "Creative & Filters", count: 6 }
  ];

  // Filter tools based on category and search text
  const filteredTools = useMemo(() => {
    return IMAGE_STUDIO_TOOLS.filter((t) => {
      const matchesCategory = selectedCategory === "all" || t.category === selectedCategory;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        t.name.toLowerCase().includes(query) ||
        t.hindiSummary.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const activeToolDef = useMemo(() => {
    return IMAGE_STUDIO_TOOLS.find((t) => t.id === activeToolId);
  }, [activeToolId]);

  // Render individual tool component
  const renderToolComponent = () => {
    if (!activeToolId) return null;

    const props = {
      imageState: sharedImage,
      onUpdateImage: handleUpdateSharedImage,
      onSwitchTool: (toolId: string) => setActiveToolId(toolId)
    };

    switch (activeToolId) {
      case "compress":
        return <ImageCompressorTool {...props} />;
      case "resize":
        return <ResizeImageTool {...props} />;
      case "crop":
        return <CropImageTool {...props} />;
      case "convert":
        return <ConvertFormatTool {...props} />;
      case "bg-remover":
        return <BackgroundRemoverTool {...props} />;
      case "bg-changer":
        return <BackgroundChangerTool {...props} />;
      case "upscale":
        return <ImageUpscalerTool {...props} />;
      case "enhance":
        return <ImageEnhancerTool {...props} />;
      case "blur":
        return <BlurImageTool {...props} />;
      case "image-to-pdf":
        return <ImageToPdfTool {...props} />;
      case "pdf-to-image":
        return <PdfToImageTool {...props} />;
      case "watermark":
        return <WatermarkTool {...props} />;
      case "rotate":
        return <ImageRotatorTool {...props} />;
      case "screenshot":
        return <ScreenshotEditorTool {...props} />;
      case "color-picker":
        return <ColorPickerTool {...props} />;
      case "metadata":
        return <MetadataViewerTool {...props} />;
      case "meme":
        return <MemeGeneratorTool {...props} />;
      case "filters":
        return <PhotoFiltersTool {...props} />;
      case "passport":
        return <PassportPhotoMakerTool {...props} />;
      case "collage":
        return <ImageCollageMakerTool {...props} />;
      default:
        return <ImageCompressorTool {...props} />;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* If a tool is active, display the in-tool breadcrumb navigation header */}
      {activeToolId && activeToolDef ? (
        <div className="space-y-4">
          {/* Top Bar Navigation */}
          <div className={cn(
            "p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
            theme === "midnight" ? "bg-zinc-950/80 border-white/10 shadow-lg" : "bg-white border-zinc-200"
          )}>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveToolId(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-black bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 transition-all cursor-pointer group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>All 20 Tools</span>
              </button>

              <div className="h-5 w-px bg-white/15 hidden sm:block" />

              <div className="flex items-center gap-2">
                <span className="text-xl">{activeToolDef.emoji}</span>
                <div>
                  <h4 className="text-sm font-black text-white leading-tight flex items-center gap-2">
                    <span>{activeToolDef.name}</span>
                    {activeToolDef.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-pink-500/20 text-pink-400 border border-pink-500/30">
                        {activeToolDef.badge}
                      </span>
                    )}
                  </h4>
                  <p className="text-[11px] font-semibold text-pink-400">{activeToolDef.hindiSummary}</p>
                </div>
              </div>
            </div>

            {/* Quick Tool Switcher Dropdown */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-[11px] font-bold text-zinc-400 shrink-0 hidden md:inline">Jump to:</span>
              <select
                value={activeToolId}
                onChange={(e) => setActiveToolId(e.target.value)}
                className="w-full sm:w-56 px-3 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-white outline-none cursor-pointer focus:border-pink-500"
              >
                {IMAGE_STUDIO_TOOLS.map((t) => (
                  <option key={t.id} value={t.id} className="bg-zinc-900 text-white">
                    {t.emoji} {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Tool View */}
          <div className="pt-2">
            {renderToolComponent()}
          </div>
        </div>
      ) : (
        /* Master 20-Tool Overview Dashboard */
        <div className="space-y-6">
          {/* Header Banner */}
          <div className={cn(
            "p-6 sm:p-8 rounded-[2.5rem] border shadow-xl relative overflow-hidden",
            theme === "midnight" ? "bg-gradient-to-br from-pink-950/40 via-zinc-950 to-purple-950/30 border-pink-500/20" : "bg-gradient-to-r from-pink-50 via-white to-purple-50 border-pink-200"
          )}>
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-400 text-xs font-black tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Complete 20-in-1 Image Utility Studio</span>
              </div>
              <h2 className={cn(
                "text-2xl sm:text-3xl font-black tracking-tight",
                theme === "brutalist" ? "text-black uppercase" : "text-white"
              )}>
                All Image Tools <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">In One Place</span>
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Compress, resize, crop, remove background, convert to PDF, upscale, add watermarks, create memes, passport photos, and more — easily and client-side without quality loss.
              </p>
            </div>

            {/* Quick Search Input */}
            <div className="mt-5 relative max-w-md">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools (e.g. compress, crop, background, pdf, passport, meme)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 border border-white/15 text-white placeholder-zinc-400 outline-none focus:border-pink-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5",
                    isSelected
                      ? "bg-pink-600 text-white shadow-lg shadow-pink-500/25"
                      : "bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5"
                  )}
                >
                  <span>{cat.label}</span>
                  <span className={cn(
                    "px-1.5 py-0.2 rounded-md text-[10px]",
                    isSelected ? "bg-black/20 text-white" : "bg-white/10 text-zinc-400"
                  )}>
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tools Grid (20 Tools) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredTools.map((tool) => (
              <div
                key={tool.id}
                onClick={() => {
                  setActiveToolId(tool.id);
                  showToast(`Opened ${tool.name}`, "info");
                }}
                className={cn(
                  "p-5 rounded-[1.75rem] border transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden",
                  theme === "midnight"
                    ? "bg-zinc-950/70 border-white/10 hover:border-pink-500/60 hover:bg-zinc-900/90 shadow-md hover:shadow-pink-500/10 hover:-translate-y-1"
                    : "bg-white border-zinc-200 hover:border-pink-500 hover:shadow-xl hover:-translate-y-1"
                )}
              >
                {/* Top Badges */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-3xl p-2.5 rounded-2xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform">
                    {tool.emoji}
                  </span>
                  {tool.badge ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-pink-500/20 text-pink-400 border border-pink-500/30">
                      {tool.badge}
                    </span>
                  ) : tool.popular ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                      <Star className="w-2.5 h-2.5 fill-purple-400" />
                      Popular
                    </span>
                  ) : null}
                </div>

                {/* Content */}
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-base font-black text-white group-hover:text-pink-400 transition-colors flex items-center justify-between">
                    <span>{tool.name}</span>
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-pink-400" />
                  </h3>
                  <p className="text-xs font-bold text-pink-400/90 leading-tight">
                    {tool.hindiSummary}
                  </p>
                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed pt-1">
                    {tool.description}
                  </p>
                </div>

                {/* Bottom Launch Action */}
                <div className="pt-4 mt-2 border-t border-white/5 flex items-center justify-between text-xs font-bold text-zinc-400 group-hover:text-white">
                  <span>Launch Tool</span>
                  <span className="text-pink-400">Open →</span>
                </div>
              </div>
            ))}
          </div>

          {filteredTools.length === 0 && (
            <div className="text-center py-16 space-y-3">
              <Search className="w-10 h-10 mx-auto text-zinc-600" />
              <p className="text-sm font-bold text-zinc-300">No tools found matching "{searchQuery}"</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-pink-600 text-white cursor-pointer"
              >
                Show All 20 Tools
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
