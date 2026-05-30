import { useCallback, useEffect, useRef, useState } from "react";

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

type SpeechRecognitionInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
};

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;

  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };

  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type UseSpeechToTextOptions = {
  lang?: string;
  getBaseText: () => string;
  onTextChange: (value: string) => void;
};

export function useSpeechToText({
  lang = "pt-BR",
  getBaseText,
  onTextChange,
}: UseSpeechToTextOptions) {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const listenBaseRef = useRef("");

  useEffect(() => {
    const Ctor = getSpeechRecognitionCtor();
    setIsSupported(!!Ctor);
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    recognition.onresult = (event) => {
      let sessionText = "";
      for (let i = 0; i < event.results.length; i++) {
        sessionText += event.results[i][0].transcript;
      }

      const base = listenBaseRef.current.trim();
      const spoken = sessionText.trim();
      const combined = [base, spoken].filter(Boolean).join(" ");
      onTextChange(combined);
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted" || event.error === "no-speech") {
        return;
      }
      if (event.error === "not-allowed") {
        setError("Permita o uso do microfone no navegador para falar com a IA.");
      } else if (event.error === "network") {
        setError("Reconhecimento de voz requer conexão com a internet.");
      } else {
        setError("Não foi possível capturar o áudio. Tente novamente.");
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
      recognitionRef.current = null;
    };
  }, [lang, onTextChange]);

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setError("Seu navegador não suporta ditado por voz. Use Chrome ou Edge.");
      return;
    }

    setError(null);
    listenBaseRef.current = getBaseText();
    setIsListening(true);

    try {
      recognition.start();
    } catch {
      recognition.stop();
      setTimeout(() => {
        try {
          recognition.start();
        } catch {
          setError("Não foi possível iniciar o microfone.");
          setIsListening(false);
        }
      }, 120);
    }
  }, [getBaseText]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isSpeechSupported: isSupported,
    isListening,
    error,
    toggleListening,
    startListening,
    stopListening,
    clearError: () => setError(null),
  };
}
