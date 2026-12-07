"use client";

import { AuthProvider } from "./AuthContext";
import { ProfileProvider } from "./ProfileContext";

export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ProfileProvider>{children}</ProfileProvider>
    </AuthProvider>
  );
}
