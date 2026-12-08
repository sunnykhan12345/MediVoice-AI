import { env } from "../config/environment.js";

function hasValidKey(value) {
  return Boolean(
    value &&
      !value.includes("your_") &&
      !value.includes("replace_with") &&
      value.trim().length > 10
  );
}

/**
 * Parses basic image dimensions and format from binary header bytes (PNG, JPEG, GIF, WEBP).
 */
export function inspectImageBuffer(buffer, mimeType = "", originalName = "") {
  if (!buffer || !buffer.length) {
    return {
      format: mimeType ? mimeType.replace("image/", "").toUpperCase() : "Image",
      width: null,
      height: null,
      sizeBytes: 0,
    };
  }

  let format = mimeType ? mimeType.replace("image/", "").toUpperCase() : "Image";
  let width = null;
  let height = null;

  // PNG: 8-byte signature + IHDR chunk (width at 16, height at 20)
  if (
    buffer.length >= 24 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    format = "PNG";
    width = buffer.readUInt32BE(16);
    height = buffer.readUInt32BE(20);
  }
  // GIF: GIF87a / GIF89a
  else if (
    buffer.length >= 10 &&
    buffer.toString("ascii", 0, 3) === "GIF"
  ) {
    format = "GIF";
    width = buffer.readUInt16LE(6);
    height = buffer.readUInt16LE(8);
  }
  // WEBP: RIFF....WEBP
  else if (
    buffer.length >= 30 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    format = "WEBP";
    const chunkHeader = buffer.toString("ascii", 12, 16);
    if (chunkHeader === "VP8X" && buffer.length >= 30) {
      width = 1 + buffer.readUIntLE(24, 3);
      height = 1 + buffer.readUIntLE(27, 3);
    } else if (chunkHeader === "VP8 " && buffer.length >= 30) {
      width = buffer.readUInt16LE(26) & 0x3fff;
      height = buffer.readUInt16LE(28) & 0x3fff;
    } else if (chunkHeader === "VP8L" && buffer.length >= 25) {
      const bits = buffer.readUInt32LE(21);
      width = (bits & 0x3fff) + 1;
      height = ((bits >> 14) & 0x3fff) + 1;
    }
  }
  // JPEG: SOI (0xFF 0xD8), scan SOF markers (0xC0..0xC3, 0xC5..0xC7, 0xC9..0xCB, 0xCD..0xCF)
  else if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    format = "JPEG";
    let offset = 2;
    while (offset + 8 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const segLength = buffer.readUInt16BE(offset + 2);
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && offset + 9 <= buffer.length) {
        height = buffer.readUInt16BE(offset + 5);
        width = buffer.readUInt16BE(offset + 7);
        break;
      }
      if (segLength < 2) break;
      offset += 2 + segLength;
    }
  }

  return {
    format,
    width,
    height,
    sizeBytes: buffer.length,
    originalName,
  };
}

function inferBodyArea({ bodyArea, title, originalName, notes, message }) {
  const explicit = String(bodyArea || "").trim();
  if (explicit && explicit !== "Skin / General") {
    return explicit;
  }

  const combined = `${title || ""} ${originalName || ""} ${notes || ""} ${message || ""}`
    .toLowerCase()
    .replace(/[_.-]+/g, " ");
  const areaMatchers = [
    [/\b(foot|feet|toe|toes|heel|sole|ankle)\b/, "Foot / Ankle"],
    [/\b(hand|finger|fingers|palm|wrist|nail)\b/, "Hand / Wrist"],
    [/\b(forearm|arm|elbow|shoulder)\b/, "Arm / Forearm"],
    [/\b(leg|knee|shin|calf|thigh)\b/, "Leg / Knee"],
    [/\b(face|cheek|chin|forehead|lip|lips|nose)\b/, "Face"],
    [/\b(eye|eyelid|eyes)\b/, "Eye / Periorbital"],
    [/\b(throat|tonsil|mouth|tongue)\b/, "Throat / Oral"],
    [/\b(neck|chest|back|torso|abdomen|stomach)\b/, "Torso / Back"],
    [/\b(scalp|head|ear)\b/, "Scalp / Head"],
  ];

  for (const [pattern, label] of areaMatchers) {
    if (pattern.test(combined)) return label;
  }

  return explicit || "Skin / General";
}

