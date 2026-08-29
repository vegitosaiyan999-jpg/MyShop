/**
 * Gujarati-first voice search built on the Web Speech API.
 *   • default language gu-IN (Gujarati), switchable to hi-IN / en-IN
 *   • every failure mode maps to a human-readable state — never a crash
 */
import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceLang = "gu-IN" | "hi-IN" | "en-IN";
export type VoiceError =
  | "unsupported"
  | "denied"
  | "no-speech"
  | "network"
  | "other";

export const VOICE_LANGS: Array<{ id: VoiceLang; label: string }> = [
  { id: "gu-IN", label: "ગુજરાતી" },
  { id: "hi-IN", label: "હિન્દી" },
  { id: "en-IN", label: "English" },
];

const LANG_KEY = "hot-voice-lang-v1";

/* Minimal structural typing for the vendor-prefixed SpeechRecognition API. */
interface Recognizer {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechResultEvent) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
interface SpeechResultEvent {
  resultIndex?: number;
  results: ArrayLike<{ isFinal: boolean; 0?: { transcript: string } }>;
}

function getConstructor(): (new () => Recognizer) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognizer;
    webkitSpeechRecognition?: new () => Recognizer;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useVoiceSearch(onFinal: (text: string) => void) {
  const [supported] = useState(() => getConstructor() !== null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<VoiceError | null>(null);
  const [interim, setInterim] = useState("");
  const [lang, setLangState] = useState<VoiceLang>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "gu-IN" || saved === "hi-IN" || saved === "en-IN") return saved;
    } catch {
      /* ignore */
    }
    return "gu-IN";
  });

  const recRef = useRef<Recognizer | null>(null);
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  const setLang = useCallback((l: VoiceLang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
  }, []);

  const start = useCallback(() => {
    const Ctor = getConstructor();
    if (!Ctor) {
      setError("unsupported");
      return;
    }
    setError(null);
    setInterim("");
    try {
      const rec = new Ctor();
      rec.lang = lang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      rec.onresult = (e) => {
        let interimText = "";
        let finalText = "";
        for (let i = e.resultIndex ?? 0; i < e.results.length; i++) {
          const chunk = e.results[i]?.[0]?.transcript ?? "";
          if (e.results[i].isFinal) finalText += chunk;
          else interimText += chunk;
        }
        if (interimText) setInterim(interimText);
        if (finalText.trim()) {
          setListening(false);
          onFinalRef.current(finalText.trim());
        }
      };
      rec.onerror = (e) => {
        const code = e?.error ?? "";
        setError(
          code === "not-allowed" || code === "service-not-allowed"
            ? "denied"
            : code === "no-speech"
              ? "no-speech"
              : code === "network" || code === "audio-capture"
                ? "network"
                : "other",
        );
        setListening(false);
        setInterim("");
      };
      rec.onend = () => {
        setListening(false);
        setInterim("");
      };

      recRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setError("other");
      setListening(false);
    }
  }, [lang]);

  /* release the mic if the component unmounts mid-listen */
  useEffect(
    () => () => {
      try {
        recRef.current?.abort();
      } catch {
        /* ignore */
      }
    },
    [],
  );

  return { supported, listening, error, interim, lang, setLang, start, stop, clearError: () => setError(null) };
}

/** Worker-friendly bilingual error copy. */
export function voiceErrorMessage(err: VoiceError): string {
  switch (err) {
    case "unsupported":
      return "Voice search is not supported on this device. Please type the product name. · આ ફોન પર વૉઇસ સર્ચ નથી — નામ લખો.";
    case "denied":
      return "Microphone permission denied — allow it in your browser settings. · માઇક્રોફોનની પરવાનગી આપો.";
    case "no-speech":
      return "Could not hear anything — tap the mic and speak clearly. · કંઈ સંભળાયું નહીં — ફરી બોલો.";
    case "network":
      return "Voice service could not be reached — try again. · વૉઇસ સેવા મળી નથી — ફરી પ્રયાસ કરો.";
    default:
      return "Voice search stopped — please try again. · ફરી પ્રયાસ કરો.";
  }
}
