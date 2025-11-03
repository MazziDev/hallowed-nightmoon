"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
  streaming?: boolean;
}

export interface UseChatOptions {
  storageKey?: string;
  enableSpeech?: boolean;
}

const DEFAULT_STORAGE_KEY = "nightmoon-chat-history";
const STREAMING_FALLBACK = "Ainda estou contemplando as marés. Pode refazer a pergunta com outro brilho? — Nightmoon";

export function useChat(options: UseChatOptions = {}) {
  const { storageKey = DEFAULT_STORAGE_KEY } = options;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortController = useRef<AbortController | null>(null);

  useEffect(() => {
    const cached = window.localStorage.getItem(storageKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as ChatMessage[];
        const normalized = parsed.map((entry) =>
          entry.role === "assistant" && !entry.content?.trim()
            ? { ...entry, content: STREAMING_FALLBACK }
            : entry
        );
        setMessages(normalized);
      } catch (err) {
        console.warn("Failed to parse cached chat history", err);
      }
    }
  }, [storageKey]);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(messages));
  }, [messages, storageKey]);

  const stopStreaming = useCallback(() => {
    abortController.current?.abort();
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      setError(null);
      setIsSending(true);
      let assistantId: string | null = null;

      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, userMessage]);

      const controller = new AbortController();
      abortController.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: content,
            history: messages.slice(-8).map(({ role, content }) => ({ role, content })),
          }),
          signal: controller.signal,
        });

        const contentType = res.headers.get("content-type") ?? "";
        if (!res.ok) {
          let fallback = "Nightmoon silenciou-se por um instante. Tente novamente.";
          if (contentType.includes("application/json")) {
            try {
              const body = await res.json();
              fallback = String(body?.error ?? body?.message ?? fallback);
            } catch (parseError) {
              console.warn("Falha ao interpretar resposta de erro do chat", parseError);
            }
          }

          const assistantMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: fallback,
            createdAt: Date.now(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setError(fallback);
          setIsSending(false);
          abortController.current = null;
          return;
        }

        if (contentType.includes("application/json") || !res.body) {
          const data = await res.json();
          const payload = String(data?.message ?? data?.error ?? "").trim();
          const assistantMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: payload || STREAMING_FALLBACK,
            createdAt: Date.now(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setError(null);
          setIsSending(false);
          abortController.current = null;
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "",
          createdAt: Date.now(),
          streaming: true,
        };
        assistantId = assistantMessage.id;

        setMessages((prev) => [...prev, assistantMessage]);

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          assistantMessage = {
            ...assistantMessage,
            content: assistantMessage.content + chunk,
          };
          setMessages((prev) => prev.map((msg) => (msg.id === assistantMessage.id ? assistantMessage : msg)));
        }

        const trimmed = assistantMessage.content.trim();
        assistantMessage = {
          ...assistantMessage,
          streaming: false,
          content: trimmed || STREAMING_FALLBACK,
        };
  setMessages((prev) => prev.map((msg) => (msg.id === assistantMessage.id ? assistantMessage : msg)));
  setError(null);
      } catch (err) {
        console.error("Nightmoon chat client error", err);
        const fallback = STREAMING_FALLBACK;
        setError(fallback);
        if (assistantId) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId
                ? { ...msg, streaming: false, content: fallback, createdAt: Date.now() }
                : msg
            )
          );
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: fallback,
              createdAt: Date.now(),
            },
          ]);
        }
      } finally {
        setIsSending(false);
        abortController.current = null;
      }
    },
    [messages]
  );

  return {
    messages,
    isSending,
    error,
    sendMessage,
    stopStreaming,
  };
}
