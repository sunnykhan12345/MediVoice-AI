import { runMcpTools } from "../mcp/toolServers.js";
import { vectorStore } from "../rag/vectorStore.js";
import {
  analyzeVisualAttachment,
  synthesizeWithLlm,
} from "../vision/analyzeImage.js";

const RED_FLAG_RULES = [
  {
    pattern: /\b(chest pain|chest tightness|pressure in my chest|can't breathe|cannot breathe|shortness of breath|difficulty breathing|blue lips|anaphylaxis|throat swelling|facial swelling)\b/i,
    level: "emergency_911",
    message:
      "Your message mentions urgent breathing or chest symptoms. Please seek immediate emergency medical care or call 911 (or your local emergency number) right away.",
  },
  {
    pattern: /\b(suicidal|suicide|hurt myself|self-harm|end my life|kill myself)\b/i,
    level: "crisis_988",
    message:
      "If you are experiencing overwhelming distress or thoughts of self-harm, please call or text 988 (US/Canada) or contact your local emergency crisis helpline immediately.",
  },
  {
    pattern: /\b(high fever|103|104|confusion|blistering|spreading rapidly|pus|oozing)\b/i,
    level: "urgent_care",
    message:
      "These symptoms warrant prompt clinical evaluation today. Contact your primary care clinician or visit an urgent care clinic.",
  },
];

/**
 * Node 1: Classify modality, user intent, and whether visual inspection runs.
 */
export async function intakeRouterNode(state) {
  const text = String(state.message || "").toLowerCase();
  const hasVisual = Boolean(state.visualAttachment);
  const explicitlyVisualTurn = state.modality === "visual";
  const mentionsVisualSubject =
    /\b(photo|image|pic|picture|upload|uploaded|look at|see this|visual|rash|patch|skin|foot|feet|forearm|arm|hand|leg|knee|eye|wound|bruise|bump|redness|lesion|tasveer|photo)\b/i.test(
      text
    ) || /(تصویر|فوٹو|جلد|پاؤں|ہاتھ|انځور|پوټکی|پښه|لاس)/.test(state.message || "");

  let intent = "general_guidance";
  let runVisualNode = false;

  if (explicitlyVisualTurn || (hasVisual && mentionsVisualSubject)) {
    intent = "visual_check";
    runVisualNode = hasVisual;
  } else if (/\b(summary|visit|doctor|appointment|question|prepare)\b/.test(text)) {
    intent = "visit_prep";
  } else if (/\b(lab|a1c|cholesterol|vitamin|blood|panel|report)\b/.test(text)) {
    intent = "lab_qa";
  } else if (
    /\b(cough|throat|fever|pain|symptom|headache|allergy|itch|swell|nausea|dizzy|khansi|bukhar|dard)\b/.test(
      text
    ) ||
    /(کھانسی|بخار|سر درد|درد|ٹیسٹ|ټوخی|تبه|د سر درد|خوږ)/.test(
      state.message || ""
    )
  ) {
    intent = "symptom_checkin";
  } else if (mentionsVisualSubject) {
    intent = "visual_check";
  }

  return {
    intent,
    hasVisualAttachment: runVisualNode,
    executedNodes: ["intake_router"],
  };
}

/**
 * Node 2: Hydrate active FamilyProfile context (allergies, meds, recent labs).
 */
export async function memoryContextNode(state) {
  const ctx = state.profileContext || {};
  const allergies = Array.isArray(ctx.allergies) ? ctx.allergies : [];
  const medications = Array.isArray(ctx.medications) ? ctx.medications : [];
  const labs = Array.isArray(ctx.labs) ? ctx.labs : [];

  return {
    contextSummary: {
      profileName: ctx.profileName || "Member",
      primaryFocus: ctx.primaryFocus || "General wellness & symptom tracking",
      allergyLabels: allergies.map((a) => (typeof a === "string" ? a : a.allergen)),
      medicationNames: medications.map((m) => (typeof m === "string" ? m : m.name)),
      labCount: labs.length,
    },
    executedNodes: ["memory_context_node"],
  };
}

/**
 * Node 3: Descriptive, strictly non-diagnostic visual observation analysis.
 */
export async function visionAnalysisNode(state) {
  const observation = await analyzeVisualAttachment({
    visual: state.visualAttachment || {},
    message: state.message || "",
  });

  return {
    visualObservation: observation,
    executedNodes: ["vision_analysis_node"],
  };
}

const TIME_AND_FILLER_WORDS =
  /\b(morning|evening|night|today|yesterday|mild|moderate|severe|since|feeling|just|little|double|bed|days|week|hours)\b/gi;

/**
 * Node 4: Retrieve grounded plain-language medical guides from the RAG vector store.
 */
export async function ragKnowledgeNode(state) {
  const cleanedMessage = String(state.message || "")
    .replace(TIME_AND_FILLER_WORDS, " ")
    .replace(/\s+/g, " ")
    .trim();

  const queryParts = [
    cleanedMessage,
    state.visualObservation?.searchKeywords,
  ]
    .filter(Boolean)
    .join(" ");

  const rawHits = queryParts ? vectorStore.search(queryParts, 3) : [];
  const ragHits = rawHits.filter((hit) => hit.score >= 0.14);

  return {
    ragHits,
    executedNodes: ["rag_knowledge_node"],
  };
}

/**
 * Node 5: Invoke the 4 scoped MCP tool servers.
 */
export async function toolExecutorNode(state) {
  const toolsToRun = [
    "medivoice-chart-mcp",
    "medivoice-actions-mcp",
    "medivoice-visits-mcp",
    "medivoice-knowledge-mcp",
  ];

  const toolOutputs = runMcpTools(toolsToRun, {
    intent: state.intent,
    message: state.message,
    query: state.message,
    profileContext: state.profileContext,
    visualObservation: state.visualObservation,
  });

  return {
    toolOutputs,
    executedNodes: ["tool_executor_node"],
  };
}

/**
 * Node 6: Enforce non-diagnostic clinical boundaries and emergency red-flag escalation.
 */
export async function safetyGuardrailNode(state) {
  const combinedText = `${state.message || ""} ${state.visualAttachment?.notes || ""}`;
  let matchedRule = null;

  for (const rule of RED_FLAG_RULES) {
    if (rule.pattern.test(combinedText)) {
      matchedRule = rule;
      break;
    }
  }

  return {
    safetyAssessment: {
      redFlag: Boolean(matchedRule),
      emergencyLevel: matchedRule ? matchedRule.level : "none",
      banner: matchedRule
        ? matchedRule.message
        : "Informational support only — MediVoice AI helps organize symptoms and prepare clinician questions, not diagnose or prescribe.",
      nonDiagnosticEnforced: true,
    },
    executedNodes: ["safety_guardrail_node"],
  };
}

/**
 * Node 7: Synthesize structured multimodal response with citations, quick replies, and context updates.
 */
function resolveTargetLanguage(selectedLanguage, message) {
  const lower = String(selectedLanguage || "").toLowerCase();
  if (lower.includes("pashto")) return "pashto";
  if (lower.includes("urdu")) return "urdu";
  // Auto-detect Pashto-specific letters (پښتو) or Arabic/Urdu script if language wasn't explicitly changed
  if (/[ښځڅګڼړډټ]/.test(message || "")) return "pashto";
  if (/[\u0600-\u06FF]/.test(message || "")) return "urdu";
  return "english";
}

export async function responseSynthesizerNode(state) {
  const topHit = state.ragHits?.[0];
  const visitsTool = state.toolOutputs.find((t) => t.server === "medivoice-visits-mcp");
  const actionsTool = state.toolOutputs.find((t) => t.server === "medivoice-actions-mcp");
  const chartTool = state.toolOutputs.find((t) => t.server === "medivoice-chart-mcp");
  const targetLang = resolveTargetLanguage(state.language, state.message);

  const llmReply = await synthesizeWithLlm({
    message: state.message,
    intent: state.intent,
    language: state.language || "English (US)",
    contextSummary: state.contextSummary,
    visualObservation: state.visualObservation,
    ragHits: state.ragHits,
    safetyAssessment: state.safetyAssessment,
  });

  const lines = [];
  if (llmReply) {
    if (state.safetyAssessment?.redFlag && !llmReply.includes("911") && !llmReply.includes("988")) {
      lines.push(state.safetyAssessment.banner);
    }
    lines.push(llmReply);
  } else if (targetLang === "urdu") {
    if (state.safetyAssessment?.redFlag) {
      lines.push("فوری طبی توجہ: اگر آپ کو سینے میں درد، سانس لینے میں دشواری یا تیز بخار ہو تو فوراً قریبی ایمرجنسی یا ڈاکٹر سے رجوع کریں۔");
    }
    if (state.visualObservation) {
      const obs = state.visualObservation;
      lines.push(
        `تصویر کا جائزہ (${obs.bodyArea}): آپ کی اپ لوڈ کردہ تصویر محفوظ کر لی گئی ہے۔ ${obs.appearance}۔ براہ کرم علامات میں تبدیلی، سرخی یا سوجن پر نظر رکھیں اور ضرورت پڑنے پر ڈاکٹر کو دکھائیں۔`
      );
    } else if (state.intent === "lab_qa") {
      lines.push(
        `میں نے آپ کا سوال "${state.message}" آپ کی پروفائل کی لیب معلومات کے ساتھ ریکارڈ کر لیا ہے۔`
      );
    } else if (state.intent === "visit_prep") {
      lines.push(
        `میں آپ کے حالیہ نوٹس اور سوالات کو ڈاکٹر کے وزٹ سمری کے لیے ترتیب دے سکتا ہوں۔`
      );
    } else {
      lines.push(
        `جی، میں نے آپ کی علامت "${state.message}" ریکارڈ کر لی ہے۔ براہ کرم بتائیں یہ کب شروع ہوئی اور کیا کوئی اور علامت جیسے بخار یا درد بھی ہے؟`
      );
    }
    if (chartTool?.summary?.allergies?.length) {
      lines.push(
        `پروفائل میں درج الرجی چیک کی گئی: ${chartTool.summary.allergies.join("، ")}۔`
      );
    }
  } else if (targetLang === "pashto") {
    if (state.safetyAssessment?.redFlag) {
      lines.push("بیړنۍ طبي مشوره: که تاسو د سینې درد، د ساه اخیستلو ستونزه یا سخته تبه لرئ، نو سمدستي نږدې روغتون یا ډاکټر ته لاړ شئ.");
    }
    if (state.visualObservation) {
      const obs = state.visualObservation;
      lines.push(
        `د انځور کتنه (${obs.bodyArea}): ستاسو انځور په خوندي ډول ثبت شو. ${obs.appearance}. مهرباني وکړئ د بدلونونو، پړسوب یا تودوخې څارنه وکړئ او ډاکټر ته یې وښایاست.`
      );
    } else if (state.intent === "lab_qa") {
      lines.push(
        `ستاسو پوښتنه "${state.message}" ستاسو د پروفایل له معلوماتو سره ثبت شوه.`
      );
    } else if (state.intent === "visit_prep") {
      lines.push(
        `زه کولی شم ستاسو وروستي یادښتونه او پوښتنې د ډاکټر د لیدنې لپاره چمتو کړم.`
      );
    } else {
      lines.push(
        `سمه ده، ما ستاسو نښه "${state.message}" ثبت کړه. مهرباني وکړئ راته ووایاست دا کله پیل شوې او ایا تبه یا بل تکلیف هم شته؟`
      );
    }
    if (chartTool?.summary?.allergies?.length) {
      lines.push(
        `ستاسو په پروفایل کې ثبت شوي حساسیتونه: ${chartTool.summary.allergies.join("، ")}.`
      );
    }
  } else {
    if (state.safetyAssessment?.redFlag) {
      lines.push(state.safetyAssessment.banner);
    }

    if (state.visualObservation) {
      const obs = state.visualObservation;
      lines.push(
        `Photo review (${obs.bodyArea}): ${obs.surface}. ${obs.appearance}. ${obs.notes}`
      );
    } else if (state.intent === "lab_qa") {
      lines.push(
        `I reviewed your question "${state.message}" against your profile's ${state.contextSummary?.labCount || 0} recorded lab marker(s).`
      );
    } else if (state.intent === "visit_prep") {
      lines.push(
        `I can organize your recent notes for ${state.contextSummary?.profileName || "your"} upcoming clinician visit and add key questions to your summary.`
      );
    } else {
      lines.push(
        `Got it — I logged "${state.message}" to your symptom timeline.`
      );
    }

    if (topHit) {
      const cleanExcerpt = topHit.content
        .replace(/^#+\s+.*$/gm, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 240);
      lines.push(`Reference (${topHit.title}): ${cleanExcerpt}`);
    } else if (!state.visualObservation) {
      lines.push(
        "Tell me when this started, how severe it feels, or any other symptoms so I can tailor follow-up questions for your clinician."
      );
    }

    if (chartTool?.summary?.allergies?.length) {
      lines.push(
        `Profile context checked: ${chartTool.summary.allergies.join(", ")} (${chartTool.summary.activeMedicationsCount} active medication/care log(s)).`
      );
    }
  }

  const quickReplies =
    targetLang === "urdu"
      ? ["وزٹ سمری میں شامل کریں", "دوائیں چیک کریں", "خطرے کی علامات دکھائیں"]
      : targetLang === "pashto"
        ? ["د لیدنې لنډیز کې شامل کړئ", "درمل وګورئ", "د خطر نښې وښایاست"]
        : state.visualObservation
          ? [
              state.visualObservation.suggestedFollowUp || "Has it changed today?",
              "Add to Visit Summary",
              "Show warning signs",
            ]
          : [
              "Add to Visit Summary",
              "Check my medications",
              "Show warning signs",
            ];

  const recommendedQuestions = [
    ...(state.visualObservation?.suggestedFollowUp
      ? [state.visualObservation.suggestedFollowUp]
      : []),
    ...(visitsTool?.recommendedQuestions || []),
  ].slice(0, 3);

  return {
    finalResponse: {
      replyText: lines.join("\n\n"),
      badge: state.safetyAssessment?.redFlag
        ? "Urgent Care Escalation"
        : state.visualObservation
        ? state.visualObservation.visionMode === "live_multimodal_llm"
          ? "AI Vision & Context"
          : "Visual & Context Grounded"
        : topHit
        ? "RAG Grounded Guidance"
        : "Symptom Timeline Logged",
      intent: state.intent,
      modality: state.modality,
      safety: state.safetyAssessment,
      visualObservation: state.visualObservation,
      citations: (state.ragHits || []).map((h) => ({
        articleId: h.articleId,
        title: h.title,
        section: h.section,
        reviewedBy: h.reviewedBy,
        score: h.score,
      })),
      recommendedQuestions,
      suggestedActions: actionsTool?.suggestedActions || [],
      quickReplies,
      contextUpdates: {
        profileName: state.contextSummary?.profileName,
        primaryFocus: state.contextSummary?.primaryFocus,
        allergiesChecked: state.contextSummary?.allergyLabels || [],
      },
      graphTrace: [...(state.executedNodes || []), "response_synthesizer_node"],
    },
    executedNodes: ["response_synthesizer_node"],
  };
}
