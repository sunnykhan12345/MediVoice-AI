"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Mic,
  MicOff,
  Paperclip,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { VOICE_LANGUAGES, resolveVoiceLocale } from "@/constants/languages";
import { useAuth } from "@/context/AuthContext";
import { useProfiles } from "@/context/ProfileContext";
import { aiService } from "@/services/aiService";
import { clinicalService } from "@/services/clinicalService";
import { settingsService } from "@/services/settingsService";

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: "user",
    label: "YOU • VOICE & IMAGE",
    time: "02:01",
    text: "I've had a dry cough since Tuesday morning, and I also noticed a mild, dry patch on my forearm after showering.",
    attachment: "forearm_check.jpg",
  },
  {
    id: 2,
    role: "assistant",
    label: "MediVoice Guidance",
    badge: "Follow-Up Question",
    text: "Thank you for sharing both the photo and timeline. To help narrow down common causes like contact dryness or mild irritation, have you recently started using a new soap, detergent, or lotion?",
    quickReplies: [
      "Yes, new detergent",
      "No recent changes",
      "It feels warmer today",
    ],
  },
  {
    id: 3,
    role: "user",
    label: "YOU • TEXT",
    time: "02:10",
    text: "No new detergent, and it hasn't spread. The dry cough is mostly in the morning.",
  },
  {
    id: 4,
    role: "assistant",
    label: "Next-Step Guidance",
    badge: "Knowledge Grounded",
    text: "A morning dry cough alongside mild dry skin can often be linked to dry indoor air or seasonal irritation. Staying hydrated, using a gentle fragrance-free moisturizer, and monitoring for 48 hours are helpful next steps.",
    disclaimer:
      "Seek a qualified clinician if you develop fever, shortness of breath, or if the skin patch spreads.",
  },
];

const WAVE_BARS = [10, 18, 14, 26, 20, 30, 18, 24, 28, 16, 22, 14, 20, 12];

function formatDuration(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || "");
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read audio chunk"));
    reader.readAsDataURL(blob);
  });
}

