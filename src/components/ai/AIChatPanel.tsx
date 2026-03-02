"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ChatMessage, AIMode, Phase } from "@/types";
import {
  Send,
  Mic,
  MicOff,
  Bot,
  User,
  ChevronRight,
  ChevronLeft,
  Lightbulb,
  MessageSquare,
  Wand2,
} from "lucide-react";

interface Props {
  projectId: string;
  phase: Phase;
  context?: string; // current canvas JSON for AI reference
  onApply?: (field: string, value: string) => void;
  initialOpen?: boolean;
}

const PHASE_LABELS: Record<Phase, string> = {
  "lean-canvas": "リーンキャンバス",
  persona: "ペルソナ設計",
  journey: "カスタマージャーニー",
};

const MODE_LABELS: Record<AIMode, { label: string; icon: typeof Bot; desc: string }> = {
  guide: {
    label: "ガイド",
    icon: Lightbulb,
    desc: "AIが質問を投げかけ、段階的に構築",
  },
  freeform: {
    label: "自由入力",
    icon: MessageSquare,
    desc: "自由に相談しながらAIがフィードバック",
  },
  voice: {
    label: "音声",
    icon: Mic,
    desc: "音声で話しながらAIと対話",
  },
};

const GUIDE_STARTERS: Record<Phase, string[]> = {
  "lean-canvas": [
    "どんな課題を解決しようとしていますか？",
    "誰に使ってほしいですか？ターゲット顧客を教えてください",
    "競合と比べてあなたの強みは何ですか？",
  ],
  persona: [
    "メインターゲットの典型的な一日を教えてください",
    "顧客が最も困っていることは何ですか？",
    "顧客はどこで情報を得ますか？",
  ],
  journey: [
    "顧客はどうやってあなたのサービスを知りますか？",
    "購入前に何を比較・検討しますか？",
    "体験後に顧客はどんな行動をとりますか？",
  ],
};

export function AIChatPanel({ projectId, phase, context, onApply, initialOpen = true }: Props) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [mode, setMode] = useState<AIMode>("guide");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initial greeting
  useEffect(() => {
    if (messages.length === 0) {
      const starter = GUIDE_STARTERS[phase][0];
      setMessages([
        {
          id: "init",
          role: "assistant",
          content: `こんにちは！**${PHASE_LABELS[phase]}**の作成をサポートします。\n\n${starter}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          phase,
          mode,
          context,
        }),
      });

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.content ?? "エラーが発生しました。もう一度お試しください。",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "接続エラーが発生しました。もう一度お試しください。",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, phase, mode, context, isLoading]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const toggleVoice = () => {
    if (typeof window === "undefined") return;
    type SREvent = { results: { [n: number]: { [n: number]: { transcript: string } } } };
    type SRInstance = {
      lang: string; continuous: boolean; interimResults: boolean;
      onresult: ((e: SREvent) => void) | null;
      onerror: (() => void) | null; onend: (() => void) | null;
      start: () => void;
    };
    type SRCtor = new () => SRInstance;
    const win = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      alert("このブラウザは音声入力に対応していません。Chrome をお使いください。");
      return;
    }
    if (isListening) { setIsListening(false); return; }
    const recognition = new SR();
    recognition.lang = "ja-JP";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => prev + transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
    setIsListening(true);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-4 bottom-4 w-12 h-12 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-colors flex items-center justify-center z-40"
        title="AIアシスタントを開く"
      >
        <Bot size={20} />
      </button>
    );
  }

  return (
    <div className="w-80 shrink-0 bg-white border-l border-slate-200 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center">
          <Bot size={15} className="text-indigo-600" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-slate-700">AIアシスタント</p>
          <p className="text-xs text-slate-400">{PHASE_LABELS[phase]}</p>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-slate-400 hover:text-slate-600 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Mode selector */}
      <div className="px-3 py-2 border-b border-slate-100 flex gap-1">
        {(Object.keys(MODE_LABELS) as AIMode[]).map((m) => {
          const { label, icon: Icon } = MODE_LABELS[m];
          return (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium transition-colors",
                mode === m
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-slate-500 hover:bg-slate-100"
              )}
            >
              <Icon size={12} />
              {label}
            </button>
          );
        })}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex gap-2 text-sm",
              msg.role === "user" ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div
              className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                msg.role === "user"
                  ? "bg-indigo-100 text-indigo-600"
                  : "bg-slate-100 text-slate-500"
              )}
            >
              {msg.role === "user" ? <User size={12} /> : <Bot size={12} />}
            </div>
            <div
              className={cn(
                "max-w-[85%] px-3 py-2 rounded-xl leading-relaxed whitespace-pre-wrap",
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-tr-sm"
                  : "bg-slate-100 text-slate-700 rounded-tl-sm"
              )}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
              <Bot size={12} className="text-slate-500" />
            </div>
            <div className="bg-slate-100 text-slate-500 px-3 py-2 rounded-xl rounded-tl-sm text-sm">
              <span className="animate-pulse">考え中...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {mode === "guide" && messages.length <= 2 && (
        <div className="px-3 py-2 border-t border-slate-100 space-y-1">
          <p className="text-xs text-slate-400 mb-1.5">クイック質問</p>
          {GUIDE_STARTERS[phase].slice(1).map((q, i) => (
            <button
              key={i}
              onClick={() => sendMessage(q)}
              className="w-full text-left text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition-colors line-clamp-1"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-slate-100">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="メッセージを入力... (Enter で送信)"
              rows={2}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 placeholder:text-slate-400 resize-none"
            />
          </div>
          <div className="flex flex-col gap-1.5 shrink-0">
            <button
              onClick={toggleVoice}
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                isListening
                  ? "bg-red-100 text-red-600 animate-pulse"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              )}
              title="音声入力"
            >
              {isListening ? <MicOff size={15} /> : <Mic size={15} />}
            </button>
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="送信"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
