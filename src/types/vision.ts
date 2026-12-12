export type VisionToolMode = 
  | "deep_analysis" 
  | "visual_grounding" 
  | "forensics_quick" 
  | "document_data" 
  | "screenshot_to_code" 
  | "compare_reason";

export interface DeepVisionAnalysisResult {
  scene: string;
  environment: string;
  qualityScore: number;
  qualityAssessment: string;
  objects: Array<{
    name: string;
    count: number;
    category: string;
    confidence: number;
    location?: string;
  }>;
  people: Array<{
    description: string;
    pose: string;
    estimatedAge?: string;
  }>;
  spatialRelationships: string[];
  importantRegions: Array<{
    label: string;
    description: string;
    box?: { x: number; y: number; w: number; h: number };
  }>;
  visualHierarchy: string[];
  anomalyDetection: string[];
  summary: string;
}

export interface GroundedObject {
  id: string;
  label: string;
  box: { x: number; y: number; w: number; h: number }; // percentage 0-100
  point: { x: number; y: number };
  confidence: number;
  segmentationColor: string;
  details: string;
}

export interface VisualGroundingResult {
  query: string;
  foundItems: GroundedObject[];
  segmentationMaskGenerated: boolean;
  totalFound: number;
}

export interface QuickForensicsOverview {
  manipulationRisk: number; // e.g. 72%
  aiGenerationRisk: number; // e.g. 18%
  metadataAnomaly: "Detected" | "None" | "Suspicious";
  suspiciousRegions: number; // e.g. 3
  evidenceHighlights: string[];
  recommendation: string;
}

export interface DocumentDataResult {
  detectedType: "Invoice" | "Table / Spreadsheet" | "Form" | "Flowchart / Diagram" | "General Document / Article";
  confidence: number;
  summary: string;
  ocrText?: string;
  invoiceData?: {
    vendorName?: string;
    invoiceNumber?: string;
    date?: string;
    dueDate?: string;
    currency?: string;
    subtotal?: string;
    tax?: string;
    totalAmount?: string;
    lineItems?: Array<{ description: string; quantity: number | string; unitPrice: string; amount: string }>;
  };
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  diagramData?: {
    title: string;
    diagramType: "Flowchart" | "Sequence Diagram" | "Architecture / Entity" | "Mindmap";
    explanation: string;
    mermaidCode: string;
    steps: string[];
  };
}

export interface ScreenshotToCodeResult {
  title: string;
  frameworkDetected: string;
  componentStructure: string[];
  detectedComponents: Array<{ name: string; count: number; purpose: string }>;
  htmlCss: string;
  reactTailwind: string;
  responsiveLayout: {
    mobileNotes: string;
    desktopNotes: string;
    gridOrFlex: string;
  };
  uxAudit: {
    overallScore: number;
    accessibility: { score: number; notes: string[] };
    contrast: { score: number; notes: string[] };
    spacing: { score: number; notes: string[] };
    hierarchy: { score: number; notes: string[] };
    navigation: { score: number; notes: string[] };
    cta: { score: number; notes: string[] };
    responsiveIssues: string[];
  };
}

export interface CompareReasonResult {
  imageCount: number;
  totalChangesFound: number;
  removedObjects: string[];
  movedObjects: string[];
  colorChanges: string[];
  structuralDifferences: string[];
  commonObjects: string[];
  sequenceOrFlow?: string;
  crossImageRelationships: string[];
  reasoningSummary: string;
}
