"use client";

import { useEffect, useRef, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Send, Copy, Check, Sparkles, Wand2, BarChart3, Newspaper, RefreshCw, Bookmark, BookmarkCheck,
} from "lucide-react";
import {
  genId,
  loadSessions,
  saveSessions,
  loadMessages,
  saveMessages,
  addDraft,
} from "@/lib/storage";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  parsed?: ParsedResponse | null;
  timestamp: string;
}

type ParsedResponse =
  | { type: "post_draft"; hook: string; content: string; topic: string }
  | { type: "improvement"; improved: string; changes: string[] }
  | { type: "analysis"; insights: string[]; hookPatterns: string[]; summary: string }
  | { type: "text" };

// ─── Quick chips config ───────────────────────────────────────────────────────

const CHIPS = [
  { icon: Sparkles, label: "Schrijf een post", prompt: "Schrijf een LinkedIn post voor mij. Vraag me eerst welk onderwerp of wat de briefing is." },
  { icon: Wand2,    label: "Verbeter mijn post", prompt: "Ik wil een bestaande post verbeteren. Plak hieronder de post die je wil verbeteren:" },
  { icon: BarChart3,label: "Analyseer mijn posts", prompt: "Analyseer mijn LinkedIn posts en geef me concrete inzichten over wat werkt en wat niet." },
  { icon: Newspaper,label: "Nieuws → post idee", prompt: "Geef me een actueel nieuws-gerelateerd post-idee voor mijn sector." },
];

// ─── Message renderer components ─────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button onClick={copy} className="btn-ghost" style={{ fontSize: "0.78rem", padding: "5px 12px", display: "flex", alignItems: "center", gap: 5 }}>
      {copied ? <Check size={12} color="var(--c-green)" /> : <Copy size={12} />}
      {copied ? "Gekopieerd!" : "Kopieer"}
    </button>
  );
}

function SaveDraftButton({ onSave }: { onSave: () => void }) {
  const [saved, setSaved] = useState(false);
  function handleSave() {
    onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }
  return (
    <button onClick={handleSave} className="btn-ghost" style={{ fontSize: "0.78rem", padding: "5px 12px", display: "flex", alignItems: "center", gap: 5, color: saved ? "var(--c-green)" : undefined }}>
      {saved ? <BookmarkCheck size={12} color="var(--c-green)" /> : <Bookmark size={12} />}
      {saved ? "Opgeslagen!" : "Opslaan als draft"}
    </button>
  );
}

