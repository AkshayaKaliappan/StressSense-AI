import { Bot, SendHorizonal, User } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/stress";

export function ChatWindow({
  messages,
  suggestions,
  isThinking,
  onSend,
}: {
  messages: ChatMessage[];
  suggestions: string[];
  isThinking: boolean;
  onSend: (question: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isThinking]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || isThinking) return;
    setDraft("");
    onSend(question);
  }

  return (
    <div className="flex h-[min(70vh,640px)] flex-col rounded-2xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
      <div
        className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
        role="log"
        aria-live="polite"
        aria-label="Conversation with the AI wellness assistant"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn("flex gap-3", message.role === "user" && "flex-row-reverse")}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full",
                message.role === "user" ? "bg-secondary" : "bg-primary/10 text-primary",
              )}
            >
              {message.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
            </span>
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line",
                message.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/60 text-foreground",
              )}
            >
              {message.content}
              {message.sources.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {message.sources.map((source) => (
                    <Badge key={source} variant="outline" className="rounded-full text-[11px]">
                      {source}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {isThinking ? (
          <p className="text-sm text-muted-foreground">Assistant is composing a response…</p>
        ) : null}
        <div ref={endRef} />
      </div>

      <div className="border-t border-border/70 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full text-xs"
              onClick={() => onSend(suggestion)}
              disabled={isThinking}
            >
              {suggestion}
            </Button>
          ))}
        </div>
        <form onSubmit={submit} className="flex items-center gap-2">
          <label htmlFor="assistant-input" className="sr-only">
            Ask the wellness assistant a question
          </label>
          <Input
            id="assistant-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask about your score, factors or next steps…"
            autoComplete="off"
          />
          <Button type="submit" disabled={isThinking || draft.trim().length === 0}>
            <SendHorizonal className="size-4" aria-hidden="true" />
            <span className="sr-only">Send message</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
