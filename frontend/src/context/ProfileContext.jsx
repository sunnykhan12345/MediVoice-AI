"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getStoredProfileId,
  setStoredProfileId,
} from "@/services/apiClient";
import { settingsService } from "@/services/settingsService";
import { useAuth } from "./AuthContext";

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [loadingProfiles, setLoadingProfiles] = useState(false);

  const refreshProfiles = useCallback(async () => {
    if (!isAuthenticated) {
      setProfiles([]);
      setActiveProfileId(null);
      return [];
    }

    setLoadingProfiles(true);
    try {
      const data = await settingsService.listProfiles();
      const list = data.profiles || [];
      setProfiles(list);

      const stored = getStoredProfileId();
      const matched =
        list.find((p) => p._id === stored) ||
        list.find((p) => p._id === data.activeProfileId) ||
        list[0] ||
        null;

      const resolvedId = matched?._id || null;
      setActiveProfileId(resolvedId);
      setStoredProfileId(resolvedId);
      return list;
    } catch {
      return [];
    } finally {
      setLoadingProfiles(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    settingsService
      .listProfiles()
      .then((data) => {
        if (!active) return;
        const list = data.profiles || [];
        setProfiles(list);

        const stored = getStoredProfileId();
        const matched =
          list.find((p) => p._id === stored) ||
          list.find((p) => p._id === data.activeProfileId) ||
          list[0] ||
          null;

        const resolvedId = matched?._id || null;
        setActiveProfileId(resolvedId);
        setStoredProfileId(resolvedId);
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?._id]);

  const switchProfile = useCallback((profileId) => {
    setActiveProfileId(profileId);
    setStoredProfileId(profileId);
  }, []);

  const createProfile = useCallback(async (payload) => {
    const data = await settingsService.createProfile(payload);
    setProfiles((prev) => [...prev, data.profile]);
    if (data.profile?.isDefault) {
      setActiveProfileId(data.profile._id);
      setStoredProfileId(data.profile._id);
    }
    return data.profile;
  }, []);

  const updateProfile = useCallback(async (id, payload) => {
    const data = await settingsService.updateProfile(id, payload);
    setProfiles((prev) =>
      prev.map((item) => (item._id === id ? data.profile : item))
    );
    return data.profile;
  }, []);

  const deleteProfile = useCallback(
    async (id) => {
      await settingsService.deleteProfile(id);
      setProfiles((prev) => {
        const remaining = prev.filter((item) => item._id !== id);
        if (activeProfileId === id && remaining[0]) {
          setActiveProfileId(remaining[0]._id);
          setStoredProfileId(remaining[0]._id);
        }
        return remaining;
      });
    },
    [activeProfileId]
  );

  const activeProfile = useMemo(
    () => profiles.find((p) => p._id === activeProfileId) || profiles[0] || null,
    [profiles, activeProfileId]
  );

  const value = useMemo(
    () => ({
      profiles,
      activeProfile,
      activeProfileId,
      loadingProfiles,
      switchProfile,
      createProfile,
      updateProfile,
      deleteProfile,
      refreshProfiles,
    }),
    [
      profiles,
      activeProfile,
      activeProfileId,
      loadingProfiles,
      switchProfile,
      createProfile,
      updateProfile,
      deleteProfile,
      refreshProfiles,
    ]
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}

export function useProfiles() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error("useProfiles must be used inside ProfileProvider");
  }
  return ctx;
}