function PostDraftCard({ data, onSaveDraft }: { data: { hook: string; content: string; topic: string }; onSaveDraft?: (content: string) => void }) {
  return (
    <div className="post-draft-card" style={{ marginTop: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
        <Sparkles size={13} color="var(--blue)" />
        <span style={{ fontSize: "0.72rem", color: "var(--blue)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Post draft
        </span>
        {data.topic && (
          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginLeft: 2 }}>· {data.topic}</span>
        )}
      </div>
      <pre style={{
        fontFamily: "inherit",
        fontSize: "0.88rem",
        color: "var(--text-primary)",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        margin: "0 0 14px",
        lineHeight: 1.65,
      }}>
        {data.content}
      </pre>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <CopyButton text={data.content} />
        {onSaveDraft && <SaveDraftButton onSave={() => onSaveDraft(data.content)} />}
      </div>
    </div>
  );
}

function ImprovementCard({ data, onSaveDraft }: { data: { improved: string; changes: string[] }; onSaveDraft?: (content: string) => void }) {
  return (
    <div className="post-draft-card" style={{ marginTop: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
        <Wand2 size={13} color="var(--c-green)" />
        <span style={{ fontSize: "0.72rem", color: "var(--c-green)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Verbeterde post
        </span>
      </div>
      <pre style={{
        fontFamily: "inherit",
        fontSize: "0.88rem",
        color: "var(--text-primary)",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        margin: "0 0 14px",
        lineHeight: 1.65,
      }}>
        {data.improved}
      </pre>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <CopyButton text={data.improved} />
        {onSaveDraft && <SaveDraftButton onSave={() => onSaveDraft(data.improved)} />}
      </div>
      {data.changes?.length > 0 && (
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--border-c)" }}>
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, marginBottom: 6 }}>Wat er veranderd is:</p>
          {data.changes.map((c, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 4 }}>
              <span style={{ color: "var(--blue)", fontSize: "0.75rem", flexShrink: 0, marginTop: 1 }}>✓</span>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>{c}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AnalysisCard({ data }: { data: { insights: string[]; hookPatterns: string[]; summary: string } }) {
  return (
    <div className="post-draft-card" style={{ marginTop: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
        <BarChart3 size={13} color="var(--c-amber)" />
        <span style={{ fontSize: "0.72rem", color: "var(--c-amber)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Analyse
        </span>
      </div>
      {data.summary && (
        <p style={{ fontSize: "0.88rem", color: "var(--text-primary)", marginBottom: 14, lineHeight: 1.5 }}>{data.summary}</p>
      )}
      {data.insights?.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Inzichten</p>
          {data.insights.map((ins, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 5 }}>
              <span style={{ color: "var(--blue)", fontSize: "0.82rem", flexShrink: 0 }}>→</span>
              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>{ins}</span>
            </div>
          ))}
        </div>
      )}
      {data.hookPatterns?.length > 0 && (
        <div>
          <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Hook patronen die werken</p>
          {data.hookPatterns.map((h, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 4 }}>
              <span style={{ color: "var(--c-amber)", fontSize: "0.82rem", flexShrink: 0 }}>⚡</span>
              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>{h}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MessageBubble({ msg, isStreaming, onSaveDraft }: { msg: Message; isStreaming?: boolean; onSaveDraft?: (content: string) => void }) {
  if (msg.role === "user") {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <div className="chat-bubble-user">{msg.content}</div>
      </div>
    );
  }

  const parsed = msg.parsed;

  return (
    <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 16 }}>
      <div className="chat-bubble-ai" style={{ width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
          <div style={{
            width: 26, height: 26, borderRadius: "50%",
            background: "var(--blue)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <Sparkles size={12} color="white" />
          </div>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>AI Partner</span>
        </div>

        {isStreaming ? (
          <div style={{ fontSize: "0.9rem", color: "var(--text-primary)", lineHeight: 1.6 }}>
            <span style={{ whiteSpace: "pre-wrap" }}>{msg.content}</span>
            <span className="cursor-blink" />
          </div>
        ) : parsed && parsed.type === "post_draft" ? (
          <PostDraftCard data={parsed} onSaveDraft={onSaveDraft} />
        ) : parsed && parsed.type === "improvement" ? (
          <ImprovementCard data={parsed} onSaveDraft={onSaveDraft} />
        ) : parsed && parsed.type === "analysis" ? (
          <AnalysisCard data={parsed} />
        ) : (
          <div style={{ fontSize: "0.9rem", color: "var(--text-primary)", lineHeight: 1.65, whiteSpace: "pre-wrap" }}>
            {msg.content}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Chat Page ───────────────────────────────────────────────────────────

export default function ChatPage() {
  return (
    <Suspense>
      <ChatPageInner />
    </Suspense>
  );
}

function ChatPageInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("s");

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(sessionId);
  const [firstName, setFirstName] = useState("Gebruiker");

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => { if (data.firstName) setFirstName(data.firstName); })
      .catch(() => {});
  }, []);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (sessionId) {
      setCurrentSessionId(sessionId);
      const loaded = loadMessages<Message>(sessionId);
      setMessages(loaded);
    } else {
      setCurrentSessionId(null);
      setMessages([]);
    }
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
  }

  function tryParseResponse(text: string): ParsedResponse {
    const trimmed = text.trim();
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed.type === "post_draft" || parsed.type === "improvement" || parsed.type === "analysis") {
          return parsed as ParsedResponse;
        }
      } catch { /* not JSON */ }
    }
    return { type: "text" };
  }

  const sendMessage = useCallback(async (userText?: string) => {
    const text = (userText ?? input).trim();
    if (!text || streamingId) return;

    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    let sid = currentSessionId;
    if (!sid) {
      sid = genId();
      setCurrentSessionId(sid);
      const sessions = loadSessions();
      sessions.push({ id: sid, title: text.slice(0, 40), createdAt: new Date().toISOString() });
      saveSessions(sessions);
      window.history.replaceState({}, "", `/chat?s=${sid}`);
    }

    const userMsg: Message = {
      id: genId(),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    const aiMsgId = genId();
    const aiMsg: Message = {
      id: aiMsgId,
      role: "assistant",
      content: "",
      parsed: null,
      timestamp: new Date().toISOString(),
    };

    const updatedWithUser = [...messages, userMsg];
    setMessages([...updatedWithUser, aiMsg]);
    saveMessages(sid!, [...updatedWithUser]);
    setStreamingId(aiMsgId);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedWithUser.map((m) => ({ role: m.role, content: m.content })),
        }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error("API error");

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        fullText += chunk;

        setMessages((prev) =>
          prev.map((m) => m.id === aiMsgId ? { ...m, content: fullText } : m)
        );
      }

      const parsed = tryParseResponse(fullText);
      const finalMsg: Message = {
        id: aiMsgId,
        role: "assistant",
        content: fullText,
        parsed,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...updatedWithUser, finalMsg];
      setMessages(finalMessages);
      saveMessages(sid!, finalMessages);

    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setMessages((prev) =>
        prev.map((m) => m.id === aiMsgId
          ? { ...m, content: "Er ging iets mis. Probeer het opnieuw.", parsed: { type: "text" } }
          : m
        )
      );
    } finally {
      setStreamingId(null);
    }
  }, [input, messages, currentSessionId, streamingId]);

  function saveDraftFromChat(content: string) {
    addDraft({ content, sourceText: "", sourceProfile: "" });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const hasMessages = messages.length > 0;

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      background: "var(--bg-base)",
    }}>
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: hasMessages ? "24px 0 0" : "0",
        display: "flex",
        flexDirection: "column",
      }}>
        {!hasMessages ? (
          <div style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 24px 120px",
            textAlign: "center",
          }}>
            <div style={{
              width: 72, height: 72,
              background: "var(--blue)",
              borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 24,
              boxShadow: "0 0 0 12px rgba(10,102,194,0.1), 0 0 0 24px rgba(10,102,194,0.05)",
            }}>
              <Sparkles size={30} color="white" />
            </div>

            <h1 className="font-display" style={{
              fontSize: "1.8rem", fontWeight: 800,
              color: "var(--text-primary)",
              marginBottom: 8, lineHeight: 1.2,
            }}>
              Hoi {firstName}, wat maken we vandaag?
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "1rem", marginBottom: 36, maxWidth: 420 }}>
              Jouw persoonlijke LinkedIn content partner. Vraag me om een post te schrijven, te verbeteren of je content te analyseren.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 40, maxWidth: 560 }}>
              {CHIPS.map(({ icon: Icon, label, prompt }) => (
                <button
                  key={label}
                  className="chat-chip"
                  onClick={() => sendMessage(prompt)}
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ maxWidth: 760, width: "100%", margin: "0 auto", padding: "0 24px 24px" }}>
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                isStreaming={streamingId === msg.id}
                onSaveDraft={saveDraftFromChat}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div style={{
        borderTop: hasMessages ? "1px solid var(--border-c)" : "none",
        padding: hasMessages ? "16px 24px 20px" : "0 24px 32px",
        background: "var(--bg-base)",
        maxWidth: 760 + 48,
        width: "100%",
        margin: "0 auto",
        boxSizing: "border-box",
      }}>
        {hasMessages && (
          <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
            {CHIPS.slice(0, 3).map(({ icon: Icon, label, prompt }) => (
              <button
                key={label}
                className="chat-chip"
                style={{ fontSize: "0.75rem", padding: "4px 10px" }}
                onClick={() => sendMessage(prompt)}
                disabled={!!streamingId}
              >
                <Icon size={11} />
                {label}
              </button>
            ))}
            {streamingId && (
              <button
                className="chat-chip"
                style={{ fontSize: "0.75rem", padding: "4px 10px", marginLeft: "auto" }}
                onClick={() => { abortRef.current?.abort(); setStreamingId(null); }}
              >
                <RefreshCw size={11} />
                Stop
              </button>
            )}
          </div>
        )}

        <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 10 }}>
          <textarea
            ref={textareaRef}
            className="chat-input"
            placeholder="Typ je vraag of briefing... (Enter om te sturen)"
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            rows={1}
            style={{ flex: 1 }}
            disabled={!!streamingId}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || !!streamingId}
            style={{
              width: 42, height: 42,
              borderRadius: 10,
              background: input.trim() && !streamingId ? "var(--blue)" : "var(--bg-hover)",
              border: "1px solid var(--border-light)",
              color: input.trim() && !streamingId ? "white" : "var(--text-muted)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: input.trim() && !streamingId ? "pointer" : "not-allowed",
              transition: "all 0.15s",
              flexShrink: 0,
            }}
          >
            {streamingId ? <div className="spinner" style={{ width: 16, height: 16 }} /> : <Send size={16} />}
          </button>
        </div>
        <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: 6, marginBottom: 0, textAlign: "center" }}>
          Enter om te sturen · Shift+Enter voor nieuwe regel
        </p>
      </div>
    </div>
  );
}
