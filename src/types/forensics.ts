export type ForensicToolMode = 
  | "full_scan" 
  | "tampering" 
  | "ai_detection" 
  | "authenticity" 
  | "compare" 
  | "metadata" 
  | "report";

export interface TamperingRegion {
  id: string;
  name: string;
  concern: "High concern" | "Moderate" | "No anomaly" | "Low concern";
  color: "red" | "orange" | "green";
  box: { x: number; y: number; w: number; h: number }; // percentage 0-100
  reason: string;
}

export interface FullForensicScanResult {
  forensicRiskScore: number; // 0 to 100 (e.g. 72/100)
  status: "Possible manipulation detected" | "Authentic / Untampered" | "High Manipulation Risk";
  regionsRequiringReview: number; // e.g. 3
  summary: string;
  breakdown: {
    metadataScore: number;
    compressionScore: number;
    elaScore: number;
    noiseConsistencyScore: number;
    resamplingScore: number;
    copyMoveScore: number;
    splicingScore: number;
    aiSyntheticScore: number;
  };
  detectedAnomalies: string[];
  recommendations: string[];
}

export interface TamperingAssessmentResult {
  riskLevel: "HIGH" | "MODERATE" | "LOW";
  regions: TamperingRegion[];
  heatmapDataAvailable: boolean;
  tamperingTechniquesDetected: string[];
  assessmentDetails: string;
}

export interface AiDetectionResult {
  likelyAiPercentage: number; // e.g. 81%
  confidence: "High" | "Moderate" | "Low";
  syntheticIndicators: string[];
  renderingArtifacts: string[];
  textureInconsistencies: string[];
  generatorRelatedPatterns: string[];
  verdict: string;
  probabilityBreakdown: {
    diffusionModelProbability: number;
    ganModelProbability: number;
    deepfakeProbability: number;
    naturalSensorProbability: number;
  };
}

export interface AuthenticityAssessmentResult {
  likelyOriginalPercent: number; // e.g. 68%
  possiblyModifiedPercent: number; // e.g. 32%
  evidenceStrength: "Strong" | "Moderate" | "Weak";
  originalityIndicators: string[];
  editingIndicators: string[];
  metadataConsistency: string;
  compressionHistory: string;
  provenanceCredentials: string;
  conclusion: string;
}

export interface CompareImagesResult {
  addedObjects: string[];
  removedObjects: string[];
  changedRegions: string[];
  cropDifferences: string;
  colorChanges: string[];
  structuralChanges: string[];
  compressionDifferences: string;
  explanation: string;
  similarityScore: number;
}

export interface MetadataProvenanceResult {
  exif: Record<string, string>;
  cameraDevice: {
    make?: string;
    model?: string;
    lens?: string;
    focalLength?: string;
    aperture?: string;
    iso?: string;
    exposureTime?: string;
  };
  dateTime?: string;
  softwareEditing?: string;
  gps?: {
    latitude?: number;
    longitude?: number;
    altitude?: string;
    locationName?: string;
  } | null;
  xmpIptc: Record<string, string>;
  c2pa: {
    hasCredentials: boolean;
    issuer?: string;
    claimDate?: string;
    signingAlgorithm?: string;
    integrityVerified?: boolean;
  };
  fileStructure: {
    format: string;
    dimensions: string;
    fileSizeBytes: number;
    colorSpace: string;
    compressionType: string;
  };
}

export interface ForensicReportData {
  reportId: string;
  fileName: string;
  fileSizeBytes: number;
  sha256Hash: string;
  timestamp: string;
  overallAssessment: string;
  forensicRiskScore: number;
  aiLikelihoodScore: number;
  detectedAnomalies: string[];
  suspiciousRegions: TamperingRegion[];
  evidence: string[];
  confidence: string;
  analysisMethods: string[];
  limitations: string[];
  investigatorNotes?: string;
}