function parseJsonResponse(rawText) {
  const cleaned = String(rawText || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

async function analyzeWithGeminiVision({
  imageBase64,
  mimeType,
  bodyArea,
  lightingQuality,
  notes,
  originalName,
  message,
}) {
  const prompt = [
    "You are MediVoice AI's non-diagnostic visual observation assistant.",
    "Describe only what is clearly visible in this uploaded image objectively and neutrally. Never diagnose or prescribe.",
    "If the image is NOT a body/symptom photo (for example an everyday object, document, or unclear photo), honestly state what the image actually shows and ask the user to upload a clear symptom photo.",
    `User metadata: filename="${originalName || "photo"}", bodyArea="${bodyArea}", lighting="${lightingQuality}", notes="${notes || ""}", question="${message || ""}".`,
    "Respond ONLY with valid JSON matching:",
    '{"bodyArea":"string","surface":"short phrase describing visible surface/subject","appearance":"short phrase describing visible color/clarity/lighting","borders":"short phrase describing edges/boundaries or N/A","notes":"1-2 sentence objective non-diagnostic summary of what is visible","clinicalFlags":["string"],"suggestedFollowUp":"1 helpful clinician-prep question","searchKeywords":"3-5 keywords for health guide lookup"}',
  ].join("\n");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    env.geminiApiKey
  )}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { mimeType: mimeType || "image/jpeg", data: imageBase64 } },
          ],
        },
      ],
      generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
    }),
  });
  if (!resp.ok) {
    throw new Error(`Gemini Vision HTTP ${resp.status}`);
  }
  const data = await resp.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return parseJsonResponse(text);
}

async function analyzeWithOpenAiVision({
  imageBase64,
  mimeType,
  bodyArea,
  lightingQuality,
  notes,
  originalName,
  message,
}) {
  const prompt = [
    "You are MediVoice AI's non-diagnostic visual observation assistant.",
    "Describe objectively what is actually visible in this uploaded image without diagnosing or prescribing.",
    "If the image is not a clinical/symptom photo, state honestly what it shows.",
    `Metadata: filename="${originalName || "photo"}", bodyArea="${bodyArea}", lighting="${lightingQuality}", notes="${notes || ""}", question="${message || ""}".`,
    'Return valid JSON only: {"bodyArea":"string","surface":"string","appearance":"string","borders":"string","notes":"string","clinicalFlags":["string"],"suggestedFollowUp":"string","searchKeywords":"string"}',
  ].join("\n");

  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType || "image/jpeg"};base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
    }),
  });
  if (!resp.ok) {
    throw new Error(`OpenAI Vision HTTP ${resp.status}`);
  }
  const data = await resp.json();
  return parseJsonResponse(data.choices?.[0]?.message?.content || "{}");
}

