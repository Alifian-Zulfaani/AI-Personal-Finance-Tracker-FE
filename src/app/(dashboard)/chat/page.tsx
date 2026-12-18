"use client";

import { Fragment, useState, useRef, useEffect } from "react";
import { useChat } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Send,
  Plus,
  MessageSquare,
  Sparkles,
  Loader2,
  History,
  X,
  Trash2,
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

const QUICK_PROMPTS = [
  "Analisis bulan ini",
  "Sisa saldo saya",
  "Tips hemat",
  "Kategori terbesar",
];

export default function ChatPage() {
  const {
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
  } = useChat();

  const [inputMessage, setInputMessage] = useState("");
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | "all" | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelectSession = async (sessionId: string) => {
    setShowHistoryDrawer(false);
    await loadMessages(sessionId);
  };

  const handleNewChat = () => {
    startNewChat();
    setShowHistoryDrawer(false);
    inputRef.current?.focus();
  };

  const handleSend = async (overrideMessage?: string) => {
    const text = (overrideMessage ?? inputMessage).trim();
    if (!text || isSending) return;
    if (!overrideMessage) setInputMessage("");
    await sendMessage(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      if (deleteTarget === "all") {
        await clearSessions();
      } else {
        await deleteSession(deleteTarget.id);
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col relative">
      {/* Top Bar */}
      <header className="flex items-center justify-between pb-2.5 border-b border-border shrink-0">
        <button
          type="button"
          onClick={() => setShowHistoryDrawer(true)}
          aria-label="Riwayat percakapan"
          className="h-9 w-9 rounded-xl border border-border bg-card flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
        >
          <History className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary" />
            <h1 className="text-sm font-bold text-foreground">FinAI Assistant</h1>
          </div>
          <span className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6FFBBF]" />
            Berdasarkan data keuangan Anda
          </span>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          aria-label="Percakapan baru"
          className="h-9 w-9 rounded-xl border border-border bg-card flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>
      </header>

      {/* Messages Area */}
      <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-3.5 no-scrollbar">
        {isLoadingMessages ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        ) : messages.length > 0 ? (
          <>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex gap-2.5",
                  msg.role === "USER" ? "justify-end" : "justify-start"
                )}
              >
                {msg.role === "ASSISTANT" && (
                  <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-1">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
                    msg.role === "USER"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-card border border-border text-foreground rounded-bl-sm"
                  )}
                >
                  <div>{renderFormattedContent(msg.content)}</div>
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex gap-2.5 justify-start">
                <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-3">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="h-12 w-12 rounded-2xl bg-[#EAF4F2] text-primary flex items-center justify-center mb-3">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-base font-bold text-foreground">
              Halo! Saya FinAI
            </h2>
            <p className="text-xs text-muted-foreground max-w-xs mt-1 leading-relaxed">
              Tanyakan kondisi pemasukan, pengeluaran, atau tips hemat berdasarkan transaksi Anda.
            </p>
          </div>
        )}
      </div>

      {/* Quick Prompts + Input Dock */}
      <div className="pt-2.5 pb-1 space-y-2 shrink-0 border-t border-border bg-background">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isSending}
              onClick={() => handleSend(prompt)}
              className="shrink-0 px-3 py-1.5 rounded-full bg-card border border-border text-xs font-medium text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Input
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tanya FinAI tentang keuanganmu..."
            disabled={isSending}
            className="flex-1 rounded-full bg-card"
            id="chat-input"
          />
          <Button
            onClick={() => handleSend()}
            disabled={!inputMessage.trim() || isSending}
            size="icon"
            className="rounded-full shrink-0"
            id="send-message-btn"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* History Drawer */}
      {showHistoryDrawer && (
        <div className="fixed inset-0 z-50 flex justify-center">
          <div
            className="fixed inset-0 bg-[#1B1C1A]/40 backdrop-blur-[2px]"
            onClick={() => setShowHistoryDrawer(false)}
          />
          <div className="relative z-50 w-full max-w-[460px] h-full pointer-events-none flex">
            <aside className="pointer-events-auto w-72 h-full bg-card border-r border-border flex flex-col shadow-xl">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">
                  Riwayat Percakapan
                </h2>
                <button
                  type="button"
                  onClick={() => setShowHistoryDrawer(false)}
                  aria-label="Tutup riwayat"
                  className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-3 border-b border-border">
                <Button
                  onClick={handleNewChat}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-1.5" /> Percakapan Baru
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {isLoadingSessions ? (
                  <div className="space-y-2 p-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-11 rounded-xl" />
                    ))}
                  </div>
                ) : sessions.length > 0 ? (
                  sessions.map((session) => (
                    <div
                      key={session.id}
                      className={cn(
                        "flex items-center gap-1 rounded-xl transition-colors",
                        activeSession === session.id
                          ? "bg-accent text-primary font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectSession(session.id)}
                        className="flex-1 min-w-0 text-left px-3 py-2.5 text-xs font-medium flex items-center gap-2"
                      >
                        <MessageSquare className="h-4 w-4 shrink-0" />
                        <span className="truncate">{session.title}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: session.id,
                            title: session.title || "Percakapan",
                          })
                        }
                        aria-label={`Hapus percakapan ${session.title}`}
                        className="p-2 mr-1 rounded-lg text-muted-foreground hover:text-[#C2410C] hover:bg-[#FFF1EB] transition-colors shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="py-10 text-center text-xs text-muted-foreground">
                    Belum ada percakapan
                  </div>
                )}
              </div>

              {sessions.length > 0 && (
                <div className="p-3 border-t border-border">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget("all")}
                    className="w-full text-[#C2410C] hover:text-[#C2410C] hover:bg-[#FFF1EB]"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Hapus Semua Riwayat
                  </Button>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* Delete Chat Session Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)} centered>
        <DialogContent onClose={() => setDeleteTarget(null)} className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {deleteTarget === "all"
                ? "Hapus Semua Riwayat?"
                : "Hapus Percakapan?"}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {deleteTarget === "all"
              ? "Seluruh riwayat chat dengan FinAI akan dihapus permanen untuk menghemat penyimpanan."
              : `Percakapan "${deleteTarget?.title ?? ""}" akan dihapus permanen.`}
          </p>
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              isLoading={isDeleting}
              className="flex-1"
            >
              Hapus
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
