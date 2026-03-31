# LinkedIn Buddy — Jouw AI Content Partner

Een AI-aangedreven LinkedIn content tool die leert schrijven in jouw stem. Genereer posts, verbeter drafts, analyseer je performance en vind inspiratie — alles in jouw eigen stijl.

## Quick Start

### 1. Installeer dependencies
```bash
cd linkedin-buddy
npm install
```

### 2. API Key instellen
```bash
cp .env.example .env.local
```
Open `.env.local` en vul je API keys in:
- **ANTHROPIC_API_KEY** (verplicht) — Haal je key op via [console.anthropic.com](https://console.anthropic.com/)
- **APIFY_API_TOKEN** (optioneel) — Nodig voor Inspiratie en Analytics updaten. Haal op via [apify.com](https://apify.com/)

### 3. Personaliseer met de Begin-Prompt
Open Claude Code in deze map en plak de inhoud van `BEGIN-PROMPT.md`. Claude helpt je stap voor stap met:
- Je naam, LinkedIn URL en sector invullen
- Je tone of voice genereren
- Je beste posts opslaan

### 4. Start de app
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) en je bent klaar!

## Handmatige Setup (zonder Claude Code)

1. Vul `config.json` in met je gegevens
2. Schrijf je tone of voice in `data/mijn-profiel/tone-of-voice.md`
3. Plak je beste posts in `data/mijn-profiel/beste-posts.md`
4. Zet `"isConfigured": true` in `config.json`
5. Run `npm run dev`

## Features

- **AI Chat** — Praat met je persoonlijke LinkedIn content partner
- **Post Genereren** — Geef een onderwerp, krijg posts in jouw stijl
- **Post Verbeteren** — Plak een draft, krijg een verbeterde versie
- **Analytics** — Bekijk je post-performance en engagement heatmap
- **Nieuws** — Actueel branchenieuws met AI-gegenereerde post-ideeën
- **Inspiratie** — Bekijk posts van anderen en schrijf ze om in jouw stijl
- **Drafts** — Bewaar gegenereerde posts voor later

## Tech Stack

- Next.js 14 + React 18 + TypeScript
- Claude AI (Anthropic SDK)
- Tailwind CSS + shadcn/ui
- Apify (optioneel, voor LinkedIn data)