export async function analyzeVisualAttachment({ visual, message = "" }) {
  const title = visual?.title || visual?.originalName || "Uploaded Photo";
  const originalName = visual?.originalName || title;
  const lighting = visual?.lightingQuality || "daylight";
  const userNotes = String(visual?.notes || "").trim();
  const resolvedArea = inferBodyArea({
    bodyArea: visual?.bodyArea,
    title,
    originalName,
    notes: userNotes,
    message,
  });

  const buffer = visual?.imageBase64
    ? Buffer.from(visual.imageBase64, "base64")
    : null;
  const imgMeta = inspectImageBuffer(buffer, visual?.mimeType, originalName);
  const dimLabel =
    imgMeta.width && imgMeta.height ? `${imgMeta.width}×${imgMeta.height} px` : null;
  const sizeKb =
    visual?.sizeBytes || imgMeta.sizeBytes
      ? `${Math.max(1, Math.round((visual?.sizeBytes || imgMeta.sizeBytes) / 1024))} KB`
      : null;

  // 1. Live Multimodal Vision API when configured
  if (visual?.imageBase64) {
    try {
      let aiJson = null;
      if (hasValidKey(env.geminiApiKey)) {
        aiJson = await analyzeWithGeminiVision({
          imageBase64: visual.imageBase64,
          mimeType: visual.mimeType,
          bodyArea: resolvedArea,
          lightingQuality: lighting,
          notes: userNotes,
          originalName,
          message,
        });
      } else if (hasValidKey(env.openaiApiKey)) {
        aiJson = await analyzeWithOpenAiVision({
          imageBase64: visual.imageBase64,
          mimeType: visual.mimeType,
          bodyArea: resolvedArea,
          lightingQuality: lighting,
          notes: userNotes,
          originalName,
          message,
        });
      }

      if (aiJson && aiJson.surface) {
        return {
          bodyArea: aiJson.bodyArea || resolvedArea,
          lightingQuality: lighting,
          surface: aiJson.surface,
          appearance: aiJson.appearance || "Visible in uploaded photo",
          borders: aiJson.borders || "Recorded for clinician review",
          notes: aiJson.notes || "",
          clinicalFlags: Array.isArray(aiJson.clinicalFlags)
            ? aiJson.clinicalFlags
            : ["Monitor for swelling, warmth, spreading, or fever"],
          suggestedFollowUp: aiJson.suggestedFollowUp || "",
          searchKeywords: aiJson.searchKeywords || `${resolvedArea} ${userNotes}`,
          visionMode: "live_multimodal_llm",
          imageMeta: imgMeta,
        };
      }
    } catch {
      // Fall back cleanly to local deterministic inspection below
    }
  }

  // 2. Local image inspection & context-aware fallback (no external API key)
  const combinedText = `${originalName} ${resolvedArea} ${userNotes} ${message}`
    .toLowerCase()
    .replace(/[_.-]+/g, " ");
  const specSummary = [imgMeta.format, dimLabel, sizeKb].filter(Boolean).join(" • ");

  let surface = `${originalName} captured for ${resolvedArea} review`;
  if (userNotes) {
    surface = userNotes.length > 90 ? `${userNotes.slice(0, 87)}...` : userNotes;
  } else if (/rash|red|patch|itch|dry|irritat|detergent|eczema/.test(combinedText)) {
    surface = `Visible skin/surface check noted for ${resolvedArea}`;
  } else if (/swell|sprain|bruise|cut|wound|bite|blister|bump/.test(combinedText)) {
    surface = `Localized area change flagged on ${resolvedArea}`;
  }

  const appearance = specSummary
    ? `${specSummary} (${lighting.replace("_", " ")} lighting)`
    : `${lighting.replace("_", " ")} lighting`;

  const borders =
    imgMeta.width && imgMeta.width < 200
      ? "Low-resolution image — retake closer in natural light for border detail"
      : "Stored in encrypted vault for side-by-side comparison over time";

  const notesText = [
    `Captured ${originalName}${dimLabel ? ` (${dimLabel})` : ""} for ${resolvedArea}.`,
    userNotes ? `Context note: "${userNotes}".` : null,
    "Local metadata mode active (add GEMINI_API_KEY or OPENAI_API_KEY in ai-engine/.env for live pixel-level AI vision description).",
  ]
    .filter(Boolean)
    .join(" ");

  const clinicalFlags = [
    "Seek prompt evaluation if you notice rapid spreading, warmth, severe pain, oozing, or fever",
  ];
  if (/detergent|soap|lotion|fragrance/.test(combinedText)) {
    clinicalFlags.push("Possible contact trigger noted in context");
  }

  return {
    bodyArea: resolvedArea,
    lightingQuality: lighting,
    surface,
    appearance,
    borders,
    notes: notesText,
    clinicalFlags,
    suggestedFollowUp: `Has the ${resolvedArea.toLowerCase()} area changed in size, color, warmth, or discomfort over the last 24–48 hours?`,
    searchKeywords: `${resolvedArea} ${userNotes} ${message}`.trim(),
    visionMode: "local_metadata",
    imageMeta: imgMeta,
  };
}

export async function synthesizeWithLlm({
  message,
  intent,
  language = "English (US)",
  contextSummary,
  visualObservation,
  ragHits,
  safetyAssessment,
}) {
  const hasGemini = hasValidKey(env.geminiApiKey);
  const hasOpenAi = hasValidKey(env.openaiApiKey);
  if (!hasGemini && !hasOpenAi) return null;

  const systemPrompt = [
    "You are MediVoice AI, a calm, empathetic, strictly non-diagnostic health assistant.",
    `Respond in the user's selected language: ${language}.`,
    "Answer the user's specific message directly and naturally in 2-4 concise sentences suitable for both reading and voice playback.",
    "Never diagnose or prescribe. Never repeat generic forearm/detergent boilerplate unless the user's message or image is actually about that.",
    safetyAssessment?.redFlag
      ? `CRITICAL SAFETY BANNER TO INCLUDE FIRST: ${safetyAssessment.banner}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const contextPayload = JSON.stringify({
    userMessage: message,
    intent,
    profile: contextSummary,
    visualObservation: visualObservation || null,
    ragGuides: (ragHits || []).map((h) => ({
      title: h.title,
      section: h.section,
      excerpt: h.content.slice(0, 320),
    })),
  });

  try {
    if (hasGemini) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        env.geminiApiKey
      )}`;
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { parts: [{ text: `${systemPrompt}\n\nContext:\n${contextPayload}` }] },
          ],
          generationConfig: { temperature: 0.4 },
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) return reply;
      }
    }

    if (hasOpenAi) {
      const resp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.4,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: contextPayload },
          ],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) return reply;
      }
    }
  } catch {
    return null;
  }

  return null;
}
