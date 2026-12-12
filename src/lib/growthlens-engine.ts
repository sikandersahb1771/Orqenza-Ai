import {
  SocialPlatform,
  GrowthLensScanResult,
  ProblemCard,
  GrowthLeakInfo,
  ContentIdeaItem,
  ContentDNA,
  ContentComparison,
  TodayActionTask,
  DayActionPlan,
  BeforeYouPostAnalysis
} from "../types/growthlens";

export const DEMO_ACCOUNTS = [
  {
    username: "@TechCraftLab",
    platform: "Instagram" as SocialPlatform,
    displayName: "TechCraft Lab",
    category: "Technology & AI Tools",
    tagline: "Short form AI tutorials & productivity hacks"
  },
  {
    username: "@FitPulseDaily",
    platform: "YouTube" as SocialPlatform,
    displayName: "FitPulse Daily",
    category: "Fitness & Bodyweight Workouts",
    tagline: "15-minute home workouts & nutrition tips"
  },
  {
    username: "@GamerNexusShorts",
    platform: "TikTok" as SocialPlatform,
    displayName: "Gamer Nexus",
    category: "Gaming & Esports Highlights",
    tagline: "Gaming news, easter eggs & crazy moments"
  },
  {
    username: "@ChefBakeStudio",
    platform: "Facebook" as SocialPlatform,
    displayName: "Chef Bake Studio",
    category: "Food & Easy Baking Recipes",
    tagline: "Quick 60-second dessert recipes for beginners"
  }
];

