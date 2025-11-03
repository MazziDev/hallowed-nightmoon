"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useChat } from "./useChat";
import { ChatMessage } from "./useChat";
import Link from "next/link";

interface ChatDrawerProps {
  defaultOpen?: boolean;
}

// Simple Web Speech API wrapper for optional text-to-speech playback.
function useSpeechPlayback(enabled: boolean) {
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const previousVoicesHandlerRef = useRef<(((this: SpeechSynthesis, ev: Event) => unknown) | null)>(null);

  const pickVoice = useCallback((voices: SpeechSynthesisVoice[]) => {
    if (!voices.length) return null;
    const feminineHints = ["maria", "camila", "luana", "helena", "femin", "female", "mulher"];
    const normalized = voices.filter((voice) => voice.lang?.toLowerCase().startsWith("pt"));

    for (const hint of feminineHints) {
      const candidate = normalized.find((voice) => voice.name.toLowerCase().includes(hint));
      if (candidate) {
        return candidate;
      }
    }

    if (normalized.length > 0) {
      return normalized[0];
    }

    return (
      voices.find((voice) => /portuguese/i.test(voice.name)) ?? voices.find((voice) => voice.lang?.toLowerCase().includes("pt")) ?? voices[0] ?? null
    );
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) {
      console.warn("Web Speech API não está disponível neste navegador.");
      return;
    }

    const synth = window.speechSynthesis;

    const updateVoice = () => {
      const voices = synth.getVoices();
      if (voices.length === 0) return;
      preferredVoiceRef.current = pickVoice(voices);
    };

    updateVoice();

    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", updateVoice);
    } else {
      previousVoicesHandlerRef.current = synth.onvoiceschanged ?? null;
      synth.onvoiceschanged = updateVoice;
    }

    return () => {
      if (typeof synth.removeEventListener === "function") {
        synth.removeEventListener("voiceschanged", updateVoice);
      } else if ("onvoiceschanged" in synth) {
        synth.onvoiceschanged = previousVoicesHandlerRef.current ?? null;
      }
    };
  }, [enabled, pickVoice]);

  const speak = useCallback(
    (text: string) => {
      if (!enabled || typeof window === "undefined") return;
      const synth = window.speechSynthesis;
      if (!synth) return;

      const ensureVoice = () => {
        if (preferredVoiceRef.current) return;
        const voices = synth.getVoices();
        if (voices.length > 0) {
          preferredVoiceRef.current = pickVoice(voices);
        }
      };

      ensureVoice();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.94;
      utterance.pitch = 1.18;
      utterance.volume = 0.82;

      if (preferredVoiceRef.current) {
        utterance.voice = preferredVoiceRef.current;
      }

      synth.cancel();
      synth.speak(utterance);
    },
    [enabled, pickVoice]
  );

  return speak;
}

export default function ChatDrawer({ defaultOpen = false }: ChatDrawerProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const { messages, sendMessage, isSending, error } = useChat();
  const speak = useSpeechPlayback(ttsEnabled);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const node = listRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    const latestAssistant = [...messages].reverse().find((msg) => msg.role === "assistant" && !msg.streaming);
    if (latestAssistant) {
      speak(latestAssistant.content);
    }
  }, [messages, speak]);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    const handleWhisper = () => {
      setOpen(true);
      const cached = window.localStorage.getItem("nightmoon-prefill");
      if (cached && inputRef.current) {
        try {
          const data = JSON.parse(cached) as { prompt?: string };
          if (data.prompt) {
            inputRef.current.value = data.prompt;
          }
        } catch (error) {
          console.warn("Falha ao interpretar prefill do Nightmoon", error);
        }
      }
    };

    window.addEventListener("nightmoon-open", handleOpen);
    window.addEventListener("nightmoon-whisper", handleWhisper);
    return () => {
      window.removeEventListener("nightmoon-open", handleOpen);
      window.removeEventListener("nightmoon-whisper", handleWhisper);
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = inputRef.current?.value ?? "";
    if (!value.trim()) return;
    sendMessage(value.trim());
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const toggleDrawer = () => setOpen((prev) => !prev);

  return (
    <>
      <motion.button
        onClick={toggleDrawer}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-full border border-night-veil bg-night-ink/80 px-5 py-3 text-sm uppercase tracking-[0.35em] text-lunar-200 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-ink/70 hover:text-lunar-100"
        whileTap={{ scale: 0.96 }}
      >
        {open ? "Fechar" : "Nightmoon"}
      </motion.button>

      <AnimatePresence>
        {open ? (
          <motion.aside
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed bottom-20 right-6 z-40 w-full max-w-md overflow-hidden rounded-3xl border border-night-veil bg-night-ink/90 shadow-2xl backdrop-blur-lg"
          >
            <header className="border-b border-night-veil/60 p-5 text-lunar-100">
              <p className="text-xs uppercase tracking-[0.4em] text-lunar-400">Converse com</p>
              <h2 className="mt-1 text-xl font-semibold text-glow">Nightmoon</h2>
              <p className="mt-2 text-xs text-lunar-400">
                Segredos lunares entre poesia e ciência. Digite <code className="rounded bg-night-veil px-1">/phase 1969-07-20</code> ou <code className="rounded bg-night-veil px-1">/wiki mare imbrium</code>.
              </p>
            </header>

            <div ref={listRef} className="flex max-h-96 flex-col gap-4 overflow-y-auto p-5">
              {messages.length === 0 ? (
                <p className="text-sm text-lunar-400">
                  &quot;Fale, viajante. Que brilho seus olhos carregam ao ver minha pele craterada?&quot;
                </p>
              ) : (
                messages.map((message) => <ChatBubble key={message.id} message={message} />)
              )}
              {error ? <p className="rounded-2xl border border-red-500/50 bg-red-500/10 px-4 py-2 text-sm text-red-200">{error}</p> : null}
            </div>

            <footer className="border-t border-night-veil/60 p-5">
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <textarea
                  ref={inputRef}
                  rows={3}
                  className="min-h-[90px] w-full resize-none rounded-2xl border border-night-veil/60 bg-night-veil px-4 py-3 text-sm text-lunar-100 focus:border-lunar-400 focus:outline-none"
                  placeholder="Sussurre algo para a noite..."
                />
                <div className="flex items-center justify-between gap-3 text-xs text-lunar-400">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={ttsEnabled}
                      onChange={(event) => setTtsEnabled(event.target.checked)}
                      className="accent-lunar-400"
                    />
                    Voz da lua
                  </label>
                  <Link href="/privacy" className="underline hover:text-lunar-200">
                    Privacidade
                  </Link>
                </div>
                <button
                  type="submit"
                  disabled={isSending}
                  className="nightmoon-gradient rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-lunar-100 transition hover:opacity-95 disabled:cursor-wait disabled:opacity-60"
                >
                  {isSending ? "Invocando" : "Enviar"}
                </button>
              </form>
            </footer>
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isAssistant = message.role === "assistant";
  return (
    <div className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={`max-w-[80%] rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-lg ${
          isAssistant
            ? "border border-lunar-400/20 bg-night-veil text-lunar-100"
            : "bg-lunar-400/20 text-lunar-100"
        }`}
      >
        <p>{message.content}</p>
        {message.streaming ? <span className="mt-2 inline-block animate-pulse text-xs text-lunar-400">…</span> : null}
      </motion.div>
    </div>
  );
}
