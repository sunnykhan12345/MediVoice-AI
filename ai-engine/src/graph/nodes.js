import { runMcpTools } from "../mcp/toolServers.js";
import { vectorStore } from "../rag/vectorStore.js";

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

  let intent = "general_guidance";
  if (hasVisual || /photo|image|rash|patch|skin|forearm/.test(text)) {
    intent = "visual_check";
  } else if (/summary|visit|doctor|appointment|question/.test(text)) {
    intent = "visit_prep";
  } else if (/lab|a1c|cholesterol|vitamin|report/.test(text)) {
    intent = "lab_qa";
  } else if (/cough|throat|fever|pain|symptom|detergent|allergy/.test(text)) {
    intent = "symptom_checkin";
  }

  return {
    intent,
    hasVisualAttachment: hasVisual,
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
  const visual = state.visualAttachment || {};
  const bodyArea = visual.bodyArea || "Localized skin area";
  const lighting = visual.lightingQuality || "daylight";
  const userNotes = `${visual.notes || ""} ${state.message || ""}`.toLowerCase();

  const irritantCue = /detergent|soap|lotion|sleeve|fragrance|dry/.test(userNotes);
  const observation = {
    bodyArea,
    lightingQuality: lighting,
    surface: irritantCue
      ? "Mild surface dryness with faint localized redness"
      : "Localized erythema / surface variation noted for clinician review",
    appearance:
      lighting === "low_light"
        ? "Low lighting may reduce fine border detail; natural daylight follow-up recommended"
        : "Clear visibility suitable for descriptive tracking over 24–48 hours",
    borders: "Appears localized without reported blistering in provided metadata",
    notes:
      "Descriptive visual tracking only — non-diagnostic. Compare serial daylight photos and review with a clinician if spreading or painful.",
    clinicalFlags: [
      "Monitor for rapid spread, blistering, warmth, oozing, or fever",
      ...(irritantCue ? ["Recent topical or detergent exposure context linked"] : []),
    ],
  };

  return {
    visualObservation: observation,
    executedNodes: ["vision_analysis_node"],
  };
}

/**
 * Node 4: Retrieve grounded plain-language medical guides from the RAG vector store.
 */
export async function ragKnowledgeNode(state) {
  const queryParts = [
    state.message,
    state.contextSummary?.primaryFocus,
    state.visualObservation?.bodyArea,
    state.visualObservation?.surface,
  ]
    .filter(Boolean)
    .join(" ");

  const ragHits = vectorStore.search(queryParts, 3);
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
export async function responseSynthesizerNode(state) {
  const topHit = state.ragHits?.[0];
  const visitsTool = state.toolOutputs.find((t) => t.server === "medivoice-visits-mcp");
  const actionsTool = state.toolOutputs.find((t) => t.server === "medivoice-actions-mcp");
  const chartTool = state.toolOutputs.find((t) => t.server === "medivoice-chart-mcp");

  const lines = [];
  if (state.safetyAssessment?.redFlag) {
    lines.push(state.safetyAssessment.banner);
  }

  if (state.visualObservation) {
    lines.push(
      `Visual tracking (${state.visualObservation.bodyArea}): ${state.visualObservation.surface}. ${state.visualObservation.notes}`
    );
  }

  if (topHit) {
    const cleanExcerpt = topHit.content
      .replace(/^#+\s+.*$/gm, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 260);
    lines.push(`Grounded reference (${topHit.title}): ${cleanExcerpt}`);
  } else {
    lines.push(
      "I have recorded your symptom context and linked it to your profile timeline so you can review trends or bring a concise brief to your clinician."
    );
  }

  if (chartTool?.summary?.allergies?.length) {
    lines.push(
      `Active profile context checked: ${chartTool.summary.allergies.length} recorded allergy/allergies (${chartTool.summary.allergies.join(", ")}) and ${chartTool.summary.activeMedicationsCount} medication/care log(s).`
    );
  }

  const quickReplies = [
    "Add to Visit Summary",
    "Compare with yesterday",
    "Show warning signs",
  ];

  return {
    finalResponse: {
      replyText: lines.join("\n\n"),
      badge: state.safetyAssessment?.redFlag
        ? "Urgent Care Escalation"
        : state.visualObservation
        ? "Visual & Context Grounded"
        : "RAG Grounded Guidance",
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
      recommendedQuestions: visitsTool?.recommendedQuestions || [],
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