export default function VoiceAssistantView({ textOnly = false }) {
  const { user, isAuthenticated, setUser } = useAuth();
  const { activeProfile, activeProfileId } = useProfiles();
  const [micActive, setMicActive] = useState(false);
  const [speakerEnabled, setSpeakerEnabled] = useState(!textOnly);
  const [voiceLanguage, setVoiceLanguage] = useState(
    user?.settings?.preferences?.voiceLanguage || "English (US)"
  );
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [wsConnected, setWsConnected] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [latestVisualCheck, setLatestVisualCheck] = useState(null);
  const [linkVisualCheck, setLinkVisualCheck] = useState(true);
  const [visualPreviewUrl, setVisualPreviewUrl] = useState("");

  const wsRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const transcriptRef = useRef("");
  const audioChunksCountRef = useRef(0);
  const stoppingRef = useRef(false);
  const visualPreviewRef = useRef("");
  const conversationIdRef = useRef(null);
  const activeAudioRef = useRef(null);
  const recognitionErrorRef = useRef("");
  const lastWsReplyRef = useRef("");

  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    const prefLang = user?.settings?.preferences?.voiceLanguage;
    if (prefLang) {
      Promise.resolve().then(() => setVoiceLanguage(prefLang));
    }
  }, [user?.settings?.preferences?.voiceLanguage]);

  const replaceVisualPreview = useCallback((url) => {
    if (visualPreviewRef.current && visualPreviewRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(visualPreviewRef.current);
    }
    visualPreviewRef.current = url;
    setVisualPreviewUrl(url);
  }, []);

  const stopSpokenAudio = useCallback(() => {
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
      activeAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }, []);

  const playBase64Audio = useCallback(
    (audioBase64, mimeType = "audio/mpeg") => {
      if (!audioBase64) return false;
      try {
        stopSpokenAudio();
        const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
        activeAudioRef.current = audio;
        audio.play().catch(() => null);
        return true;
      } catch {
        return false;
      }
    },
    [stopSpokenAudio]
  );

  const speakText = useCallback(
    async (text, fallbackAudio = null) => {
      if (!speakerEnabled || !text) return;
      const locale = resolveVoiceLocale(voiceLanguage);
      const prefix = locale.split("-")[0].toLowerCase();
      const voices =
        typeof window !== "undefined" && "speechSynthesis" in window
          ? window.speechSynthesis.getVoices?.() || []
          : [];
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix));

      // Prefer neural MP3 TTS when authenticated and no native browser voice exists for this language (e.g. Urdu/Pashto on Windows)
      if (isAuthenticated && (!matchedVoice || prefix === "ur" || prefix === "ps")) {
        try {
          const tts = await aiService.synthesizeSpeech({
            text,
            language: voiceLanguage,
          });
          if (tts?.audioBase64 && tts.mimeType === "audio/mpeg") {
            playBase64Audio(tts.audioBase64, tts.mimeType);
            return;
          }
        } catch {
          // Fall through to browser speechSynthesis / WAV fallback
        }
      }

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          stopSpokenAudio();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = locale;
          if (matchedVoice) utterance.voice = matchedVoice;
          utterance.rate = 1.0;
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Fall through to fallbackAudio
        }
      }

      if (fallbackAudio?.audioBase64) {
        playBase64Audio(
          fallbackAudio.audioBase64,
          fallbackAudio.mimeType || "audio/wav"
        );
      }
    },
    [isAuthenticated, playBase64Audio, speakerEnabled, stopSpokenAudio, voiceLanguage]
  );

  const cleanupMediaCapture = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current) {
      try {
        if (mediaRecorderRef.current.state !== "inactive") {
          mediaRecorderRef.current.stop();
        }
      } catch {
        // Ignore stop errors
      }
      mediaRecorderRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices?.();
    }
    return () => {
      cleanupMediaCapture();
      stopSpokenAudio();
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // Ignore close error
        }
        wsRef.current = null;
      }
      if (visualPreviewRef.current && visualPreviewRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(visualPreviewRef.current);
      }
    };
  }, [cleanupMediaCapture, stopSpokenAudio]);

  useEffect(() => {
    if (!micActive) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [micActive]);

  useEffect(() => {
    let active = true;

    const searchParams =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();
    const requestedConvId = searchParams.get("conversationId");
    const requestedPrompt = searchParams.get("prompt");

    if (requestedPrompt) {
      Promise.resolve().then(() => {
        if (active) setInput(requestedPrompt);
      });
    }

    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (!active) return;
        setConversationId(null);
        setMessages(INITIAL_MESSAGES);
        setLatestVisualCheck(null);
        replaceVisualPreview("");
        setWsConnected(false);
        setHasLoadedHistory(false);
      });
      return () => {
        active = false;
      };
    }

    const loadConversation = requestedConvId
      ? aiService.getConversation(requestedConvId).then((r) => ({
          items: r.item ? [r.item] : [],
        }))
      : aiService.listConversations();

    loadConversation
      .then((res) => {
        if (!active) return;
        setHasLoadedHistory(true);
        const latest = res.items?.[0];
        if (!latest?.turns?.length) {
          setConversationId(null);
          setMessages([]);
          return;
        }
        setConversationId(latest._id);
        setMessages(
          latest.turns.map((turn, idx) => ({
            id: turn._id || `${latest._id}-${idx}`,
            role: turn.role,
            label:
              turn.role === "user"
                ? `YOU • ${String(turn.modality || "TEXT").toUpperCase()}`
                : "MediVoice Guidance",
            time: new Date(turn.createdAt || Date.now()).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            badge: turn.badge || undefined,
            text: turn.text,
            citations: turn.citations || [],
          }))
        );
      })
      .catch(() => {
        if (active) {
          setHasLoadedHistory(true);
          setConversationId(null);
          setMessages([]);
        }
      });

    clinicalService.visualChecks
      .list()
      .then(async (res) => {
        if (!active) return;
        const latestCheck = res.items?.[0] || null;
        setLatestVisualCheck(latestCheck);
        if (latestCheck?._id) {
          try {
            const blob = await clinicalService.visualChecks.downloadImageBlob(
              latestCheck._id
            );
            if (!active) return;
            replaceVisualPreview(URL.createObjectURL(blob));
          } catch {
            if (active) replaceVisualPreview("");
          }
        } else {
          replaceVisualPreview("");
        }
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [isAuthenticated, activeProfileId, replaceVisualPreview]);

  const appendUserMessage = useCallback(
    async (text, { modalityOverride = null } = {}) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;

      const effectiveModality =
        modalityOverride || (textOnly ? "text" : "voice");
      const userMsgId = `u-${Date.now()}`;
      const nowLabel = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      setVoiceError("");
      setMessages((prev) => [
        ...prev,
        {
          id: userMsgId,
          role: "user",
          label:
            effectiveModality === "text" ? "YOU • TEXT" : "YOU • VOICE",
          time: nowLabel,
          text: trimmed,
        },
      ]);
      setInput("");

      if (!isAuthenticated) {
        const demoReply =
          "Preview Mode: I captured your note locally. Sign in to connect to the live LangGraph AI Engine, RAG citations, and encrypted history.";
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            label: "MediVoice Guidance",
            badge: "Preview Mode",
            text: demoReply,
          },
        ]);
        speakText(demoReply);
        return;
      }

      setSending(true);
      try {
        const aiRes = await aiService.sendAgentTurn({
          message: trimmed,
          modality: effectiveModality,
          language: voiceLanguage,
          conversationId: conversationIdRef.current,
          visualCheckId:
            linkVisualCheck && latestVisualCheck?._id
              ? latestVisualCheck._id
              : undefined,
        });
        if (aiRes.conversationId) setConversationId(aiRes.conversationId);

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            label: "MediVoice Guidance",
            badge: aiRes.badge || "RAG Grounded Guidance",
            text: aiRes.replyText,
            disclaimer: aiRes.safety?.banner,
            quickReplies: aiRes.quickReplies || [],
            citations: aiRes.citations || [],
          },
        ]);
        speakText(aiRes.replyText);
      } catch (err) {
        setVoiceError(err?.message || "Failed to reach MediVoice AI.");
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            label: "MediVoice Guidance",
            badge: "Connection Issue",
            text: `Could not reach MediVoice AI (${err.message}). Please try again.`,
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    [
      isAuthenticated,
      latestVisualCheck?._id,
      linkVisualCheck,
      sending,
      speakText,
      textOnly,
      voiceLanguage,
    ]
  );

  const ensureVoiceSocket = useCallback(() => {
    return new Promise((resolve) => {
      if (!isAuthenticated) {
        resolve(null);
        return;
      }
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        resolve(wsRef.current);
        return;
      }

      try {
        const ws = aiService.connectVoiceStream({
          conversationId: conversationIdRef.current,
        });
        wsRef.current = ws;

        const timeout = setTimeout(() => {
          resolve(ws.readyState === WebSocket.OPEN ? ws : null);
        }, 2500);

        ws.onopen = () => {
          clearTimeout(timeout);
          setWsConnected(true);
          resolve(ws);
        };

        ws.onerror = () => {
          clearTimeout(timeout);
          setWsConnected(false);
          resolve(null);
        };

        ws.onclose = () => {
          setWsConnected(false);
        };

        ws.onmessage = (event) => {
          let payload;
          try {
            payload = JSON.parse(event.data);
          } catch {
            return;
          }

          if (payload.type === "stt_partial" && payload.transcript) {
            setLiveTranscript(payload.transcript);
          } else if (payload.type === "stt_final") {
            const finalText = String(payload.transcript || "").trim();
            setLiveTranscript("");
            if (finalText) {
              setMessages((prev) => [
                ...prev,
                {
                  id: `u-${Date.now()}`,
                  role: "user",
                  label: "YOU • VOICE",
                  time: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  text: finalText,
                },
              ]);
            }
          } else if (payload.type === "agent_response") {
            if (payload.conversationId) {
              setConversationId(payload.conversationId);
            }
            lastWsReplyRef.current = payload.replyText || "";
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now()}`,
                role: "assistant",
                label: "MediVoice Guidance",
                badge: payload.badge || "RAG Grounded Guidance",
                text: payload.replyText,
                disclaimer: payload.safety?.banner,
                quickReplies: payload.quickReplies || [],
                citations: payload.citations || [],
              },
            ]);
          } else if (payload.type === "tts_audio") {
            if (payload.audioBase64 && payload.mimeType === "audio/mpeg") {
              playBase64Audio(payload.audioBase64, payload.mimeType);
            } else {
              speakText(lastWsReplyRef.current, payload);
            }
          } else if (payload.type === "turn_complete") {
            setSending(false);
          } else if (payload.type === "error") {
            setSending(false);
            setVoiceError(payload.error || "Voice stream error.");
          }
        };
      } catch {
        resolve(null);
      }
    });
  }, [isAuthenticated, playBase64Audio, speakText]);

  const finalizeVoiceTurn = useCallback(async () => {
    if (stoppingRef.current) return;
    stoppingRef.current = true;

    cleanupMediaCapture();
    setMicActive(false);

    const capturedTranscript = transcriptRef.current.trim();
    const hadAudio = audioChunksCountRef.current > 0;
    transcriptRef.current = "";
    audioChunksCountRef.current = 0;
    setLiveTranscript("");

    if (!capturedTranscript && !hadAudio) {
      if (!recognitionErrorRef.current) {
        setVoiceError(
          "No speech detected. Tap the microphone and speak, or type your message below."
        );
      }
      stoppingRef.current = false;
      return;
    }

    const ws = wsRef.current;
    if (isAuthenticated && ws && ws.readyState === WebSocket.OPEN) {
      setSending(true);
      ws.send(
        JSON.stringify({
          type: "end_turn",
          language: voiceLanguage,
          ttsFormat: "mp3",
          transcriptHint: capturedTranscript,
          visualCheckId:
            linkVisualCheck && latestVisualCheck?._id
              ? latestVisualCheck._id
              : null,
        })
      );
      stoppingRef.current = false;
      return;
    }

    if (capturedTranscript) {
      await appendUserMessage(capturedTranscript, {
        modalityOverride: "voice",
      });
    } else {
      setVoiceError(
        "Audio recorded, but live speech recognition is unavailable in this browser. Please type your message below."
      );
    }
    stoppingRef.current = false;
  }, [
    appendUserMessage,
    cleanupMediaCapture,
    isAuthenticated,
    latestVisualCheck?._id,
    linkVisualCheck,
    voiceLanguage,
  ]);

  const startVoiceTurn = async () => {
    if (sending) return;
    setVoiceError("");
    stopSpokenAudio();
    stoppingRef.current = false;
    recognitionErrorRef.current = "";
    transcriptRef.current = "";
    audioChunksCountRef.current = 0;
    setLiveTranscript("");
    setElapsedSeconds(0);

    const SpeechRecognition =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;
    const hasMediaDevices =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia);

    if (!SpeechRecognition && !hasMediaDevices) {
      setVoiceError(
        "Live microphone capture is not supported in this browser. Please type your message below."
      );
      return;
    }

    let ws = null;
    if (isAuthenticated) {
      ws = await ensureVoiceSocket();
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "start",
            language: voiceLanguage,
            conversationId: conversationIdRef.current,
          })
        );
      }
    }

    let startedAnyCapture = false;

    const launchSpeechRecognition = (locale, allowFallbackToUrdu = false) => {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = locale;

      let finalizedText = "";

      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalizedText = `${finalizedText} ${piece}`.trim();
          } else {
            interim = `${interim} ${piece}`.trim();
          }
        }
        const combined = `${finalizedText} ${interim}`.trim();
        transcriptRef.current = combined;
        setLiveTranscript(combined);
      };

      recognition.onerror = (ev) => {
        if (ev.error === "language-not-supported" && allowFallbackToUrdu) {
          recognition.onend = null;
          try {
            recognition.stop();
          } catch {
            // Ignore stop errors
          }
          setVoiceError(
            "Browser speech recognition does not support Pashto directly; switched mic input to Urdu (ur-PK)."
          );
          launchSpeechRecognition("ur-PK", false);
          return;
        }
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          recognitionErrorRef.current = ev.error;
          setVoiceError(
            "Microphone permission was denied. Allow microphone access in Chrome or type below."
          );
          cleanupMediaCapture();
          setMicActive(false);
        } else if (ev.error !== "no-speech" && ev.error !== "aborted") {
          recognitionErrorRef.current = ev.error;
          setVoiceError(`Voice recognition error (${ev.error}).`);
        }
      };

      recognition.onend = () => {
        if (!stoppingRef.current && recognitionRef.current === recognition) {
          finalizeVoiceTurn();
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      startedAnyCapture = true;
    };

    if (SpeechRecognition) {
      try {
        const locale = resolveVoiceLocale(voiceLanguage);
        launchSpeechRecognition(locale, locale === "ps-AF");
      } catch {
        setVoiceError(
          "Unable to start browser speech recognition. Please type your message below."
        );
        return;
      }
    } else if (hasMediaDevices) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        startedAnyCapture = true;

        if (typeof MediaRecorder !== "undefined") {
          const recorder = new MediaRecorder(stream);
          mediaRecorderRef.current = recorder;
          recorder.ondataavailable = async (ev) => {
            if (!ev.data || ev.data.size === 0) return;
            audioChunksCountRef.current += 1;
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              try {
                const chunkBase64 = await blobToBase64(ev.data);
                wsRef.current.send(
                  JSON.stringify({
                    type: "audio_chunk",
                    chunkBase64,
                    transcriptHint: transcriptRef.current.trim(),
                  })
                );
              } catch {
                // Ignore chunk encoding failure
              }
            }
          };
          recorder.start(500);
        }
      } catch (err) {
        setVoiceError(
          err?.name === "NotAllowedError"
            ? "Microphone permission was denied. Allow microphone access in your browser or type below."
            : "Could not access a microphone on this device. Please type your message below."
        );
        return;
      }
    }

    if (startedAnyCapture) {
      setMicActive(true);
    }
  };

  const handleToggleMic = async () => {
    if (micActive) {
      await finalizeVoiceTurn();
    } else {
      await startVoiceTurn();
    }
  };

  const handleSaveSummary = async () => {
    setVoiceError("");
    if (isAuthenticated) {
      try {
        const userTurns = messages
          .filter((m) => m.role === "user")
          .map((m) => m.text)
          .slice(-3);
        await clinicalService.visits.create({
          title: userTurns[0]?.slice(0, 60) || "Voice Assistant Session Summary",
          visitDate: new Date().toISOString().slice(0, 10),
          chiefConcern: userTurns.join(" | "),
          aiTakeaways: messages
            .filter((m) => m.role === "assistant")
            .slice(-2)
            .map((m) => m.text.slice(0, 180)),
          visualCheckIds: latestVisualCheck?._id ? [latestVisualCheck._id] : [],
          questions: [
            { text: "Review timeline & recommended follow-up steps", checked: true },
          ],
        });
        setSavedNotice(true);
      } catch (err) {
        setVoiceError(err?.message || "Failed to save visit summary.");
      }
      return;
    }
    setSavedNotice(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    appendUserMessage(input);
  };

  return (
    <AppShell
      title={textOnly ? "Text Health Chat" : "Voice Assistant"}
      subtitle={
        textOnly
          ? "Active session • Quiet text & image check-in"
          : "Active session • Voice, text & image"
      }
      primaryAction={
        <div className="flex items-center gap-2">
          {savedNotice ? (
            <span className="hidden items-center gap-1 rounded-full bg-[#EAF4F2] px-3 py-1 text-[12px] font-semibold text-[#004F52] sm:inline-flex">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#167C80]" />
              Summary Saved
            </span>
          ) : null}
          <button
            type="button"
            onClick={handleSaveSummary}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52]"
          >
            Save Summary
          </button>
        </div>
      }
    >
      {!isAuthenticated ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D69A48]/40 bg-[#FFF8EB] px-4 py-3 text-[13px] text-[#7A5218]">
          <span>
            Preview Mode: Sign in to enable live LangGraph AI responses, WebSocket
            voice streaming, and saved visit summaries.
          </span>
          <Link
            href="/login"
            className="rounded-lg bg-[#167C80] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#004F52]"
          >
            Sign In
          </Link>
        </div>
      ) : null}

      {voiceError ? (
        <div
          role="alert"
          className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-[#C84B31]/30 bg-[#FEF2F0] px-4 py-3 text-[13.5px] text-[#8F2D19]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{voiceError}</span>
          </div>
          <button
            type="button"
            onClick={() => setVoiceError("")}
            className="text-[12px] font-semibold underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Conversation Workspace */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          {/* Voice Activity Bar */}
          <section
            aria-label="Voice activity"
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE6E3] bg-white px-5 py-4"
          >
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                aria-label="Toggle microphone"
                onClick={handleToggleMic}
                disabled={sending}
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-150 disabled:opacity-60 ${
                  micActive
                    ? "bg-[#C84B31] text-white hover:bg-[#A63B24]"
                    : "bg-[#167C80] text-white hover:bg-[#004F52]"
                }`}
              >
                {micActive ? (
                  <Mic className="h-5 w-5 animate-pulse" strokeWidth={1.75} />
                ) : (
                  <MicOff className="h-5 w-5" strokeWidth={1.75} />
                )}
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      micActive
                        ? "bg-[#C84B31] animate-pulse"
                        : wsConnected
                          ? "bg-[#167C80]"
                          : "bg-[#53636C]"
                    }`}
                  />
                  <span className="font-heading text-[15px] font-semibold text-[#102C3A]">
                    {micActive
                      ? "Listening... click mic to send"
                      : sending
                        ? "Processing voice turn..."
                        : textOnly
                          ? "Text mode (click mic to speak)"
                          : "Tap microphone to speak"}
                  </span>
                </div>
                <div className="text-[12.5px] text-[#53636C] tabular-nums">
                  {wsConnected ? "Voice stream connected" : "Live session"} &bull;{" "}
                  {formatDuration(elapsedSeconds)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                aria-label="Voice language"
                value={voiceLanguage}
                onChange={async (e) => {
                  const nextLang = e.target.value;
                  setVoiceLanguage(nextLang);
                  if (isAuthenticated) {
                    try {
                      const res = await settingsService.updateSettings({
                        preferences: { voiceLanguage: nextLang },
                      });
                      setUser((prev) =>
                        prev ? { ...prev, settings: res.settings } : prev
                      );
                    } catch {
                      // Ignore offline preference sync errors
                    }
                  }
                }}
                className="rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-2.5 py-1.5 text-[12px] font-semibold text-[#102C3A] focus:border-[#167C80] focus:outline-none"
              >
                {VOICE_LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <div className="hidden h-8 items-center gap-1 sm:flex" aria-hidden="true">
                {WAVE_BARS.map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${micActive ? h : 6}px` }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      i % 2 === 0 ? "bg-[#167C80]" : "bg-[#102C3A]"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label={
                  speakerEnabled ? "Mute spoken replies" : "Enable spoken replies"
                }
                title={
                  speakerEnabled ? "Spoken replies on" : "Spoken replies muted"
                }
                onClick={() => {
                  const next = !speakerEnabled;
                  setSpeakerEnabled(next);
                  if (!next) {
                    stopSpokenAudio();
                  }
                }}
                className="rounded-lg border border-[#DCE6E3] p-2 text-[#53636C] transition-colors hover:bg-[#F7F9F8] hover:text-[#102C3A]"
              >
                {speakerEnabled ? (
                  <Volume2 className="h-4 w-4 text-[#167C80]" strokeWidth={1.75} />
                ) : (
                  <VolumeX className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </section>

          {liveTranscript ? (
            <div className="rounded-xl border border-[#167C80]/40 bg-[#EAF4F2] px-4 py-2.5 text-[13.5px] text-[#102C3A]">
              <span className="font-semibold text-[#004F52]">Live transcript: </span>
              {liveTranscript}
            </div>
          ) : null}

          {/* Conversation Transcript */}
          <section
            aria-label="Conversation transcript"
            className="space-y-4 rounded-2xl border border-[#DCE6E3] bg-white p-5 sm:p-6"
          >
            {isAuthenticated && messages.length > 0 ? (
              <div className="flex items-center justify-between border-b border-[#DCE6E3] pb-3">
                <span className="text-[12px] font-medium text-[#53636C]">
                  {conversationId ? "Active persisted conversation" : "New session"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setConversationId(null);
                    setMessages([]);
                    setSavedNotice(false);
                  }}
                  className="text-[12.5px] font-semibold text-[#167C80] hover:text-[#004F52]"
                >
                  + New Thread
                </button>
              </div>
            ) : null}

            {isAuthenticated && hasLoadedHistory && messages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DCE6E3] bg-[#F7F9F8] p-5 text-center">
                <p className="font-heading text-[15px] font-semibold text-[#102C3A]">
                  Start a new {textOnly ? "text" : "voice"} check-in
                </p>
                <p className="mt-1 text-[13px] text-[#53636C]">
                  Describe a symptom below, tap the microphone to speak, or ask about an uploaded photo.
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {[
                    "I have a dry cough in the morning",
                    "Check my uploaded symptom photo",
                    "Help me prepare questions for my doctor",
                  ].map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => appendUserMessage(starter)}
                      className="rounded-full border border-[#DCE6E3] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#102C3A] hover:border-[#167C80] hover:bg-[#EAF4F2]"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((msg) =>
              msg.role === "user" ? (
                <div
                  key={msg.id}
                  className="rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-4"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.8px] text-[#53636C]">
                    <span>{msg.label}</span>
                    <span className="tabular-nums">{msg.time}</span>
                  </div>
                  <p dir="auto" className="mt-2 text-[14.5px] leading-[22px] text-[#102C3A]">
                    &ldquo;{msg.text}&rdquo;
                  </p>
                  {msg.attachment ? (
                    <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#DCE6E3] bg-white px-3 py-1.5 text-[12px] font-medium text-[#102C3A]">
                      <Camera
                        className="h-3.5 w-3.5 text-[#D69A48]"
                        strokeWidth={1.75}
                      />
                      <span>{msg.attachment}</span>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="rounded-xl border border-[#DCE6E3] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#167C80] text-white">
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                      <span className="font-heading text-[14px] font-semibold text-[#102C3A]">
                        {msg.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {msg.badge ? (
                        <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#004F52]">
                          {msg.badge}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => speakText(msg.text)}
                        aria-label="Read reply aloud"
                        title="Read reply aloud"
                        className="rounded-md p-1 text-[#53636C] hover:bg-[#F7F9F8] hover:text-[#167C80]"
                      >
                        <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>

                  <p dir="auto" className="mt-2.5 whitespace-pre-line text-[14.5px] leading-[23px] text-[#53636C]">
                    {msg.text}
                  </p>

                  {msg.disclaimer ? (
                    <p className="mt-3 rounded-lg bg-[#EAF4F2] px-3 py-2 text-[13px] font-medium text-[#004F52]">
                      {msg.disclaimer}
                    </p>
                  ) : null}

                  {msg.citations?.length ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.citations.map((c, idx) => (
                        <span
                          key={`${c.articleId}-${idx}`}
                          className="rounded-md border border-[#DCE6E3] bg-[#F7F9F8] px-2 py-0.5 text-[11px] font-medium text-[#53636C]"
                        >
                          Source: {c.title}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {msg.quickReplies ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.quickReplies.map((reply) => (
                        <button
                          key={reply}
                          type="button"
                          onClick={() => appendUserMessage(reply)}
                          className="rounded-full border border-[#DCE6E3] bg-[#F7F9F8] px-3 py-1.5 text-[12.5px] font-medium text-[#102C3A] transition-colors duration-150 hover:border-[#167C80] hover:bg-[#EAF4F2]"
                        >
                          {reply}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )
            )}

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2.5 border-t border-[#DCE6E3] pt-4"
            >
              <Link
                href="/assistant/image-analysis"
                aria-label="Attach symptom image"
                title="Attach symptom image"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE6E3] bg-white text-[#53636C] transition-colors duration-150 hover:bg-[#F7F9F8] hover:text-[#102C3A]"
              >
                <Paperclip className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a follow-up or describe a symptom..."
                aria-label="Ask a follow-up or describe a symptom..."
                className="flex-1 rounded-lg border border-[#DCE6E3] bg-[#F7F9F8] px-3.5 py-2.5 text-[14px] text-[#102C3A] placeholder:text-[#53636C] focus:border-[#167C80] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#167C80] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#004F52] disabled:opacity-60"
              >
                <span>{sending ? "Thinking..." : "Send"}</span>
                <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </form>
          </section>
        </div>

        {/* Right Context Rail */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Live Context
              </h2>
              <span className="rounded-full bg-[#EAF4F2] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#004F52]">
                {isAuthenticated ? "Synced" : "Preview"}
              </span>
            </div>

            <dl className="space-y-3 text-[13.5px]">
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Primary Focus</dt>
                <dd className="font-semibold text-[#102C3A]">
                  {activeProfile?.primaryFocus || "Respiratory & Skin"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Timeline</dt>
                <dd className="font-semibold text-[#102C3A] tabular-nums">
                  {messages.filter((m) => m.role === "user").length} Turns
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE6E3] pb-2.5">
                <dt className="text-[#53636C]">Voice Stream</dt>
                <dd className="font-semibold text-[#102C3A]">
                  {wsConnected ? "WebSocket Live" : "HTTP / Ready"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#53636C]">Attachments</dt>
                <dd className="font-semibold text-[#167C80]">
                  {isAuthenticated
                    ? latestVisualCheck
                      ? "1 Encrypted Photo"
                      : "None yet"
                    : "Sample Reference"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-white p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-heading text-[17px] font-semibold text-[#102C3A]">
                Visual Reference
              </h2>
              {latestVisualCheck ? (
                <button
                  type="button"
                  onClick={() => setLinkVisualCheck((prev) => !prev)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                    linkVisualCheck
                      ? "bg-[#EAF4F2] text-[#004F52]"
                      : "bg-[#F7F9F8] text-[#53636C]"
                  }`}
                >
                  {linkVisualCheck ? "Linked to AI" : "Unlinked"}
                </button>
              ) : null}
            </div>
            <div className="mb-3 rounded-xl border border-[#DCE6E3] bg-[#F7F9F8] p-3">
              {visualPreviewUrl ? (
                <div className="flex h-28 flex-col items-center justify-center overflow-hidden rounded-lg border border-[#DCE6E3] bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={visualPreviewUrl}
                    alt={latestVisualCheck?.originalName || "Visual check"}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : isAuthenticated ? (
                <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-dashed border-[#DCE6E3] bg-white px-3 text-center">
                  <Camera className="h-5 w-5 text-[#53636C]" strokeWidth={1.75} />
                  <span className="mt-1.5 text-[12px] font-semibold text-[#102C3A]">
                    {latestVisualCheck?.originalName || "No photo uploaded yet"}
                  </span>
                </div>
              ) : (
                <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-[#DCE6E3] bg-gradient-to-br from-[#FFEEDD] via-[#F7DFC2] to-[#EAF4F2]">
                  <Camera className="h-5 w-5 text-[#D69A48]" strokeWidth={1.75} />
                  <span className="mt-1.5 text-[12px] font-semibold text-[#102C3A]">
                    forearm_check.jpg (Sample)
                  </span>
                </div>
              )}
            </div>
            <p className="text-[13px] leading-[19px] text-[#53636C]">
              {latestVisualCheck
                ? `Linked photo: ${latestVisualCheck.originalName || latestVisualCheck.title}`
                : isAuthenticated
                  ? "Upload a symptom photo to link visual observations with this chat."
                  : "Sample airway and skin context for preview mode."}
            </p>
            <div className="mt-3 flex gap-2">
              <Link
                href="/assistant/image-analysis"
                className="flex flex-1 items-center justify-center rounded-lg border border-[#DCE6E3] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                Upload Photo
              </Link>
              <Link
                href="/assistant/summary"
                className="flex flex-1 items-center justify-center rounded-lg border border-[#DCE6E3] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#102C3A] hover:bg-[#F7F9F8]"
              >
                Visit Summary
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DCE6E3] bg-[#EAF4F2] p-5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#167C80]"
                strokeWidth={1.75}
              />
              <p className="text-[12.5px] leading-[19px] text-[#004F52]">
                MediVoice AI provides informational support only and is not a
                medical diagnosis or substitute for a healthcare professional.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
