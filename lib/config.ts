import path from "path";
import fs from "fs";

export interface UserConfig {
  name: string;
  linkedinUrl: string;
  sector: string;
  newsFeeds: string[];
  isConfigured: boolean;
}

const DATA_DIR = "mijn-profiel";

export function loadConfig(): UserConfig {
  const configPath = path.join(process.cwd(), "config.json");
  try {
    const raw = fs.readFileSync(configPath, "utf-8");
    return JSON.parse(raw) as UserConfig;
  } catch {
    return {
      name: "",
      linkedinUrl: "",
      sector: "",
      newsFeeds: [],
      isConfigured: false,
    };
  }
}

export function getFirstName(): string {
  const config = loadConfig();
  return config.name.split(" ")[0] || "Gebruiker";
}

export function getDataDir(): string {
  return path.join(process.cwd(), "data", DATA_DIR);
}

export function getInitials(): string {
  const config = loadConfig();
  const parts = config.name.trim().split(/\s+/);
  if (parts.length === 0 || parts[0] === "") return "?";
  return parts.map((p) => p[0].toUpperCase()).join("").slice(0, 2);
}
