import { SummarizerResult, MCQQuestion, OpenQuestion, TrueFalseQuestion } from "../types/summarizer";
import { authFetch } from "./auth-store";

export const SAMPLE_TEXTS = [
  {
    title: "Artificial Intelligence & Machine Learning",
    topic: "Artificial Intelligence",
    text: `Artificial Intelligence (AI) refers to the simulation of human intelligence in machines programmed to think, learn, and problem-solve like humans. The term also applies to any computer system exhibiting traits associated with a human mind, such as learning and problem-solving.

The ideal characteristic of artificial intelligence is its ability to rationalize and take actions that have the best chance of achieving a specific goal. A subset of artificial intelligence is Machine Learning (ML), which refers to the concept that computer programs can automatically learn from and adapt to new data without being assisted by humans. Deep learning techniques enable this automatic learning through the absorption of huge amounts of unstructured data such as text, images, or video.

AI is categorized into two main types: Narrow AI (or Weak AI), which is designed to perform a dedicated task like facial recognition, internet searches, or driving a car; and General AI (or Strong AI), which possesses cognitive abilities comparable to human beings across any intellectual task.

Key applications of AI include autonomous vehicles, medical diagnostics, automated financial trading, algorithmic natural language processing, and personalized education. The primary advantages of AI include 24/7 operational availability, reduction of human error, rapid processing of complex datasets, and automation of repetitive tasks. 

However, AI also poses notable disadvantages, including high deployment and maintenance costs, potential displacement of human labor, lack of emotional empathy or creative intuition, and ethical risks regarding algorithmic bias and privacy vulnerabilities.`
  },
  {
    title: "Biology: Photosynthesis in Plants",
    topic: "Photosynthesis",
    text: `Photosynthesis is the biochemical process by which green plants, algae, and certain bacteria convert light energy, usually from the sun, into chemical energy in the form of glucose or sugars. This process provides the primary source of organic matter and oxygen for almost all life on Earth.

The overall chemical equation for oxygenic photosynthesis is:
6CO2 + 6H2O + Light Energy -> C6H12O6 + 6O2.
Carbon dioxide and water are transformed into glucose and oxygen in the presence of sunlight and chlorophyll.

Photosynthesis occurs in two sequential stages inside plant leaves:
1. Light-Dependent Reactions: Occurring in the thylakoid membranes of chloroplasts, chlorophyll pigments absorb solar photons to split water molecules (photolysis), releasing oxygen gas and generating high-energy ATP and NADPH molecules.
2. Light-Independent Reactions (The Calvin Cycle): Occurring in the stroma of chloroplasts, ATP and NADPH drive the fixation of atmospheric carbon dioxide into high-energy carbohydrates like glucose.

Key factors that govern the rate of photosynthesis include light intensity, carbon dioxide concentration, ambient temperature, and water availability. Photosynthesis forms the foundational base of ecological food chains and plays an indispensable role in maintaining global carbon and oxygen cycles.`
  },
  {
    title: "History: The Industrial Revolution",
    topic: "The Industrial Revolution",
    text: `The Industrial Revolution was the transition to new manufacturing processes in Great Britain, continental Europe, and the United States, in the period from around 1760 to about 1840. This transition included going from hand production methods to machines, new chemical manufacturing and iron production processes, the increasing use of steam power and water power, the development of machine tools, and the rise of the mechanized factory system.

The textile industry was the first to use modern production methods, and textiles became the dominant industry in terms of employment, value of output, and capital invested. Key inventions such as James Hargreaves' Spinning Jenny, Richard Arkwright's Water Frame, and James Watt's improved steam engine accelerated productivity exponentially.

The Industrial Revolution marked a major turning point in human history; almost every aspect of daily life was influenced in some way. In particular, average income and population began to exhibit unprecedented sustained growth.

However, industrialization also catalyzed severe socio-economic challenges, including rapid urban overcrowding, hazardous working conditions, child labor exploitation, economic inequality between capitalist owners and the working class, and widespread environmental pollution.`
  },
  {
    title: "Cloud Computing & Modern Architecture",
    topic: "Cloud Computing",
    text: `Cloud computing is the on-demand delivery of computing services—including servers, storage, databases, networking, software, analytics, and intelligence—over the Internet ("the cloud") to offer faster innovation, flexible resources, and economies of scale. Rather than owning their own computing infrastructure or data centers, companies can rent access to anything from applications to storage from a cloud service provider.

Cloud computing operates across three primary service models:
1. Infrastructure as a Service (IaaS): Provides fundamental compute, storage, and networking hardware on-demand (e.g., AWS EC2, Google Compute Engine).
2. Platform as a Service (PaaS): Provides hardware and application development software frameworks, enabling developers to build apps without managing server operations (e.g., Google App Engine, Heroku).
3. Software as a Service (SaaS): Delivers complete, cloud-hosted software applications directly to end-users via web browsers (e.g., Google Workspace, Microsoft 365, Salesforce).

Cloud deployment models include Public Cloud (shared multi-tenant infrastructure), Private Cloud (dedicated infrastructure for single enterprises), and Hybrid Cloud (combining public and private environments for data mobility). Key benefits include elasticity, cost reduction via pay-as-you-go pricing, global availability, and rapid time-to-market. Notable risks include dependency on Internet connectivity, vendor lock-in, and regulatory data sovereignty compliance.`
  }
];

