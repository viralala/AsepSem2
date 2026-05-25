"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, User, Bot, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { streamChatMessage } from "@/lib/claude";
import { ChatMessage, UserType } from "@/lib/types";

interface Props {
  context?: string;
  initialMessage?: string;
}

const USER_TYPE_LABELS: Record<UserType, string> = {
  layperson: "Simple",
  student: "Student",
  researcher: "Expert",
};

export function GenomicChatbot({ context, initialMessage }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState<UserType>("layperson");
  const [streamingText, setStreamingText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      if (messages.length === 0 && initialMessage) {
        setMessages([{ role: "assistant", content: initialMessage }]);
      }
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const newMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setLoading(true);
    setStreamingText("");
    let full = "";
    try {
      for await (const chunk of streamChatMessage(newMessages, userType, context)) {
        full += chunk;
        setStreamingText(full);
      }
      setMessages(prev => [...prev, { role: "assistant", content: full }]);
    } catch (e: unknown) {
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: `Error: ${e instanceof Error ? e.message : "Unknown error"}` },
      ]);
    } finally {
      setLoading(false);
      setStreamingText("");
    }
  };

  return (
    <>
      {/* ── Floating action button ─────────────────────────── */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="fab"
            onClick={() => setOpen(true)}
            aria-label="Open AI assistant"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1, boxShadow: "0 0 28px rgba(45,212,191,0.55)" }}
            whileTap={{ scale: 0.93 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-2xl"
          >
            {/* Pulsing ring */}
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-teal-400/60"
              animate={{ scale: [1, 1.5, 1.5], opacity: [0.7, 0, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            />
            <MessageSquare className="w-6 h-6 relative z-10" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Chat panel ────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-h-[600px] flex flex-col rounded-2xl shadow-2xl overflow-hidden"
            // Glass panel
          >
            {/* Glass background */}
            <div className="absolute inset-0 bg-[rgba(5,12,42,0.75)] backdrop-blur-2xl rounded-2xl border border-white/10 pointer-events-none" />

            {/* ── Header ── */}
            <div className="relative flex items-center justify-between px-4 py-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                {/* Pulsing status dot */}
                <motion.span
                  className="w-2 h-2 rounded-full bg-teal-400 block"
                  animate={{ scale: [1, 1.35, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                />
                <span className="font-semibold text-sm text-white">BioAI Assistant</span>
                {context && (
                  <span className="text-xs text-teal-400/70 font-mono truncate max-w-[110px]" title={context}>
                    · {context}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={userType}
                  onChange={e => setUserType(e.target.value as UserType)}
                  className="text-xs bg-white/5 border border-white/10 rounded-md px-2 py-1 text-muted-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {(Object.keys(USER_TYPE_LABELS) as UserType[]).map(t => (
                    <option key={t} value={t}>{USER_TYPE_LABELS[t]}</option>
                  ))}
                </select>
                <motion.button
                  onClick={() => setOpen(false)}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-1 rounded-md hover:bg-white/8 text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* ── Messages ── */}
            <div className="relative flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
              {messages.length === 0 && !loading && (
                <div className="text-center text-sm text-muted-foreground py-8">
                  <Bot className="w-8 h-8 mx-auto mb-2 text-teal-500/40" />
                  <p>Ask me anything about genomics, genes, or biology!</p>
                  {context && (
                    <p className="mt-1 text-xs text-teal-400/60">Context: {context}</p>
                  )}
                </div>
              )}

              <AnimatePresence initial={false}>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className={cn("flex gap-2.5", msg.role === "user" ? "flex-row-reverse" : "flex-row")}
                  >
                    <div
                      className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                        msg.role === "user"
                          ? "bg-teal-600"
                          : "bg-white/8 border border-white/12"
                      )}
                    >
                      {msg.role === "user" ? (
                        <User className="w-3.5 h-3.5 text-white" />
                      ) : (
                        <Bot className="w-3.5 h-3.5 text-teal-400" />
                      )}
                    </div>
                    <div
                      className={cn(
                        "max-w-[80%] rounded-xl px-3 py-2 text-sm leading-relaxed",
                        msg.role === "user"
                          ? "bg-teal-600/20 text-foreground border border-teal-500/20"
                          : "bg-white/5 text-foreground/90 border border-white/8"
                      )}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Streaming indicator */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2.5"
                >
                  <div className="w-7 h-7 rounded-full bg-white/8 border border-white/12 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-teal-400" />
                  </div>
                  <div className="max-w-[80%] rounded-xl px-3 py-2 bg-white/5 border border-white/8 text-sm text-foreground/90">
                    {streamingText ? (
                      <p className="whitespace-pre-wrap">
                        {streamingText}
                        <motion.span
                          animate={{ opacity: [1, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity }}
                          className="ml-0.5"
                        >
                          ▌
                        </motion.span>
                      </p>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <Loader2 className="w-3 h-3 animate-spin text-teal-400" />
                        <span className="text-muted-foreground">Thinking…</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* ── Input ── */}
            <div className="relative p-3 border-t border-white/[0.08]">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
                  placeholder="Ask about genes, diseases, pathways…"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
                  disabled={loading}
                />
                <motion.button
                  onClick={send}
                  disabled={!input.trim() || loading}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  className="w-9 h-9 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <Send className="w-3.5 h-3.5 text-white" />
                </motion.button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5 text-center">
                Powered by Claude · For education only
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
