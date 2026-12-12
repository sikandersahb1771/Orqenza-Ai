export type SocialPlatform = "Instagram" | "YouTube" | "TikTok" | "Facebook" | "Snapchat" | "X";

export type GrowthLeakStage = "Content" | "Reach" | "Views" | "Engagement" | "Profile Visits" | "Followers";

export interface GrowthLeakInfo {
  detectedLeak: string; // e.g. "Profile Visit → Follow"
  stage: GrowthLeakStage;
  funnelStatus: {
    content: "Good" | "Average" | "Weak";
    reach: "Good" | "Average" | "Weak";
    views: "Good" | "Average" | "Weak";
    engagement: "Good" | "Average" | "Weak";
    profileVisits: "Good" | "Average" | "Weak";
    followers: "Good" | "Average" | "Low";
  };
  headline: string;
  summary: string;
  possibleReasons: string[];
  fixActionTitle: string;
  fixSteps: string[];
}

export interface ProblemCard {
  id: string;
  title: string;
  impact: "Critical" | "High" | "Medium";
  category: "Hook" | "Follower Conversion" | "Consistency" | "Engagement" | "Retention";
  shortDescription: string;
  whyHappening: string;
  whatToDoFirst: string;
  fixSteps: string[];
  actionButtonLabel: string;
  actionTargetTab?: string;
}

export interface ContentIdeaItem {
  id: string;
  topic: string;
  whyItWorks: string;
  suggestedHook: string;
  bestFormat: "Short Video (Reels/Shorts/TikTok)" | "Carousel" | "Long-Form Video" | "Story Series";
  goal: string;
  targetMetric: "Retention" | "Shares" | "Profile Visits" | "Comments";
}

export interface ContentDNA {
  bestTopics: string[];
  bestFormat: string;
  recommendedVideoStyle: string;
  bestHookStyle: string;
  hurtsPerformance: string[];
  sweetSpotDuration: string;
  postingPace: string;
}

export interface ContentComparison {
  successfulPost: {
    title: string;
    points: string[];
    performanceMetric: string;
  };
  poorPost: {
    title: string;
    points: string[];
    performanceMetric: string;
  };
  mainReason: string;
  actionableTakeaway: string;
}

export interface DayActionPlan {
  day: number;
  title: string;
  type: string;
  topic: string;
  hookIdea: string;
  mainGoal: string;
  format: string;
  timeToCreate: string;
  completed?: boolean;
}

export interface TodayActionTask {
  id: string;
  title: string;
  impact: "Very High" | "High" | "Medium";
  difficulty: "Easy" | "Medium" | "Advanced";
  timeRequired: string;
  stepGuide: string[];
  completed?: boolean;
}

export interface BeforeYouPostAnalysis {
  score: number;
  whatIsGood: string[];
  whatNeedsImprovement: string[];
  improvedHook: string;
  improvedTitle: string;
  improvedCaption: string;
  improvedCTA: string;
}

export interface GrowthLensScanResult {
  username: string;
  platform: SocialPlatform;
  displayName: string;
  avatarUrl: string;
  category: string;
  isDemo: boolean;
  scanTimestamp: string;
  
  // Health Score
  growthHealthScore: number; // e.g. 72 / 100
  growthStatus: "Excellent" | "Good" | "Needs Attention" | "Critical Growth Stalling";
  
  // Big Single Diagnosis
  biggestProblem: {
    title: string;
    why: string;
    whatToDoFirst: string;
    dontFocusOnYet: string;
  };
  
  // Top 3 Problems Only
  top3Problems: ProblemCard[];
  
  // Growth Leak Detector
  growthLeak: GrowthLeakInfo;
  
  // Content DNA
  contentDNA: ContentDNA;
  
  // Personalized Content Ideas (at least 10)
  contentIdeas: ContentIdeaItem[];
  
  // Failed vs Successful Comparison
  contentComparison: ContentComparison;
  
  // Today's 3-Action Plan (Fix My Account)
  todayActionPlan: TodayActionTask[];
  
  // 7-Day Action Plan
  sevenDayPlan: DayActionPlan[];
  
  // Estimated metrics summary for context
  estimatedMetrics: {
    followersText: string;
    viewsText: string;
    engagementRateText: string;
    conversionRateText: string;
  };
}
