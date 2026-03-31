"use client";

import { Linkedin, Terminal, FileText } from "lucide-react";

export default function SetupPage() {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      padding: "48px 24px",
      background: "var(--bg-base)",
    }}>
      {/* Logo */}
      <div style={{
        width: 80, height: 80,
        background: "var(--blue)",
        borderRadius: "50%",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 32,
        boxShadow: "0 0 0 12px rgba(10,102,194,0.1), 0 0 0 24px rgba(10,102,194,0.05)",
      }}>
        <Linkedin size={36} color="white" />
      </div>

      <h1 className="font-display" style={{
        fontSize: "2rem", fontWeight: 800,
        color: "var(--text-primary)",
        marginBottom: 8,
        textAlign: "center",
      }}>
        Welkom bij LinkedIn Buddy
      </h1>
      <p style={{
        color: "var(--text-secondary)",
        fontSize: "1.05rem",
        marginBottom: 48,
        textAlign: "center",
        maxWidth: 480,
      }}>
        Jouw persoonlijke AI content partner voor LinkedIn. Stel hem in 5 minuten in voor jouw profiel.
      </p>

      {/* Steps */}
      <div style={{ maxWidth: 560, width: "100%" }}>

        {/* Step 1 */}
        <div className="card-dark" style={{ padding: "20px 24px", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, flexShrink: 0,
              background: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.85rem", fontWeight: 700, color: "white",
            }}>
              1
            </div>
            <div>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", margin: "0 0 4px" }}>
                API Key instellen
              </h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
                Kopieer <code style={{ background: "var(--bg-hover)", padding: "1px 6px", borderRadius: 4, fontSize: "0.82rem" }}>.env.example</code> naar <code style={{ background: "var(--bg-hover)", padding: "1px 6px", borderRadius: 4, fontSize: "0.82rem" }}>.env.local</code> en vul je Anthropic API key in.
              </p>
            </div>
          </div>
        </div>

        {/* Step 2 — main CTA */}
        <div className="card-glow" style={{ padding: "24px 24px", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, flexShrink: 0,
              background: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.85rem", fontWeight: 700, color: "white",
            }}>
              2
            </div>
            <div>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", margin: "0 0 4px" }}>
                Begin-Prompt uitvoeren
              </h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: "0 0 12px", lineHeight: 1.5 }}>
                Open Claude Code in deze projectmap en plak de inhoud van <strong>BEGIN-PROMPT.md</strong>. Claude helpt je stap voor stap met het invullen van je profiel, tone of voice en beste posts.
              </p>
              <div style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "var(--bg-surface)", border: "1px solid var(--border-c)",
                borderRadius: 8, padding: "10px 14px",
              }}>
                <Terminal size={15} color="var(--blue-bright)" />
                <code style={{ fontSize: "0.82rem", color: "var(--blue-bright)" }}>
                  Open Claude Code → plak BEGIN-PROMPT.md
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="card-dark" style={{ padding: "20px 24px", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, flexShrink: 0,
              background: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.85rem", fontWeight: 700, color: "white",
            }}>
              3
            </div>
            <div>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", margin: "0 0 4px" }}>
                Start de app
              </h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
                Na het invullen van de Begin-Prompt draait de app automatisch. Je wordt doorgestuurd naar de AI Chat.
              </p>
            </div>
          </div>
        </div>

        {/* Manual setup fallback */}
        <details style={{ marginTop: 24 }}>
          <summary style={{
            fontSize: "0.85rem", color: "var(--text-muted)", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <FileText size={14} />
            Liever handmatig instellen?
          </summary>
          <div className="card-dark" style={{ padding: "16px 20px", marginTop: 10 }}>
            <ol style={{ margin: 0, paddingLeft: 20, color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.8 }}>
              <li>Vul <code style={{ background: "var(--bg-hover)", padding: "1px 4px", borderRadius: 3 }}>config.json</code> in met je naam, LinkedIn URL en sector</li>
              <li>Schrijf je tone of voice in <code style={{ background: "var(--bg-hover)", padding: "1px 4px", borderRadius: 3 }}>data/mijn-profiel/tone-of-voice.md</code></li>
              <li>Plak je beste posts in <code style={{ background: "var(--bg-hover)", padding: "1px 4px", borderRadius: 3 }}>data/mijn-profiel/beste-posts.md</code></li>
              <li>Zet <code style={{ background: "var(--bg-hover)", padding: "1px 4px", borderRadius: 3 }}>&quot;isConfigured&quot;: true</code> in config.json</li>
              <li>Herstart de app met <code style={{ background: "var(--bg-hover)", padding: "1px 4px", borderRadius: 3 }}>npm run dev</code></li>
            </ol>
          </div>
        </details>
      </div>
    </div>
  );
}
