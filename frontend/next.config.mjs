/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/voice-assistant", destination: "/assistant/voice", permanent: false },
      { source: "/visual-check", destination: "/assistant/image-analysis", permanent: false },
      { source: "/health-timeline", destination: "/history", permanent: false },
      { source: "/knowledge-library", destination: "/assistant/knowledge", permanent: false },
      { source: "/visit-summary", destination: "/assistant/summary", permanent: false },
      { source: "/shareable-visit-link", destination: "/assistant/share-link", permanent: false },
      { source: "/settings-privacy", destination: "/settings/privacy", permanent: false },
      { source: "/billing", destination: "/settings/billing", permanent: false },
      { source: "/caregiver-permissions", destination: "/settings/caregivers", permanent: false },
      { source: "/symptom-checkin", destination: "/healthcare/symptoms", permanent: false },
      { source: "/medication-tracker", destination: "/healthcare/medications", permanent: false },
      { source: "/care-team", destination: "/healthcare/doctors", permanent: false },
      { source: "/appointments", destination: "/healthcare/appointments", permanent: false },
      { source: "/telehealth-visit", destination: "/healthcare/telehealth", permanent: false },
      { source: "/pre-visit-intake", destination: "/healthcare/pre-visit-intake", permanent: false },
      { source: "/emergency-profile", destination: "/healthcare/emergency-id", permanent: false },
      { source: "/insurance-claims", destination: "/healthcare/insurance", permanent: false },
      { source: "/vaccinations", destination: "/healthcare/vaccinations", permanent: false },
      { source: "/allergies", destination: "/healthcare/allergies", permanent: false },
      { source: "/daily-care", destination: "/healthcare/daily-care", permanent: false },
      { source: "/preventive-screenings", destination: "/healthcare/screenings", permanent: false },
      { source: "/prescription-refills", destination: "/healthcare/refills", permanent: false },
      { source: "/wellness-insights", destination: "/reports", permanent: false },
      { source: "/family-profiles", destination: "/profile", permanent: false },
      { source: "/document-vault", destination: "/documents", permanent: false },
      { source: "/connected-devices", destination: "/devices", permanent: false },
      { source: "/lab-results", destination: "/labs", permanent: false },
      { source: "/nutrition-hydration", destination: "/nutrition", permanent: false },
      { source: "/sleep-recovery", destination: "/sleep", permanent: false },
      { source: "/activity-movement", destination: "/activity", permanent: false },
      { source: "/mindfulness-stress", destination: "/mindfulness", permanent: false },
    ];
  },
};

export default nextConfig;