export function scanAccount(username: string, platform: SocialPlatform, isDemo = false): GrowthLensScanResult {
  const cleanUsername = username.trim().startsWith("@") ? username.trim() : `@${username.trim()}`;
  
  // Deterministic seed generation based on username string
  let hash = 0;
  for (let i = 0; i < cleanUsername.length; i++) {
    hash = (hash << 5) - hash + cleanUsername.charCodeAt(i);
    hash |= 0;
  }
  const normalizedSeed = Math.abs(hash);

  // Category inference
  const lower = cleanUsername.toLowerCase();
  let category = "General Content & Lifestyle";
  if (lower.includes("tech") || lower.includes("ai") || lower.includes("code") || lower.includes("dev")) {
    category = "Technology & AI";
  } else if (lower.includes("fit") || lower.includes("gym") || lower.includes("health") || lower.includes("workout")) {
    category = "Fitness & Health";
  } else if (lower.includes("game") || lower.includes("play") || lower.includes("craft") || lower.includes("stream")) {
    category = "Gaming & Entertainment";
  } else if (lower.includes("cook") || lower.includes("bake") || lower.includes("food") || lower.includes("chef")) {
    category = "Food & Cooking";
  } else if (lower.includes("biz") || lower.includes("money") || lower.includes("finance") || lower.includes("crypto") || lower.includes("growth")) {
    category = "Finance & Business";
  } else if (lower.includes("style") || lower.includes("fashion") || lower.includes("beauty")) {
    category = "Fashion & Beauty";
  }

  // Calculate Health Score (60 - 82 range for realistic diagnosis)
  const growthHealthScore = 58 + (normalizedSeed % 26); // e.g. 72

  // Select primary bottleneck pattern
  const problemVariants = [
    {
      title: "Your content is not converting enough viewers into followers.",
      why: "People are watching and enjoying your videos, but your profile lacks a clear, irresistible reason to hit 'Follow' right away.",
      whatToDoFirst: "Sharpen your bio value proposition, add a dedicated 2-second follow cue at the climax, and pin 3 proof-of-work posts.",
      dontFocusOnYet: "Do not waste time obsessing over hashtag groups or micro-timing upload seconds until profile follow conversion is repaired.",
      leakType: "Profile Visit → Follow",
      leakStage: "Followers" as const,
      leakSummary: "Viewers visit your profile grid after watching a reel/short, but 94% bounce without following because your bio and pinned posts don't clearly state what they get tomorrow."
    },
    {
      title: "Your video hook in the first 1-3 seconds is losing 65% of potential viewers.",
      why: "The algorithmic feed swipes past your content before your main point lands because the opening is too slow or generic.",
      whatToDoFirst: "Cut introductory greetings completely. Open immediately with a shocking result, visual contrast, or curiosity gap.",
      dontFocusOnYet: "Do not worry about long-form editing or high-end gear until the 0-3 second hook holds audience attention.",
      leakType: "Reach → Views (0-3s Drop)",
      leakStage: "Views" as const,
      leakSummary: "The algorithm pushes your initial upload to 200-500 test viewers, but slow 3-second pacing triggers early swipe-aways."
    },
    {
      title: "Low comment velocity is stalling the algorithm from expanding your reach.",
      why: "Your videos give passive information without triggering emotion, debate, or easy questions that prompt viewer replies.",
      whatToDoFirst: "Include a specific, binary question at the end (e.g. 'Option A or Option B?') and pin a debate-starter comment within 2 minutes.",
      dontFocusOnYet: "Avoid posting 5 times a day until your single daily post generates strong interactive comment momentum.",
      leakType: "Views → Engagement (Discussion Friction)",
      leakStage: "Engagement" as const,
      leakSummary: "Viewers consume your content quietly without commenting, saving, or sharing, which signals to the algorithm that the video has low viral affinity."
    }
  ];

  const selectedProblemIndex = normalizedSeed % problemVariants.length;
  const primaryProblem = problemVariants[selectedProblemIndex];

  // Build Top 3 Problems
  const top3Problems: ProblemCard[] = [
    {
      id: "prob-1",
      title: "Weak Content Hook in First 1-3 Seconds",
      impact: "High",
      category: "Hook",
      shortDescription: "Your video opening doesn't create enough curiosity before viewers swipe away.",
      whyHappening: "Viewers on mobile make a stay-or-swipe decision in 1.2 seconds. Talking heads with greetings ('Hey guys, welcome back') cause instantaneous swipe-away.",
      whatToDoFirst: "Start videos with a visual change, a bold problem, a direct question, or an immediate end-result snippet.",
      fixSteps: [
        "Delete the first 4 seconds of your footage where you introduce yourself.",
        "Put your biggest punchline, shocking stat, or final result in the very first second.",
        "Add bold 3-word on-screen caption hook at eye-level.",
        "Use auditory sound-effects (pop, whoosh) on second 0.5 to wake the viewer."
      ],
      actionButtonLabel: "Generate Better Hooks",
      actionTargetTab: "ideas"
    },
    {
      id: "prob-2",
      title: "Low Follower Conversion on Profile Visits",
      impact: "High",
      category: "Follower Conversion",
      shortDescription: "People watch your content, but don't convert into followers when they check your page.",
      whyHappening: "Your bio is either too vague or lists general hobbies instead of answering: 'What specific problem do you solve if I follow you today?'",
      whatToDoFirst: "Rewrite your Bio using the 3-Line Authority Formula: Who you help + Exact transformation + Free resource / CTA.",
      fixSteps: [
        "Line 1: I help [Target Audience] achieve [Specific Goal].",
        "Line 2: 💡 Daily [Format/Tips] on [Specific Niche].",
        "Line 3: 👇 Watch my pinned masterclass below.",
        "Pin your 3 highest-value posts with matching high-contrast covers."
      ],
      actionButtonLabel: "Improve My Profile",
      actionTargetTab: "fix"
    },
    {
      id: "prob-3",
      title: "Inconsistent Content Strategy & Theme Drift",
      impact: "Medium",
      category: "Consistency",
      shortDescription: "Your topics vary too widely, confusing the platform's recommendation graph.",
      whyHappening: "When one video is about motivation and the next is about random tech tools, the platform's AI cannot accurately group your core viewer cluster.",
      whatToDoFirst: "Stick to 3 tight Content Pillars for the next 14 uploads so the recommendation engine indexes your account accurately.",
      fixSteps: [
        "Pillar 1 (60%): Fast Actionable Tips / How-To's.",
        "Pillar 2 (25%): Common Mistakes & Industry Busting.",
        "Pillar 3 (15%): Behind-the-Scenes & Relatable Creator Stories.",
        "Post at the same prime velocity window for 14 consecutive days."
      ],
      actionButtonLabel: "Create My Content Plan",
      actionTargetTab: "plan"
    }
  ];

  // Growth Leak Funnel
  const growthLeak: GrowthLeakInfo = {
    detectedLeak: primaryProblem.leakType,
    stage: primaryProblem.leakStage,
    funnelStatus: {
      content: "Good",
      reach: selectedProblemIndex === 1 ? "Average" : "Good",
      views: selectedProblemIndex === 1 ? "Weak" : "Good",
      engagement: selectedProblemIndex === 2 ? "Weak" : "Good",
      profileVisits: "Good",
      followers: selectedProblemIndex === 0 ? "Low" : "Average"
    },
    headline: `Growth Leak Found: ${primaryProblem.leakType}`,
    summary: primaryProblem.leakSummary,
    possibleReasons: [
      "No clear statement in your bio explaining why someone should follow for future uploads",
      "Missing visual consistency across pinned thumbnail covers",
      "Videos lack a compelling 2-second follow call-to-action before ending",
      "Content gives answers without teasing an ongoing episodic series"
    ],
    fixActionTitle: "How To Plug This Growth Leak",
    fixSteps: [
      "Change Bio to state: 'Follow for daily 30-second [Niche] breakdowns'",
      "Pin your best performing video with an explicit arrow 'Start Here'",
      "End videos with: 'Part 2 drops tomorrow, follow so you don't miss it'",
      "Reply to the first 10 comments within 15 minutes of uploading"
    ]
  };

  // Content DNA
  const contentDNA: ContentDNA = {
    bestTopics: [
      `${category} Mistakes to Avoid in 2026`,
      `Step-by-Step ${category} Tutorials for Beginners`,
      `Secret Tools & Hacks Nobody Talks About`
    ],
    bestFormat: platform === "YouTube" ? "YouTube Shorts + 8-Min Deep Dives" : "Shorts/Reels (22–34 Seconds)",
    recommendedVideoStyle: "Fast-Paced, Direct Value, Visual Cut Every 2.5s",
    bestHookStyle: "Curiosity Gap + Relatable Pain Point",
    hurtsPerformance: [
      "Extended intro greetings ('Hey guys, what's up')",
      "Low contrast dark video frames without lighting",
      "Leaving dead silence pauses between sentences"
    ],
    sweetSpotDuration: "24 - 38 Seconds",
    postingPace: "4 to 5 uploads per week"
  };

  // Personalized Content Ideas (10 ideas)
  const contentIdeas: ContentIdeaItem[] = [
    {
      id: "idea-1",
      topic: `3 Big Mistakes Beginners Make in ${category}`,
      whyItWorks: "Negative psychology hooks generate 2.4x higher watch retention than generic positive advice.",
      suggestedHook: `Stop doing this immediately if you want to get better at ${category}...`,
      bestFormat: "Short Video (Reels/Shorts/TikTok)",
      goal: "Hook & Hold Audience Attention",
      targetMetric: "Retention"
    },
    {
      id: "idea-2",
      topic: `The Secret Free Tool Everyone in ${category} Should Use`,
      whyItWorks: "Curiosity and utility trigger high save-rates, signaling value to the algorithm.",
      suggestedHook: `Almost nobody knows this free tool exists for ${category}, and it saves hours...`,
      bestFormat: "Short Video (Reels/Shorts/TikTok)",
      goal: "Generate Massive Bookmarks & Saves",
      targetMetric: "Shares"
    },
    {
      id: "idea-3",
      topic: `How I Would Start in ${category} from Zero in 2026`,
      whyItWorks: "Creates deep aspirational authority and positions you as the go-to mentor to follow.",
      suggestedHook: `If I lost all my followers and had to start ${category} from scratch today, here is day 1...`,
      bestFormat: "Short Video (Reels/Shorts/TikTok)",
      goal: "Convert Profile Viewers into Followers",
      targetMetric: "Profile Visits"
    },
    {
      id: "idea-4",
      topic: `Which One Is Better? [Option A vs Option B]`,
      whyItWorks: "Binary choices create easy, low-friction comment arguments that boost feed velocity.",
      suggestedHook: `I asked 100 creators about this and 80% got it wrong. Which one do you pick?`,
      bestFormat: "Carousel",
      goal: "Drive Rapid Comment Velocity",
      targetMetric: "Comments"
    },
    {
      id: "idea-5",
      topic: `The 60-Second Crash Course on ${category}`,
      whyItWorks: "High information density delivered rapidly triggers replay loops.",
      suggestedHook: `Here is everything you need to know about ${category} in under 45 seconds. Ready?`,
      bestFormat: "Short Video (Reels/Shorts/TikTok)",
      goal: "Drive Over 100% Completion Rate",
      targetMetric: "Retention"
    },
    {
      id: "idea-6",
      topic: `Why Most Advice About ${category} Is Completely Wrong`,
      whyItWorks: "Contrarian takes stand out against standard repetitive feed content.",
      suggestedHook: `You've been lied to about ${category}. Here is the real truth nobody shares...`,
      bestFormat: "Short Video (Reels/Shorts/TikTok)",
      goal: "Trigger Shares & Discussion",
      targetMetric: "Shares"
    },
    {
      id: "idea-7",
      topic: `My Everyday Workflow / Setup for ${category}`,
      whyItWorks: "Behind-the-scenes authenticity builds creator affinity and human connection.",
      suggestedHook: `Behind the scenes of how I build my ${category} projects every single morning...`,
      bestFormat: "Short Video (Reels/Shorts/TikTok)",
      goal: "Build Audience Trust & Loyalty",
      targetMetric: "Profile Visits"
    },
    {
      id: "idea-8",
      topic: `Common ${category} Myth Busted with Real Evidence`,
      whyItWorks: "Evidence-based myth-busting earns instant credibility and bookmarking.",
      suggestedHook: `Everyone thinks [Common Myth] works, but test results show the exact opposite...`,
      bestFormat: "Short Video (Reels/Shorts/TikTok)",
      goal: "Increase Credibility & Bookmark Rate",
      targetMetric: "Shares"
    },
    {
      id: "idea-9",
      topic: `The 3-Step Routine That Changed My ${category} Results`,
      whyItWorks: "Structured numbered steps make complex advice feel immediately doable.",
      suggestedHook: `Steal this exact 3-step checklist to level up your ${category} this week...`,
      bestFormat: "Carousel",
      goal: "Encourage Saves & Profile Clicks",
      targetMetric: "Profile Visits"
    },
    {
      id: "idea-10",
      topic: `Ask Me Anything in the Comments about ${category}`,
      whyItWorks: "Direct creator-to-community Q&A boosts algorithm engagement scores.",
      suggestedHook: `Drop your biggest question about ${category} below and I will reply to every single one!`,
      bestFormat: "Story Series",
      goal: "Max Community Engagement",
      targetMetric: "Comments"
    }
  ];

  // Failed vs Successful Comparison
  const contentComparison: ContentComparison = {
    successfulPost: {
      title: "Top Performing Video (Viral Hook)",
      points: [
        "Started in 0.5s with a high-contrast visual demonstration",
        "Clear 3-word title overlay placed at viewer eye-level",
        "Fast pacing with no breath pauses or fluff introductions",
        "Ended with a clear 'Save this for later' call to action"
      ],
      performanceMetric: "Retention: 78% | Save Rate: 8.4%"
    },
    poorPost: {
      title: "Underperforming Post (Slow Intro)",
      points: [
        "Spent 5 seconds introducing the account before stating the topic",
        "Low lighting with cluttered background visual noise",
        "No on-screen captions for silent feed scrollers",
        "Ended abruptly without an explicit next-step reason to follow"
      ],
      performanceMetric: "Retention: 24% | Save Rate: 0.8%"
    },
    mainReason: "The opening 3 seconds of the weaker post had 60% higher viewer drop-off because it delayed delivering the core promised value.",
    actionableTakeaway: "Apply the fast visual pattern of your top post: eliminate greetings, start with the outcome, and add dynamic captions."
  };

  // Today's 3-Action Plan (Fix My Account)
  const todayActionPlan: TodayActionTask[] = [
    {
      id: "task-1",
      title: "Fix Your 0–3 Second Video Hook",
      impact: "Very High",
      difficulty: "Easy",
      timeRequired: "15 Minutes",
      stepGuide: [
        "Take your next video idea and write 3 different hook variations.",
        "Pick the one that creates the most curiosity without clickbait.",
        "Ensure your first frame shows the core subject matter in bright lighting."
      ]
    },
    {
      id: "task-2",
      title: "Optimize Your Bio & Profile Positioning",
      impact: "High",
      difficulty: "Easy",
      timeRequired: "10 Minutes",
      stepGuide: [
        "Replace vague hobby descriptions with who you help and what you teach.",
        "Add a clear arrow pointing down to your link or top pinned series.",
        "Select your 3 best posts and pin them to your profile top grid."
      ]
    },
    {
      id: "task-3",
      title: "Create One Video on Your Proven Pillar Topic",
      impact: "High",
      difficulty: "Medium",
      timeRequired: "30 Minutes",
      stepGuide: [
        `Record a 30-second breakdown on '${contentDNA.bestTopics[0]}'.`,
        "Cut out every silence and pause during editing.",
        "End with: 'Which one do you use? Let me know below!'"
      ]
    }
  ];

  // 7-Day Growth Action Plan
  const sevenDayPlan: DayActionPlan[] = [
    {
      day: 1,
      title: "The Curiosity Hook Reel",
      type: "Hook Optimization",
      topic: contentIdeas[0].topic,
      hookIdea: contentIdeas[0].suggestedHook,
      mainGoal: "Eliminate early 3-second viewer drop-off",
      format: "Short Video (25s)",
      timeToCreate: "30 min"
    },
    {
      day: 2,
      title: "The Saveable Value Resource",
      type: "Save Multiplier",
      topic: contentIdeas[1].topic,
      hookIdea: contentIdeas[1].suggestedHook,
      mainGoal: "Maximize bookmark saves and algorithmic utility score",
      format: "Short Video or Carousel",
      timeToCreate: "25 min"
    },
    {
      day: 3,
      title: "The Relatable Mistake Breakdown",
      type: "Problem Identification",
      topic: `Why 90% of creators fail at ${category}`,
      hookIdea: `If you are trying to learn ${category}, stop making this one mistake...`,
      mainGoal: "Build viewer trust & credibility",
      format: "Short Video (30s)",
      timeToCreate: "35 min"
    },
    {
      day: 4,
      title: "Interactive Debate / Choice Poll",
      type: "Comment Velocity",
      topic: contentIdeas[3].topic,
      hookIdea: contentIdeas[3].suggestedHook,
      mainGoal: "Drive high comment reply velocity",
      format: "Short Video / Carousel",
      timeToCreate: "20 min"
    },
    {
      day: 5,
      title: "The 45-Second Fast Tutorial",
      type: "High Retention Pacing",
      topic: contentIdeas[4].topic,
      hookIdea: contentIdeas[4].suggestedHook,
      mainGoal: "Achieve over 80% average watch percentage",
      format: "Fast-Paced Short",
      timeToCreate: "30 min"
    },
    {
      day: 6,
      title: "Behind-The-Scenes Authority Post",
      type: "Community Affinity",
      topic: contentIdeas[6].topic,
      hookIdea: contentIdeas[6].suggestedHook,
      mainGoal: "Convert profile visitors into loyal followers",
      format: "Authentic Video",
      timeToCreate: "25 min"
    },
    {
      day: 7,
      title: "Weekly Review & Milestone Q&A",
      type: "Audience Interaction",
      topic: contentIdeas[9].topic,
      hookIdea: contentIdeas[9].suggestedHook,
      mainGoal: "Deepen relationship with new week 1 followers",
      format: "Story + Reel CTA",
      timeToCreate: "20 min"
    }
  ];

  return {
    username: cleanUsername,
    platform,
    displayName: cleanUsername.replace("@", ""),
    avatarUrl: `https://api.dicebear.com/7.x/identicon/svg?seed=${cleanUsername}`,
    category,
    isDemo,
    scanTimestamp: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    growthHealthScore,
    growthStatus: growthHealthScore > 75 ? "Good" : growthHealthScore > 65 ? "Needs Attention" : "Critical Growth Stalling",
    biggestProblem: primaryProblem,
    top3Problems,
    growthLeak,
    contentDNA,
    contentIdeas,
    contentComparison,
    todayActionPlan,
    sevenDayPlan,
    estimatedMetrics: {
      followersText: isDemo ? "8.4K - 12K" : "Active Public Profile",
      viewsText: isDemo ? "1.2K - 3.5K / post" : "Accessible Post Sample",
      engagementRateText: isDemo ? "3.4%" : "Calculated Baseline",
      conversionRateText: "2.8% (Benchmark: 5.5%)"
    }
  };
}

