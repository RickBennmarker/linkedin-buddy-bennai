import { STORAGE_KEYS, EVENTS } from "@/lib/constants";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
}

export interface PostDraft {
  id: string;
  content: string;
  sourceText: string;
  sourceProfile: string;
  createdAt: string;
  status: "draft" | "posted";
}

export interface SavedProfile {
  profileUrl: string;
  name: string;
  posts: unknown[];
  savedAt: string;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function genId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ─── Sessions ───────────────────────────────────────────────────────────────

export function loadSessions(): ChatSession[] {
  return safeGet<ChatSession[]>(STORAGE_KEYS.sessions, []);
}

export function saveSessions(sessions: ChatSession[]): void {
  localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sessions));
  window.dispatchEvent(new Event(EVENTS.sessionsUpdated));
}

export function deleteSession(id: string): ChatSession[] {
  const sessions = loadSessions().filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sessions));
  localStorage.removeItem(STORAGE_KEYS.messages(id));
  window.dispatchEvent(new Event(EVENTS.sessionsUpdated));
  return sessions;
}

// ─── Messages ───────────────────────────────────────────────────────────────

export function loadMessages<T>(sessionId: string): T[] {
  return safeGet<T[]>(STORAGE_KEYS.messages(sessionId), []);
}

export function saveMessages<T>(sessionId: string, messages: T[]): void {
  localStorage.setItem(STORAGE_KEYS.messages(sessionId), JSON.stringify(messages));
}

// ─── Drafts ─────────────────────────────────────────────────────────────────

export function loadDrafts(): PostDraft[] {
  return safeGet<PostDraft[]>(STORAGE_KEYS.drafts, []);
}

export function saveDrafts(drafts: PostDraft[]): void {
  localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(drafts));
  window.dispatchEvent(new Event(EVENTS.draftsUpdated));
}

export function addDraft(draft: Omit<PostDraft, "id" | "createdAt" | "status">): void {
  const existing = loadDrafts();
  const newDraft: PostDraft = {
    id: `${Date.now()}_${genId()}`,
    createdAt: new Date().toISOString(),
    status: "draft",
    ...draft,
  };
  saveDrafts([...existing, newDraft]);
}

export function getDraftCount(): number {
  return loadDrafts().filter((d) => d.status === "draft").length;
}

// ─── Inspiratie Profiles ────────────────────────────────────────────────────

export function loadInspiratieProfiles(): SavedProfile[] {
  return safeGet<SavedProfile[]>(STORAGE_KEYS.inspiratieProfiles, []);
}

export function saveInspiratieProfiles(profiles: SavedProfile[]): void {
  localStorage.setItem(STORAGE_KEYS.inspiratieProfiles, JSON.stringify(profiles));
}
