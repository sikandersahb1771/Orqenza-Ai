import { 
  GrammarAnalysisResult, 
  GrammarMistake, 
  GrammarScores, 
  ToneReport, 
  RewritesCollection, 
  TransformationsCollection 
} from "@/src/types/grammar";
import { authFetch } from "./auth-store";

// Common British to American and American to British word mappings
export const DIALECT_MAPPINGS: Array<{ us: string; uk: string }> = [
  { us: "color", uk: "colour" },
  { us: "colors", uk: "colours" },
  { us: "colored", uk: "coloured" },
  { us: "flavor", uk: "flavour" },
  { us: "flavors", uk: "flavours" },
  { us: "neighbor", uk: "neighbour" },
  { us: "neighbors", uk: "neighbours" },
  { us: "favorite", uk: "favourite" },
  { us: "favorites", uk: "favourites" },
  { us: "honor", uk: "honour" },
  { us: "behavior", uk: "behaviour" },
  { us: "organize", uk: "organise" },
  { us: "organized", uk: "organised" },
  { us: "organizing", uk: "organising" },
  { us: "organization", uk: "organisation" },
  { us: "realize", uk: "realise" },
  { us: "realized", uk: "realised" },
  { us: "analyze", uk: "analyse" },
  { us: "analyzed", uk: "analysed" },
  { us: "center", uk: "centre" },
  { us: "centers", uk: "centres" },
  { us: "theater", uk: "theatre" },
  { us: "theaters", uk: "theatres" },
  { us: "meter", uk: "metre" },
  { us: "meters", uk: "metres" },
  { us: "defense", uk: "defence" },
  { us: "offense", uk: "offence" },
  { us: "license", uk: "licence" },
  { us: "traveling", uk: "travelling" },
  { us: "traveled", uk: "travelled" },
  { us: "traveler", uk: "traveller" },
  { us: "canceled", uk: "cancelled" },
  { us: "canceling", uk: "cancelling" },
  { us: "apartment", uk: "flat" },
  { us: "elevator", uk: "lift" },
  { us: "fall", uk: "autumn" },
  { us: "gas", uk: "petrol" },
  { us: "truck", uk: "lorry" },
  { us: "cookie", uk: "biscuit" },
  { us: "fries", uk: "chips" }
];

export function convertDialect(text: string, target: "uk" | "us"): string {
  let result = text;
  for (const map of DIALECT_MAPPINGS) {
    if (target === "uk") {
      const regex = new RegExp(`\\b${map.us}\\b`, "gi");
      result = result.replace(regex, (match) => {
        return match[0] === match[0].toUpperCase()
          ? map.uk.charAt(0).toUpperCase() + map.uk.slice(1)
          : map.uk;
      });
    } else {
      const regex = new RegExp(`\\b${map.uk}\\b`, "gi");
      result = result.replace(regex, (match) => {
        return match[0] === match[0].toUpperCase()
          ? map.us.charAt(0).toUpperCase() + map.us.slice(1)
          : map.us;
      });
    }
  }
  return result;
}