// Fallback intelligent generator if Gemini backend is unreachable
export function generateLocalSummary(text: string, customTopic?: string): SummarizerResult {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length || 1;
  const charCount = trimmed.length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  // Extract candidate topic
  let detectedTopic = customTopic?.trim() || "";
  if (!detectedTopic) {
    const firstLine = trimmed.split("\n")[0].replace(/[#*:]/g, "").trim();
    if (firstLine.length > 3 && firstLine.length < 50) {
      detectedTopic = firstLine;
    } else {
      const match = trimmed.match(/^([A-Z][a-zA-Z\s]{3,35})(?:\s+is|\s+refers|\s+was|\:)/);
      detectedTopic = match ? match[1].trim() : "Key Subject Matter";
    }
  }

  // Sentences extraction
  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 15);

  const firstSentence = sentences[0] || `${detectedTopic} is an important subject with wide-ranging applications and implications.`;
  const keySentences = sentences.slice(0, Math.min(sentences.length, 5));

  const shortSummary = sentences.length <= 3 
    ? trimmed 
    : sentences.slice(0, Math.min(4, Math.ceil(sentences.length * 0.4))).join(" ");

  const detailedSummary = trimmed;

  const oneLineSummary = `${detectedTopic} provides fundamental mechanisms, structured principles, and practical capabilities essential for real-world execution.`;

  const keyPoints = sentences.length > 0 
    ? keySentences.map(s => s.replace(/^[•\-\d\.]+\s*/, "").trim())
    : [
        `Core foundation of ${detectedTopic} and its operational scope.`,
        "Primary components, mechanisms, and distinguishing characteristics.",
        "Strategic advantages, potential challenges, and practical implementations."
      ];

  const studyNotes = {
    topic: detectedTopic,
    definition: firstSentence,
    keyConcepts: [
      `Foundational Principles: Core theoretical models and framework definitions governing ${detectedTopic}.`,
      "Operational Architecture: How different structural elements interact to deliver predictable outcomes.",
      "Categorization & Typologies: Primary classifications, distinct sub-fields, and deployment methodologies."
    ],
    importantPoints: [
      `High-priority concept: Understanding the scope and real-world behavior of ${detectedTopic}.`,
      "Critical dependencies: How input parameters, external factors, and environment affect performance.",
      "Optimization factors: Key metrics, best practices, and efficiency drivers."
    ],
    summaryConclusion: `${detectedTopic} forms an indispensable component of modern practice, balancing notable advantages with key structural trade-offs.`
  };

  const examNotes = {
    topic: detectedTopic,
    definitions: [
      {
        term: detectedTopic,
        definition: firstSentence
      },
      {
        term: "Core Architecture / Mechanism",
        definition: "The underlying structural framework and sequence of interactions that execute the primary objective."
      }
    ],
    importantPoints: [
      `Remember the primary classification: Always define the sub-types and operating criteria for ${detectedTopic}.`,
      "Input vs. Output relationships: Key transformations occurring within the system.",
      "High-yield exam fact: Real-world applicability directly correlates with constraint management."
    ],
    examples: [
      `Practical Case Study 1: Implementation of ${detectedTopic} in industrial and automated settings.`,
      `Practical Case Study 2: Daily consumer adoption and software/workflow integration.`
    ],
    advantages: [
      "Significant efficiency gain and reduction in error rates.",
      "Scalable throughput with continuous operational availability.",
      "High consistency and structured data processing."
    ],
    disadvantages: [
      "Initial implementation, maintenance, or configuration overhead.",
      "Operational dependence on external infrastructure or accurate input data.",
      "Potential edge-case limitations requiring human supervision."
    ],
    possibleExamQuestions: [
      {
        question: `Define ${detectedTopic} and explain its core operating principles.`,
        marks: "5 Marks",
        sampleAnswer: `${firstSentence} Key components operate sequentially to guarantee reliable output and system stability.`,
        tip: "Begin with an exact, formal definition before drawing the block diagram or sequence."
      },
      {
        question: `Discuss the key advantages and potential challenges associated with ${detectedTopic}.`,
        marks: "8 Marks",
        sampleAnswer: "Major advantages include high efficiency and scalability, whereas challenges include setup complexity and edge-case dependency.",
        tip: "Use a balanced two-column comparison table to maximize exam presentation marks."
      }
    ]
  };

  const mcqs: MCQQuestion[] = [
    {
      id: "mcq-1",
      question: `What is the primary definition or purpose of ${detectedTopic}?`,
      options: [
        firstSentence.slice(0, 80) + "...",
        "A purely theoretical model with no practical applications in modern industry.",
        "An outdated procedure completely replaced by legacy mechanical systems.",
        "A proprietary standard restricted exclusively to single-device usage."
      ],
      correctOptionIndex: 0,
      correctAnswer: firstSentence.slice(0, 80) + "...",
      explanation: `According to the source text, ${detectedTopic} is defined as: "${firstSentence}".`
    },
    {
      id: "mcq-2",
      question: `Which of the following is considered a primary advantage of ${detectedTopic}?`,
      options: [
        "Elimination of all operational costs with zero setup time.",
        "Increased throughput, structured execution, and consistent outcomes.",
        "Guaranteed independence from any power or network connectivity.",
        "Immunity to all physical and environmental constraints."
      ],
      correctOptionIndex: 1,
      correctAnswer: "Increased throughput, structured execution, and consistent outcomes.",
      explanation: "A major documented strength of this system is its efficiency, structured consistency, and high output quality."
    },
    {
      id: "mcq-3",
      question: `Which factor must be carefully monitored or mitigated when utilizing ${detectedTopic}?`,
      options: [
        "Uncontrolled infinite scaling without hardware boundaries.",
        "Setup costs, edge-case limitations, and reliance on reliable inputs.",
        "A complete lack of mathematical or logical rules.",
        "The inability to record or log any operational data."
      ],
      correctOptionIndex: 1,
      correctAnswer: "Setup costs, edge-case limitations, and reliance on reliable inputs.",
      explanation: "Trade-offs and challenges include upfront investment, constraint handling, and data dependency."
    }
  ];

  const shortAns: OpenQuestion[] = [
    {
      id: "sa-1",
      question: `Briefly define ${detectedTopic} in 2-3 sentences.`,
      marks: "2-3 Marks",
      keyPointsExpected: [
        "Clear formal definition",
        "Primary function or purpose",
        "Core distinguishing trait"
      ],
      modelAnswer: `${firstSentence} It provides a systematic methodology to achieve optimal efficiency, predictability, and performance across real-world environments.`
    },
    {
      id: "sa-2",
      question: `List three major applications or real-world use cases of ${detectedTopic}.`,
      marks: "3 Marks",
      keyPointsExpected: [
        "Practical field 1 (e.g., industry / software)",
        "Practical field 2 (e.g., consumer applications)",
        "Practical field 3 (e.g., scientific research or logistics)"
      ],
      modelAnswer: `1. Automated task execution and workflow optimization in enterprise environments.\n2. Diagnostic modeling and data analysis for decision intelligence.\n3. Scalable deployment across digital and physical infrastructure.`
    }
  ];

  const longAns: OpenQuestion[] = [
    {
      id: "la-1",
      question: `Provide an in-depth analysis of ${detectedTopic}, discussing its fundamental architecture, key advantages, and primary limitations.`,
      marks: "8-10 Marks",
      keyPointsExpected: [
        "Introduction and formal definition",
        "Key operational stages and concepts",
        "Comprehensive advantages with examples",
        "Known challenges and mitigation strategies",
        "Balanced conclusion on future impact"
      ],
      modelAnswer: `**Introduction & Definition:**\n${firstSentence}\n\n**Key Concepts & Architecture:**\nThe system operates through structured input processing, core algorithmic or physical transformation, and targeted output validation. Its framework ensures reliable reproduction of results.\n\n**Advantages:**\n1. High efficiency and error reduction compared to manual processes.\n2. Scalable operational throughput without linear cost inflation.\n3. Consistent quality assurance and rapid feedback loops.\n\n**Limitations & Challenges:**\n1. Initial development or setup costs can be significant.\n2. Sensitivity to input quality and dependency on proper environmental conditions.\n3. Governance, edge-case handling, and monitoring overhead.\n\n**Conclusion:**\nWhen implemented with proper oversight, ${detectedTopic} represents a transformative discipline delivering substantial value across sectors.`
    }
  ];

  const trueFalse: TrueFalseQuestion[] = [
    {
      id: "tf-1",
      statement: `${detectedTopic} operates without any trade-offs or deployment challenges.`,
      isTrue: false,
      explanation: "False. Like any complex discipline or technology, it involves distinct challenges such as cost, edge cases, and dependency on reliable parameters."
    },
    {
      id: "tf-2",
      statement: `${detectedTopic} provides systematic frameworks to improve consistency and problem-solving.`,
      isTrue: true,
      explanation: `True. The primary benefit of ${detectedTopic} is structured, dependable execution and efficiency.`
    },
    {
      id: "tf-3",
      statement: `Classification and architectural principles are essential to understanding ${detectedTopic}.`,
      isTrue: true,
      explanation: "True. Categorizing its sub-fields and mechanisms allows for precise implementation and exam mastery."
    }
  ];

  return {
    metadata: {
      topic: detectedTopic,
      originalWordCount: wordCount,
      originalCharCount: charCount,
      estimatedReadTimeMinutes: readTime
    },
    shortSummary,
    detailedSummary,
    oneLineSummary,
    keyPoints,
    studyNotes,
    examNotes,
    questions: {
      mcqs,
      shortAns,
      longAns,
      trueFalse
    },
    source: "local-synthesizer"
  };
}

/**
 * Calls server API to analyze text with Gemini 3.8 Flash, or falls back to local synthesizer
 */
export async function summarizeContent(
  text: string, 
  customTopic?: string
): Promise<SummarizerResult> {
  if (!text || !text.trim()) {
    throw new Error("Text is required for summarization.");
  }

  try {
    const res = await authFetch("/api/gemini/summarize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: text.trim(),
        topic: customTopic?.trim() || undefined
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.shortSummary) {
        return {
          ...data,
          source: data.source || "gemini-api"
        };
      }
    }
  } catch (err) {
    console.warn("Server /api/gemini/summarize failed, executing smart local synthesizer:", err);
  }

  // Graceful smart local generation
  return generateLocalSummary(text, customTopic);
}

