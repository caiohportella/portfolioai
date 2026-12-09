"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Box, Briefcase, Code2, Loader2, Send, Sparkles, User, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { CHAT_PROFILE_QUERYResult } from "@/sanity.types";
import { useSidebar } from "../ui/sidebar";

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="mb-2 leading-relaxed last:mb-0">{children}</p>
  ),
  strong: ({ children }) => <strong className="font-bold">{children}</strong>,
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 pl-4 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1 pl-4 last:mb-0">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2 hover:opacity-80"
    >
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-lg bg-foreground/10 p-2.5 text-xs last:mb-0">
      {children}
    </pre>
  ),
  code: ({ className, children }) => (
    <code
      className={`rounded bg-foreground/10 px-1 py-0.5 font-mono text-[0.85em] [pre_&]:bg-transparent [pre_&]:p-0 ${className ?? ""}`}
    >
      {children}
    </code>
  ),
};

const STARTER_PROMPTS = [
  {
    icon: Briefcase,
    label: "Qual é sua experiência?",
    prompt: "Me conte sobre sua experiência profissional e cargos anteriores",
  },
  {
    icon: Code2,
    label: "Quais habilidades você tem?",
    prompt: "Quais tecnologias e linguagens de programação você domina?",
  },
  {
    icon: Box,
    label: "O que você já construiu?",
    prompt: "Mostre-me alguns dos seus projetos mais interessantes",
  },
  {
    icon: User,
    label: "Quem é você?",
    prompt: "Conte-me mais sobre você e sua trajetória",
  },
] as const;

export function Chat({
  profile,
}: {
  profile: CHAT_PROFILE_QUERYResult | null;
}) {
  const { toggleSidebar } = useSidebar();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const isLoading = status === "submitted" || status === "streaming";

  const getGreeting = () => {
    if (!profile?.firstName) {
      return "Olá! Me pergunte qualquer coisa sobre meu trabalho, experiência ou projetos.";
    }

    const fullName = [profile.firstName, profile.lastName]
      .filter(Boolean)
      .join(" ");

    return `Olá! Eu sou ${fullName}. Me pergunte qualquer coisa sobre meu trabalho, experiência ou projetos.`;
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput("");
  };

  const handleStarterClick = (prompt: string) => {
    if (isLoading) return;
    sendMessage({ text: prompt });
  };

  return (
    <div className="flex h-full w-full flex-col bg-background text-foreground z-50">
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <button
          type="button"
          onClick={() => toggleSidebar()}
          aria-label="Fechar chat"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
        <h2 className="text-sm font-medium">
          Conversar com {profile?.firstName || "Mim"}
        </h2>
        <div className="w-8" aria-hidden="true" />
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col justify-center gap-6 py-4">
            <div className="flex flex-col items-center text-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="max-w-sm text-sm text-muted-foreground">
                {getGreeting()}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {STARTER_PROMPTS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleStarterClick(item.prompt)}
                    className="flex items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-muted disabled:opacity-50"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((m) => {
              const text = m.parts
                .filter((p) => p.type === "text")
                .map((p) => p.text)
                .join("");

              if (!text) return null;

              const isUser = m.role === "user";

              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm break-words ${
                      isUser
                        ? "whitespace-pre-wrap bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {isUser ? (
                      text
                    ) : (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={markdownComponents}
                      >
                        {text}
                      </ReactMarkdown>
                    )}
                  </div>
                </div>
              );
            })}

            {status === "submitted" && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl bg-muted px-4 py-2.5 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Pensando...</span>
                </div>
              </div>
            )}

            {status === "error" && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                Não foi possível obter resposta. Tente novamente.
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="border-t border-border p-3 space-y-2">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tire sua dúvida..."
            disabled={isLoading}
            className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Enviar mensagem"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </form>

        <p className="text-center text-[11px] leading-tight text-muted-foreground">
          Aviso: Este é meu gêmeo alimentado por IA. Pode não ser 100% preciso e
          deve ser verificado quanto à precisão.
        </p>
      </div>
    </div>
  );
}

export default Chat;
