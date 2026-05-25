"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, ChevronDown, User, Bot, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { streamChatMessage } from "@/lib/claude";
import { ChatMessage, UserType } from "@/lib/types";

interface Props {
  context?: string;   // e.g. "gene:BRCA1 (Homo sapiens)" or "organism:Zebrafish"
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
        setMessages([{
          role: "assistant",
          content: initialMessage,
        }]);
      }
      setTimeout(() => inputRef.current?.focus(), 100);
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
    } catch (e: any) {
      setMessages(prev => [...prev, { role: "assistant", content: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
      setStreamingText("");
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-lg",
          "bg-teal-600 hover:bg-teal-500 text-white transition-all duration-200 animate-pulse-glow",
          open && "hidden"
        )}
        aria-label="Open AI assistant"
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      {/* Chat panel */}
      <div className={cn(
        "fixed bottom-6 right-6 z-50 w-[380px] max-h-[600px] flex flex-col rounded-2xl border border-border bg-card shadow-2xl",
        "transition-all duration-300 origin-bottom-right",
        open ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-navy-800/50 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span className="font-semibold text-sm">BioAI Assistant</span>
            {context && (
              <span className="text-xs text-teal-400/70 font-mono truncate max-w-[120px]" title={context}>
                · {context}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* User type selector */}
            <select
              value={userType}
              onChange={e => setUserType(e.target.value as UserType)}
              className="text-xs bg-muted border-none rounded-md px-2 py-1 text-muted-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {(Object.keys(USER_TYPE_LABELS) as UserType[]).map(t => (
                <option key={t} value={t}>{USER_TYPE_LABELS[t]}</option>
              ))}
            </select>
            <button onClick={() => setOpen(false)} className="p-1 rounded-md hover:bg-white/5 text-muted-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
          {messages.length === 0 && !loading && (
            <div className="text-center text-sm text-muted-foreground py-8">
              <Bot className="w-8 h-8 mx-auto mb-2 text-teal-500/40" />
              <p>Ask me anything about genomics, genes, or biology!</p>
              {context && <p className="mt-1 text-xs text-teal-400/60">Context: {context}</p>}
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={cn("flex gap-2.5", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
              <div className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                msg.role === "user" ? "bg-teal-600" : "bg-navy-700 border border-border"
              )}>
                {msg.role === "user" ? <User className="w-3.5 h-3.5 text-white" /> : <Bot className="w-3.5 h-3.5 text-teal-400" />}
              </div>
              <div className={cn(
                "max-w-[80%] rounded-xl px-3 py-2 text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-teal-600/20 text-foreground border border-teal-500/20"
                  : "bg-navy-800/60 text-foreground/90 border border-border"
              )}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}

          {/* Streaming message */}
          {loading && (
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-navy-700 border border-border flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5 text-teal-400" />
              </div>
              <div className="max-w-[80%] rounded-xl px-3 py-2 bg-navy-800/60 border border-border text-sm text-foreground/90">
                {streamingText ? (
                  <p className="whitespace-pre-wrap">{streamingText}<span className="animate-pulse ml-0.5">▌</span></p>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Loader2 className="w-3 h-3 animate-spin text-teal-400" />
                    <span className="text-muted-foreground">Thinking…</span>
                  </div>
                )}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-border">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
              placeholder="Ask about genes, diseases, pathways…"
              className="flex-1 bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
              disabled={loading}
            />
            <button
              onClick={send}
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            >
              <Send className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 text-center">
            Powered by Claude · For education only
          </p>
        </div>
      </div>
    </>
  );
}
