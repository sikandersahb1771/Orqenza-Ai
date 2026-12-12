export type ImageStudioCategory = "all" | "essential" | "ai" | "docs" | "creative";

export interface ImageStudioToolDef {
  id: string;
  name: string;
  hindiSummary: string;
  description: string;
  category: "essential" | "ai" | "docs" | "creative";
  emoji: string;
  badge?: string;
  popular?: boolean;
}

export interface SharedImageState {
  dataUrl: string | null;
  fileName: string;
  fileSize: number;
  width: number;
  height: number;
  type?: string;
}

export const IMAGE_STUDIO_TOOLS: ImageStudioToolDef[] = [
  // 1. Essential & Sizing
  {
    id: "compress",
    name: "Image Compressor",
    hindiSummary: "Image ka size KB/MB mein reduce kare",
    description: "Compress photos aggressively with zero visible loss. Great for email & web uploads.",
    category: "essential",
    emoji: "🗜️",
    popular: true,
    badge: "Popular"
  },
  {
    id: "resize",
    name: "Resize Image",
    hindiSummary: "Width/height change kare",
    description: "Scale resolution by exact pixels or percentage while maintaining aspect ratio.",
    category: "essential",
    emoji: "📐"
  },
  {
    id: "crop",
    name: "Crop Image",
    hindiSummary: "Custom crop + preset ratios",
    description: "Trim edges with freeform selection or 1:1, 16:9, 4:5 social media presets.",
    category: "essential",
    emoji: "✂️",
    popular: true
  },
  {
    id: "rotate",
    name: "Image Rotator & Flip",
    hindiSummary: "Rotate / flip image",
    description: "Turn 90°, 180°, mirror flip selfie orientation, or fine-tilt horizon level.",
    category: "essential",
    emoji: "🔄"
  },
  {
    id: "convert",
    name: "Convert Format",
    hindiSummary: "JPG ↔ PNG ↔ WebP ↔ GIF",
    description: "Switch seamlessly between modern web formats with transparent alpha support.",
    category: "essential",
    emoji: "🔁",
    popular: true
  },

  // 2. AI & Quality
  {
    id: "bg-remover",
    name: "Background Remover",
    hindiSummary: "Image ka background automatically remove",
    description: "Isolate subjects and erase studio backgrounds with instant transparent PNG output.",
    category: "ai",
    emoji: "✂️",
    badge: "AI Powered",
    popular: true
  },
  {
    id: "bg-changer",
    name: "Background Changer",
    hindiSummary: "New background add/change",
    description: "Replace plain backdrops with studio colors, neon gradients, or custom sceneries.",
    category: "ai",
    emoji: "🌄",
    badge: "AI Studio"
  },
  {
    id: "upscale",
    name: "Image Upscaler",
    hindiSummary: "Low-resolution image ko improve kare",
    description: "Enlarge low-res pixelated images 2x to 4x with smart Bicubic smoothing.",
    category: "ai",
    emoji: "🚀",
    popular: true
  },
  {
    id: "enhance",
    name: "Image Enhancer",
    hindiSummary: "Sharpness, brightness, contrast improve",
    description: "Auto-tune lighting, boost vivid colors, and apply pro matrix sharpening.",
    category: "ai",
    emoji: "🪄"
  },
  {
    id: "blur",
    name: "Blur Image Tool",
    hindiSummary: "Image ya selected area blur kare",
    description: "Protect sensitive info with privacy face/plate blur or soft background bokeh.",
    category: "ai",
    emoji: "💧"
  },

  // 3. Document & Formats
  {
    id: "image-to-pdf",
    name: "Image to PDF",
    hindiSummary: "Multiple images ko PDF mein convert kare",
    description: "Combine multiple photos or document scans into a single printable PDF file.",
    category: "docs",
    emoji: "📄",
    popular: true,
    badge: "Multi-Page"
  },
  {
    id: "pdf-to-image",
    name: "PDF to Image",
    hindiSummary: "PDF pages ko JPG/PNG mein convert kare",
    description: "Extract high-resolution image pages from PDF documents with 1-click batch download.",
    category: "docs",
    emoji: "📑"
  },
  {
    id: "passport",
    name: "Passport Photo Maker",
    hindiSummary: "Standard passport size photo",
    description: "Generate official 35×45mm, 2×2 inch US Visa, and 4×6 inch multi-photo print sheets.",
    category: "docs",
    emoji: "🛂",
    badge: "Official Sizes",
    popular: true
  },
  {
    id: "metadata",
    name: "Metadata & EXIF Viewer",
    hindiSummary: "Image ki EXIF information dekhe",
    description: "Inspect technical dimensions, megapixels, color distribution, and format details.",
    category: "docs",
    emoji: "ℹ️"
  },

  // 4. Creative & Effects
  {
    id: "meme",
    name: "Meme Generator",
    hindiSummary: "Image + top/bottom text",
    description: "Create viral memes instantly with classic bold Impact text and stroke styling.",
    category: "creative",
    emoji: "😂",
    popular: true
  },
  {
    id: "filters",
    name: "Photo Filters",
    hindiSummary: "B&W, Vintage, Cyberpunk, etc.",
    description: "Apply 12+ cinematic color-grading presets with adjustable filter intensity.",
    category: "creative",
    emoji: "✨"
  },
  {
    id: "screenshot",
    name: "Screenshot Mockup Tool",
    hindiSummary: "Screenshot upload karke edit/crop kare",
    description: "Wrap screenshots with sleek macOS dark/light window frames and radiant wallpaper gradients.",
    category: "creative",
    emoji: "📸",
    badge: "Social Ready"
  },
  {
    id: "collage",
    name: "Image Collage Maker",
    hindiSummary: "Multiple images combine kare",
    description: "Merge 2 to 6 photos into geometric grid collages with custom margins and gaps.",
    category: "creative",
    emoji: "🖼️"
  },
  {
    id: "watermark",
    name: "Watermark Tool",
    hindiSummary: "Text/image watermark add kare",
    description: "Add copyright text, brand handles, or company logo stamps to safeguard your photos.",
    category: "creative",
    emoji: "🛡️"
  },
  {
    id: "color-picker",
    name: "Image Color Picker",
    hindiSummary: "Image se exact HEX/RGB color nikale",
    description: "Sample any pixel on the photo to copy exact HEX, RGB, and HSL color codes.",
    category: "creative",
    emoji: "🎯"
  }
];