export function analyzeBeforeYouPost(topic: string, title: string, hook: string, caption: string): BeforeYouPostAnalysis {
  let score = 65;
  const good: string[] = [];
  const improvements: string[] = [];

  const hookLower = hook.toLowerCase();

  // Hook quality
  if (hook.length > 10 && (hookLower.includes("stop") || hookLower.includes("mistake") || hookLower.includes("secret") || hookLower.includes("how") || hookLower.includes("why") || hook.includes("?"))) {
    score += 12;
    good.push("Strong curiosity or pattern-interrupt keyword in the hook.");
  } else {
    score -= 8;
    improvements.push("The hook is too passive. Add a provocative question, mistake alert, or surprising stat.");
  }

  // Length check
  if (hook.split(" ").length <= 14) {
    score += 8;
    good.push("Hook length is punchy and can be delivered in under 2.5 seconds.");
  } else {
    score -= 6;
    improvements.push("Hook is too long. Keep the initial spoken sentence under 12 words.");
  }

  // Topic clarity
  if (topic.trim().length > 3) {
    good.push("Clear core subject matter identified.");
  } else {
    improvements.push("Subject matter needs a sharper niche definition.");
  }

  // Caption CTA
  if (caption.includes("?") || caption.toLowerCase().includes("comment") || caption.toLowerCase().includes("save") || caption.toLowerCase().includes("share")) {
    score += 8;
    good.push("Caption contains an explicit call-to-action.");
  } else {
    score -= 5;
    improvements.push("Caption lacks an explicit engagement prompt (ask a question or prompt a save).");
  }

  // Clamp score
  const finalScore = Math.min(95, Math.max(45, score));

  return {
    score: finalScore,
    whatIsGood: good.length > 0 ? good : ["Clear foundational concept with positive educational intent."],
    whatNeedsImprovement: improvements.length > 0 ? improvements : ["Add dynamic sound-effects during the opening second to maximize retention."],
    improvedHook: hook.trim().length > 0 
      ? `Stop scrolling if you care about ${topic || "this"}! Here is the one thing 90% get wrong...`
      : `The secret truth about ${topic || "this topic"} nobody is talking about...`,
    improvedTitle: title.trim().length > 0
      ? `🚨 The 60-Second ${topic || "Master"} Blueprint`
      : `3 ${topic || "Creator"} Mistakes to Avoid in 2026`,
    improvedCaption: `${caption ? caption.slice(0, 100) : "Save this before your next upload!"} 💡 Which part surprised you most? Drop your thoughts below! 👇\n\n#growth #${(topic || "creator").replace(/\s+/g, "").toLowerCase()} #tips`,
    improvedCTA: "Save this post for later & follow for daily 30-second breakdowns! 🚀"
  };
}