// Convert Active to Passive voice or vice versa using heuristic parsing
export function convertVoice(text: string, target: "active" | "passive"): string {
  const trimmed = text.trim();
  
  // Simple heuristic checks for active vs passive
  const passiveRegex = /\b(is|am|are|was|were|been|being)\s+([a-zA-Z]+ed|[a-zA-Z]+en|done|written|completed|eaten|made|seen)\s+by\s+([^.!?]+)/i;
  const passiveMatch = trimmed.match(passiveRegex);

  if (target === "active" && passiveMatch) {
    // "The project was completed by the student." -> "The student completed the project."
    const verb = passiveMatch[2];
    const agent = passiveMatch[3].trim();
    const subject = trimmed.substring(0, passiveMatch.index).trim();
    
    // Capitalize agent as new subject
    const capAgent = agent.charAt(0).toUpperCase() + agent.slice(1);
    const lowerSubject = subject.charAt(0).toLowerCase() + subject.slice(1);
    
    return `${capAgent} ${verb} ${lowerSubject}.`;
  }

  if (target === "passive") {
    // Active pattern: "The student completed the project." -> "The project was completed by the student."
    const activeRegex = /^([A-Z][a-zA-Z0-9\s]+?)\s+(completed|created|wrote|designed|built|solved|analyzed|broke|discovered|painted|invented|delivered|finished)\s+([a-zA-Z0-9\s]+?)(\.|\!|\?)?$/i;
    const activeMatch = trimmed.match(activeRegex);
    if (activeMatch) {
      const subject = activeMatch[1].trim();
      const pastVerb = activeMatch[2].trim();
      let object = activeMatch[3].trim();
      
      const capObject = object.charAt(0).toUpperCase() + object.slice(1);
      const lowerSubject = subject.charAt(0).toLowerCase() + subject.slice(1);
      
      // Determine was vs were
      const isPlural = object.endsWith("s") && !object.endsWith("ss");
      const aux = isPlural ? "were" : "was";
      
      return `${capObject} ${aux} ${pastVerb} by ${lowerSubject}.`;
    }
  }

  return trimmed;
}

// Convert Direct speech to Indirect speech or vice versa
export function convertSpeech(text: string, target: "direct" | "indirect"): string {
  const trimmed = text.trim();

  if (target === "indirect") {
    // "She said, 'I am learning AI today.'" -> "She said that she was learning AI that day."
    const quoteMatch = trimmed.match(/^([^,]+),\s*["']([^"']+)["']\.?$/i);
    if (quoteMatch) {
      const speaker = quoteMatch[1].trim();
      let content = quoteMatch[2].trim();

      // Transform pronouns and tenses
      content = content
        .replace(/\bI am\b/gi, "she was")
        .replace(/\bI have\b/gi, "she had")
        .replace(/\bI will\b/gi, "she would")
        .replace(/\bI can\b/gi, "she could")
        .replace(/\bmy\b/gi, "her")
        .replace(/\btoday\b/gi, "that day")
        .replace(/\bnow\b/gi, "then")
        .replace(/\btomorrow\b/gi, "the following day");

      const lowerContent = content.charAt(0).toLowerCase() + content.slice(1);
      return `${speaker} that ${lowerContent}.`;
    }
  }

  if (target === "direct") {
    // "She said that she was learning AI." -> 'She said, "I am learning AI."'
    const reportedMatch = trimmed.match(/^([^\s]+ said)\s+that\s+([^.]+)\.?$/i);
    if (reportedMatch) {
      const speaker = reportedMatch[1];
      let content = reportedMatch[2].trim();
      content = content
        .replace(/\b(?:he|she) was\b/gi, "I am")
        .replace(/\b(?:he|she) had\b/gi, "I have")
        .replace(/\b(?:he|she) would\b/gi, "I will")
        .replace(/\b(?:he|she) could\b/gi, "I can")
        .replace(/\b(?:his|her)\b/gi, "my")
        .replace(/\bthat day\b/gi, "today")
        .replace(/\bthen\b/gi, "now");

      const capContent = content.charAt(0).toUpperCase() + content.slice(1);
      return `${speaker}, "${capContent}."`;
    }
  }

  return trimmed;
}

