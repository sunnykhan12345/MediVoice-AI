import { Inter, Manrope } from "next/font/google";
import AppProviders from "@/context/AppProviders";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "MediVoice AI — Healthcare Conversations, Powered by Intelligence",
  description:
    "Multimodal AI healthcare assistance designed for calm, context-aware conversations through voice, text, and images.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F7F9F8] text-[#102C3A] font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
