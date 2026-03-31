# Begin-Prompt — LinkedIn Buddy Setup

Kopieer alles hieronder en plak het in Claude Code terwijl je in de linkedin-buddy projectmap staat.

---

Ik wil mijn LinkedIn Buddy app instellen. Help me stap voor stap met het invullen van mijn profiel. Doe dit als een interview — stel me de vragen een voor een en wacht op mijn antwoord.

## Wat je moet doen:

### Stap 1: Basisprofiel
Vraag me het volgende:
- Mijn volledige naam
- Mijn LinkedIn profiel URL
- Mijn sector/niche (bijv. marketing, recruitment, tech, vastgoed, etc.)

Vul daarna `config.json` in met mijn antwoorden. Genereer ook 3-5 Google News RSS feeds die passen bij mijn sector. Gebruik dit format:
`https://news.google.com/rss/search?q=ZOEKTERM&hl=nl&gl=NL&ceid=NL:nl`

### Stap 2: Tone of Voice
Interview me over mijn schrijfstijl door deze vragen te stellen (een voor een):
1. "Hoe zou je je schrijfstijl op LinkedIn beschrijven in 3-5 woorden?"
2. "Wat is jouw expertise/superpower? Waar ken je publiek je van?"
3. "Hoe begin je meestal je posts? Heb je een typische hook-stijl?"
4. "Welke structuur hebben je beste posts? (bijv. probleem → oplossing → CTA)"
5. "Zijn er woorden, zinnen of patronen die je vaak gebruikt?"
6. "Wat gebruik je NOOIT in je posts? (bijv. emoji's, hashtags, corporate taal)"
7. "In welke taal schrijf je? Formeel of informeel?"

Genereer daarna `data/mijn-profiel/tone-of-voice.md` op basis van mijn antwoorden. Gebruik het format met secties: Over jou, De kern, Toon, Poststructuur, Content-pijlers, Opmaat-formaat, Verboden elementen, Signature-elementen, Taal.

### Stap 3: Beste Posts
Vraag me: "Plak hieronder je 3-5 best presterende LinkedIn posts (de posts met de meeste likes en reacties). Plak ze een voor een."

Sla ze op in `data/mijn-profiel/beste-posts.md` met het format:
```
## Post 1 — [onderwerp]
[post tekst]
Likes: XX | Comments: XX
```

### Stap 4: Afronden
- Zet `"isConfigured": true` in `config.json`
- Geef een samenvatting van wat er is ingesteld
- Vertel me dat ik `npm run dev` kan runnen om de app te starten