// Local smart analyzer fallback if offline or server API unavailable
export function analyzeGrammarLocally(text: string): GrammarAnalysisResult {
  const trimmed = text.trim();
  const mistakes: GrammarMistake[] = [];
  let corrected = trimmed;

  // 1. Check "He/She/It go" -> "He/She/It goes"
  const subjVerbRules = [
    {
      regex: /\b(he|she|it)\s+go\b/gi,
      replacement: "$1 goes",
      origSample: "go",
      corrSample: "goes",
      type: "grammar" as const,
      explanation: "Subject-verb agreement: In simple present tense with third-person singular subjects (he, she, it), the verb takes '-es' (goes instead of go).",
      rule: "Third-Person Singular Present Tense"
    },
    {
      regex: /\b(he|she|it)\s+do\b/gi,
      replacement: "$1 does",
      origSample: "do",
      corrSample: "does",
      type: "grammar" as const,
      explanation: "In simple present tense, third-person singular subjects require 'does' rather than 'do'.",
      rule: "Third-Person Singular Auxiliary"
    },
    {
      regex: /\b(he|she|it)\s+have\b/gi,
      replacement: "$1 has",
      origSample: "have",
      corrSample: "has",
      type: "grammar" as const,
      explanation: "Third-person singular subjects use 'has' for possession and present perfect tense, not 'have'.",
      rule: "Irregular Singular Verb Conjugation"
    },
    {
      regex: /\b(they|we|you)\s+is\b/gi,
      replacement: "$1 are",
      origSample: "is",
      corrSample: "are",
      type: "grammar" as const,
      explanation: "Plural subjects (they, we) and second-person 'you' take the plural verb 'are'.",
      rule: "Plural Subject-Verb Concord"
    },
    {
      regex: /\bI\s+is\b/gi,
      replacement: "I am",
      origSample: "is",
      corrSample: "am",
      type: "grammar" as const,
      explanation: "First-person singular 'I' pairs exclusively with the auxiliary verb 'am'.",
      rule: "First-Person Singular Concord"
    },
    {
      regex: /\bI\s+are\b/gi,
      replacement: "I am",
      origSample: "are",
      corrSample: "am",
      type: "grammar" as const,
      explanation: "The first-person pronoun 'I' must use 'am', never 'are'.",
      rule: "First-Person Singular Concord"
    }
  ];

  subjVerbRules.forEach((rule, idx) => {
    if (rule.regex.test(corrected)) {
      const match = corrected.match(rule.regex);
      const originalSnippet = match ? match[0] : rule.origSample;
      corrected = corrected.replace(rule.regex, rule.replacement);
      const correctedSnippet = originalSnippet.replace(rule.regex, rule.replacement);

      mistakes.push({
        id: `rule-${idx}`,
        type: rule.type,
        original: originalSnippet,
        corrected: correctedSnippet,
        explanation: rule.explanation,
        rule: rule.rule
      });
    }
  });

  // 2. Common spelling typos
  const spellingDictionary: Record<string, string> = {
    "teh": "the",
    "recieve": "receive",
    "recieved": "received",
    "seperate": "separate",
    "definately": "definitely",
    "occured": "occurred",
    "untill": "until",
    "writting": "writing",
    "goverment": "government",
    "tommorow": "tomorrow",
    "beleive": "believe",
    "alot": "a lot",
    "accomodate": "accommodate",
    "truely": "truly"
  };

  Object.entries(spellingDictionary).forEach(([typo, fix], idx) => {
    const typoRegex = new RegExp(`\\b${typo}\\b`, "gi");
    if (typoRegex.test(corrected)) {
      corrected = corrected.replace(typoRegex, (match) => {
        return match[0] === match[0].toUpperCase()
          ? fix.charAt(0).toUpperCase() + fix.slice(1)
          : fix;
      });
      mistakes.push({
        id: `spell-${idx}`,
        type: "spelling",
        original: typo,
        corrected: fix,
        explanation: `Common spelling mistake detected. '${typo}' is misspelled; the correct spelling is '${fix}'.`,
        rule: "Spelling Accuracy"
      });
    }
  });

  // 3. Punctuation checks (ending dot, capital start)
  if (corrected.length > 0 && !/[.!?]$/.test(corrected)) {
    corrected += ".";
    mistakes.push({
      id: "punct-end",
      type: "punctuation",
      original: trimmed,
      corrected: corrected,
      explanation: "Sentences must conclude with appropriate terminating punctuation (full stop, question mark, or exclamation).",
      rule: "Terminal Punctuation"
    });
  }

  // Capitalize first letter of sentences
  corrected = corrected.replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, pre, letter) => {
    return pre + letter.toUpperCase();
  });

  // Calculate statistics & scores
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length || 1;
  const charCount = trimmed.length;
  const sentenceCount = (trimmed.match(/[.!?]+/g) || []).length || 1;
  const avgWordLength = charCount / wordCount;

  const grammarScore = Math.max(65, Math.min(98, Math.round(100 - mistakes.length * 8)));
  const clarityScore = Math.max(70, Math.min(95, Math.round(92 - (avgWordLength > 6 ? 10 : 0))));
  const vocabScore = Math.max(68, Math.min(94, Math.round(78 + Math.min(15, wordCount / 5))));
  const readabilityScore = Math.max(72, Math.min(96, Math.round(90 - (wordCount / sentenceCount > 20 ? 12 : 0))));

  const scores: GrammarScores = {
    grammar: grammarScore,
    clarity: clarityScore,
    vocabulary: vocabScore,
    readability: readabilityScore
  };

  const toneReport: ToneReport = {
    primary: wordCount > 25 ? "Professional" : "Conversational",
    clarityPercent: clarityScore,
    grammarPercent: grammarScore,
    readabilityLevel: readabilityScore > 85 ? "Easy" : readabilityScore > 75 ? "Medium" : "Advanced",
    notes: "Direct and straightforward delivery with clear messaging."
  };

  const vocabSuggestions = [
    { original: "good", improved: "exceptional", reason: "Adds professional weight and nuance" },
    { original: "big", improved: "substantial", reason: "Conveys exact magnitude" },
    { original: "help", improved: "facilitate", reason: "Enhances executive tone" },
    { original: "make", improved: "construct", reason: "More vivid and tangible" }
  ].filter(v => new RegExp(`\\b${v.original}\\b`, "i").test(trimmed));

  const rewrites: RewritesCollection = {
    improved: corrected,
    shortened: words.length > 8 ? words.slice(0, Math.ceil(words.length * 0.7)).join(" ") + "." : corrected,
    expanded: `${corrected} Furthermore, this ensures optimal clarity and structural coherence throughout the narrative.`,
    simplified: corrected.replace(/substantial/gi, "large").replace(/facilitate/gi, "help").replace(/exceptional/gi, "very good"),
    paraphrased: `In other words, ${corrected.toLowerCase()}`
  };

  const transformations: TransformationsCollection = {
    activeVoice: convertVoice(corrected, "active"),
    passiveVoice: convertVoice(corrected, "passive"),
    directSpeech: convertSpeech(corrected, "direct"),
    indirectSpeech: convertSpeech(corrected, "indirect"),
    britishEnglish: convertDialect(corrected, "uk"),
    americanEnglish: convertDialect(corrected, "us")
  };

  return {
    originalText: text,
    correctedText: corrected,
    tone: toneReport,
    scores,
    mistakes,
    vocabularySuggestions: vocabSuggestions,
    rewrites,
    transformations,
    source: "local-synthesizer"
  };
}

/**
 * Main service to request complete grammar & linguistic analysis
 * Communicates with server /api/gemini/grammar or falls back to smart local linguistic engine
 */
export async function analyzeGrammar(text: string): Promise<GrammarAnalysisResult> {
  if (!text || !text.trim()) {
    throw new Error("Text cannot be empty");
  }

  try {
    const res = await authFetch("/api/gemini/grammar", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text })
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.correctedText) {
        return {
          ...data,
          originalText: text,
          source: data.source || "gemini-api"
        };
      }
    }
  } catch (err) {
    console.warn("Failed calling /api/gemini/grammar, executing local linguistic engine:", err);
  }

  // Graceful local fallback
  return analyzeGrammarLocally(text);
}
