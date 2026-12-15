"use client";

import { Fragment, useState, useRef, useEffect, useCallback } from "react";
import { aiService } from "@/services";
import { getApiErrorMessage } from "@/services/api";
import { ChatSession, ChatMessage } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import {
  Send,
  Plus,
  MessageSquare,
  Bot,
  User,
  Sparkles,
  Loader2,
  PanelLeft,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Safely renders inline markdown (**bold**, *italic*, newlines) as React nodes
 * without dangerouslySetInnerHTML to prevent XSS.
 */
function renderFormattedContent(content: string) {
  const lines = content.split("\n");
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <Fragment key={lineIdx}>
        {tokens.map((token, tokenIdx) => {
          if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
            return <strong key={tokenIdx}>{token.slice(2, -2)}</strong>;
          }
          if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
            return <em key={tokenIdx}>{token.slice(1, -1)}</em>;
          }
          return <Fragment key={tokenIdx}>{token}</Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </Fragment>
    );
  });
}

export default function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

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

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadMessages = async (sessionId: string) => {
    setIsLoadingMessages(true);
    setActiveSession(sessionId);
    setShowMobileSidebar(false);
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
  };

  const startNewChat = () => {
    setActiveSession(null);
    setMessages([]);
    setShowMobileSidebar(false);
    inputRef.current?.focus();
  };

  const handleSend = async () => {
    if (!inputMessage.trim() || isSending) return;

    const userMsg = inputMessage.trim();
    setInputMessage("");
    setIsSending(true);

    // Optimistic UI: add user message immediately
    const tempUserMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      sessionId: activeSession || "",
      role: "USER",
      content: userMsg,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await aiService.chat(userMsg, activeSession || undefined);
      if (res.data.data) {
        const { sessionId, message } = res.data.data;

        if (!activeSession) {
          setActiveSession(sessionId);
          loadSessions(); // refresh session list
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
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal mengirim pesan. Coba lagi."), "error");
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id));
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] flex gap-4 animate-fade-in relative">
      {/* Mobile Session Overlay */}
      {showMobileSidebar && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setShowMobileSidebar(false)}
        />
      )}

      {/* Session Sidebar */}
      <Card
        className={cn(
          "glass-card flex-shrink-0 flex flex-col overflow-hidden transition-all duration-300 w-72",
          showMobileSidebar
            ? "fixed inset-y-4 left-4 z-40 flex bg-card/95 lg:static lg:z-auto"
            : "hidden lg:flex"
        )}
      >
        <div className="p-4 border-b border-white/[0.06] flex items-center gap-2">
          <Button onClick={startNewChat} className="flex-1" variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" /> Percakapan Baru
          </Button>
          <button
            onClick={() => setShowMobileSidebar(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/[0.06] text-muted-foreground"
            aria-label="Tutup riwayat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {isLoadingSessions ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : sessions.length > 0 ? (
            <div className="space-y-1">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => loadMessages(session.id)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group",
                    activeSession === session.id
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{session.title}</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">Belum ada percakapan</p>
            </div>
          )}
        </div>
      </Card>

      {/* Chat Area */}
      <Card className="glass-card flex-1 flex flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center gap-3">
          <button
            onClick={() => setShowMobileSidebar(!showMobileSidebar)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors"
            aria-label="Buka riwayat percakapan"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
          <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-violet-500 to-purple-400 flex items-center justify-center">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">FinAI Assistant</h2>
            <p className="text-xs text-muted-foreground">
              Asisten keuangan pribadi Anda
            </p>
          </div>
          <div className="ml-auto lg:hidden">
            <Button onClick={startNewChat} variant="ghost" size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {isLoadingMessages ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : messages.length > 0 ? (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-3 animate-fade-in",
                    msg.role === "USER" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "ASSISTANT" && (
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-violet-500 to-purple-400 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                      msg.role === "USER"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-white/[0.05] border border-white/[0.06] rounded-bl-md"
                    )}
                  >
                    <div>{renderFormattedContent(msg.content)}</div>
                  </div>
                  {msg.role === "USER" && (
                    <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                  )}
                </div>
              ))}
              {isSending && (
                <div className="flex gap-3 justify-start animate-fade-in">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-violet-500 to-purple-400 flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-white/[0.05] border border-white/[0.06] rounded-2xl rounded-bl-md px-4 py-3">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-r from-violet-500/20 to-purple-400/20 flex items-center justify-center mb-4">
                <Sparkles className="h-8 w-8 text-violet-400" />
              </div>
              <h3 className="font-semibold mb-2">Halo! Saya FinAI 👋</h3>
              <p className="text-sm text-muted-foreground max-w-sm mb-8">
                Saya asisten keuangan pribadi Anda. Tanyakan apa saja tentang
                keuangan Anda dan saya siap membantu!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
                {[
                  "Analisis pengeluaran saya bulan ini",
                  "Berapa sisa saldo saya?",
                  "Tips menghemat pengeluaran",
                  "Kategori terbesar pengeluaran saya",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      setInputMessage(suggestion);
                      inputRef.current?.focus();
                    }}
                    className="text-left text-sm px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] transition-colors text-muted-foreground hover:text-foreground"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="px-6 py-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3">
            <Input
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ketik pesan Anda..."
              disabled={isSending}
              className="flex-1"
              id="chat-input"
            />
            <Button
              onClick={handleSend}
              disabled={!inputMessage.trim() || isSending}
              size="icon"
              id="send-message-btn"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 text-center">
            FinAI dapat memberikan saran umum. Konsultasi ke ahli keuangan untuk keputusan besar.
          </p>
        </div>
      </Card>
    </div>
  );
}