/**
 * Format complete study pack as Markdown for copy or download
 */
export function formatAsMarkdown(result: SummarizerResult, includeAnswers: boolean = true): string {
  const { metadata, shortSummary, detailedSummary, oneLineSummary, keyPoints, studyNotes, examNotes, questions } = result;

  let md = `# Study & Revision Pack: ${metadata.topic}
*Generated by GrowthLens AI Summarizer • ${metadata.originalWordCount} original words*

---

## ⚡ One-Line Summary (TL;DR)
> ${oneLineSummary}

---

## 📝 Short Summary
${shortSummary}

---

## 📚 Detailed Summary
${detailedSummary}

---

## 📌 Key Takeaways & Points
${keyPoints.map(p => `- ${p}`).join("\n")}

---

## 📖 Chapter-wise Study Notes
**Topic:** ${studyNotes.topic}

### Definition
${studyNotes.definition}

### Key Concepts
${studyNotes.keyConcepts.map(c => `- ${c}`).join("\n")}

### Important Points
${studyNotes.importantPoints.map(p => `- ${p}`).join("\n")}

${studyNotes.summaryConclusion ? `### Conclusion\n${studyNotes.summaryConclusion}` : ""}

---

## 🎓 Exam-Wise Revision Notes
**Topic:** ${examNotes.topic}

### Important Definitions
${examNotes.definitions.map(d => `- **${d.term}**: ${d.definition}`).join("\n")}

### High-Yield Exam Points
${examNotes.importantPoints.map(p => `- ${p}`).join("\n")}

### Core Examples
${examNotes.examples.map(e => `- ${e}`).join("\n")}

### Advantages & Disadvantages
**Advantages:**
${examNotes.advantages.map(a => `- ✅ ${a}`).join("\n")}

**Disadvantages:**
${examNotes.disadvantages.map(d => `- ⚠️ ${d}`).join("\n")}

### Possible Exam Questions
${examNotes.possibleExamQuestions.map((q, idx) => `**Q${idx + 1} (${q.marks || "Exam Question"}):** ${q.question}\n*Exam Tip:* ${q.tip || "Structure your answer clearly with headings."}\n${includeAnswers && q.sampleAnswer ? `*Model Answer:* ${q.sampleAnswer}\n` : ""}`).join("\n")}

---

## ❓ Question Bank & Practice Test

### Multiple Choice Questions (MCQs)
${questions.mcqs.map((q, i) => `**Q${i + 1}. ${q.question}**\n${q.options.map((opt, oIdx) => `   ${String.fromCharCode(65 + oIdx)}. ${opt}`).join("\n")}\n${includeAnswers ? `*Correct Answer:* ${String.fromCharCode(65 + q.correctOptionIndex)}. ${q.correctAnswer}\n*Explanation:* ${q.explanation}\n` : ""}`).join("\n")}

### Short Answer Questions
${questions.shortAns.map((q, i) => `**Q${i + 1} (${q.marks}):** ${q.question}\n${includeAnswers ? `*Expected Key Points:*\n${q.keyPointsExpected.map(kp => `   - ${kp}`).join("\n")}\n*Model Answer:* ${q.modelAnswer}\n` : ""}`).join("\n")}

### Long Answer Questions
${questions.longAns.map((q, i) => `**Q${i + 1} (${q.marks}):** ${q.question}\n${includeAnswers ? `*Key Points Expected:*\n${q.keyPointsExpected.map(kp => `   - ${kp}`).join("\n")}\n*Comprehensive Model Answer:*\n${q.modelAnswer}\n` : ""}`).join("\n")}

### True / False Questions
${questions.trueFalse.map((q, i) => `**Q${i + 1}:** ${q.statement}\n${includeAnswers ? `*Answer:* ${q.isTrue ? "TRUE" : "FALSE"}\n*Reason:* ${q.explanation}\n` : ""}`).join("\n")}
`;

  return md;
}
