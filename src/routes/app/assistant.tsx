import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ChatWindow } from "@/components/stress/ChatWindow";
import { DashboardCard } from "@/components/stress/cards";
import {
  SUGGESTED_QUESTIONS,
  WEEK_TREND,
  chatWithAssistant,
  createChatMessage,
} from "@/services/stressEngine";
import { useApp } from "@/store/app-store";
import type { ChatMessage } from "@/types/stress";

export const Route = createFileRoute("/app/assistant")({
  head: () => ({
    meta: [
      { title: "AI Wellness Assistant — StressSense AI" },
      {
        name: "description",
        content:
          "Ask about your stress-risk score, contributing factors and next steps. Answers are generated locally from a built-in wellness knowledge base.",
      },
      { property: "og:title", content: "AI Wellness Assistant — StressSense AI" },
      {
        property: "og:description",
        content: "A context-aware wellness assistant that works without any external LLM API.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Assistant,
});

function Assistant() {
  const { prediction } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    createChatMessage(
      "assistant",
      "Hi — I'm your wellness assistant. I can explain your current stress-risk estimate, the factors behind it and practical next steps. I share wellbeing information only, never medical diagnoses.",
      ["General stress management"],
    ),
  ]);
  const [isThinking, setIsThinking] = useState(false);

  function handleSend(question: string) {
    setMessages((prev) => [...prev, createChatMessage("user", question)]);
    setIsThinking(true);
    window.setTimeout(() => {
      try {
        const { content, sources } = chatWithAssistant(question, prediction, WEEK_TREND);
        setMessages((prev) => [...prev, createChatMessage("assistant", content, sources)]);
      } catch {
        setMessages((prev) => [
          ...prev,
          createChatMessage(
            "assistant",
            "AI backend unavailable. Demo analysis is still available — try asking about your factors or next steps.",
          ),
        ]);
      } finally {
        setIsThinking(false);
      }
    }, 500);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">AI Wellness Assistant</h1>
        <p className="mt-1 text-muted-foreground">
          Context-aware answers built from your current prediction and a local knowledge base.
        </p>
      </header>

      <ChatWindow
        messages={messages}
        suggestions={SUGGESTED_QUESTIONS}
        isThinking={isThinking}
        onSend={handleSend}
      />

      <DashboardCard title="How responses are produced" description="Local RAG-style retrieval">
        <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Your question is matched against a local wellness knowledge base.</li>
          <li>The best-matching entries are retrieved with their topics.</li>
          <li>
            A deterministic generator combines the retrieved knowledge with your current prediction
            context.
          </li>
          <li>
            If a real LLM API is later configured, the same service layer can call it instead — no
            UI change needed.
          </li>
        </ol>
      </DashboardCard>
    </div>
  );
}
