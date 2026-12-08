export const VOICE_LANGUAGES = [
  { value: "English (US)", label: "English (US)", bcp47: "en-US" },
  { value: "English (UK)", label: "English (UK)", bcp47: "en-GB" },
  { value: "Urdu", label: "Urdu (اردو)", bcp47: "ur-PK" },
  { value: "Pashto", label: "Pashto (پښتو)", bcp47: "ps-AF" },
  { value: "Spanish", label: "Spanish", bcp47: "es-ES" },
];

export function resolveVoiceLocale(language) {
  const normalized = String(language || "").toLowerCase();
  if (normalized.includes("urdu")) return "ur-PK";
  if (normalized.includes("pashto")) return "ps-AF";
  if (normalized.includes("uk")) return "en-GB";
  if (normalized.includes("spanish")) return "es-ES";
  return "en-US";
}
