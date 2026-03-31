// ─── AI Model ────────────────────────────────────────────────────────────────

export const AI_MODEL = "claude-sonnet-4-6";

export const TEMPERATURES = {
  creative: 0.85,
  generate: 0.8,
  chat: 0.8,
  improve: 0.7,
  analyze: 0.3,
} as const;

// ─── localStorage Keys ──────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  sessions: "lbh_chats",
  messages: (id: string) => `lbh_msgs_${id}`,
  drafts: "lbh_drafts",
  theme: "lbh_theme",
  inspiratieProfiles: "lbh_inspiratie_profiles",
} as const;

// ─── Custom Events ──────────────────────────────────────────────────────────

export const EVENTS = {
  sessionsUpdated: "lbh_sessions_updated",
  draftsUpdated: "lbh_drafts_updated",
} as const;
