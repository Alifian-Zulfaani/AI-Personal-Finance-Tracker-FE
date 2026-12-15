"use client";

import { useState, useEffect, useCallback } from "react";
import { aiService, getApiErrorMessage } from "@/services";
import { ChatMessage, ChatSession } from "@/types";
import { useToast } from "@/components/ui/toast";

export function useChat() {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const loadSessions = useCallback(async () => {
    try {
      const res = await aiService.getChatSessions();
      if (res.data.data) {
        setSessions(res.data.data.sessions);
      }
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal memuat riwayat percakapan."), "error");
    } finally {
      setIsLoadingSessions(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const loadMessages = useCallback(
    async (sessionId: string) => {
      setIsLoadingMessages(true);
      setActiveSession(sessionId);
      try {
        const res = await aiService.getChatMessages(sessionId);
        if (res.data.data) {
          setMessages(res.data.data.session.messages);
        }
      } catch (error: unknown) {
        toast(getApiErrorMessage(error, "Gagal memuat pesan."), "error");
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [toast]
  );

  const startNewChat = useCallback(() => {
    setActiveSession(null);
    setMessages([]);
  }, []);

  const deleteSession = useCallback(
    async (sessionId: string) => {
      try {
        await aiService.deleteChatSession(sessionId);
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
        if (activeSession === sessionId) {
          setActiveSession(null);
          setMessages([]);
        }
        toast("Riwayat percakapan dihapus.", "success");
        return true;
      } catch (error: unknown) {
        toast(getApiErrorMessage(error, "Gagal menghapus riwayat percakapan."), "error");
        return false;
      }
    },
    [activeSession, toast]
  );

  const clearSessions = useCallback(async () => {
    try {
      await aiService.clearChatSessions();
      setSessions([]);
      setActiveSession(null);
      setMessages([]);
      toast("Seluruh riwayat percakapan dihapus.", "success");
      return true;
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal menghapus seluruh riwayat."), "error");
      return false;
    }
  }, [toast]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isSending) return false;

      setIsSending(true);
      const tempUserMsg: ChatMessage = {
        id: `temp-${Date.now()}`,
        sessionId: activeSession || "",
        role: "USER",
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempUserMsg]);

      try {
        const res = await aiService.chat(trimmed, activeSession || undefined);
        if (res.data.data) {
          const { sessionId, message } = res.data.data;

          if (!activeSession) {
            setActiveSession(sessionId);
            loadSessions();
          }

          const aiMsg: ChatMessage = {
            id: `ai-${Date.now()}`,
            sessionId,
            role: "ASSISTANT",
            content: message,
            createdAt: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, aiMsg]);
        }
        return true;
      } catch (error: unknown) {
        toast(getApiErrorMessage(error, "Gagal mengirim pesan. Coba lagi."), "error");
        setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id));
        return false;
      } finally {
        setIsSending(false);
      }
    },
    [activeSession, isSending, loadSessions, toast]
  );

  return {
    sessions,
    activeSession,
    messages,
    isSending,
    isLoadingSessions,
    isLoadingMessages,
    loadMessages,
    startNewChat,
    sendMessage,
    deleteSession,
    clearSessions,
  };
}
