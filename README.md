# Margraph

**Margraph is an autonomous AI marketing agency.**

It maps the marketing graph of a brand — the signals worth acting on, the voices that carry them, and the performance data that sharpens both over time. Give it a brand. It figures out what to post, who should post it, writes it for every region and platform, and gets measurably better every week without human involvement.

---

## The Demo Scenario

This prototype is built around **ServiceNow** — a real enterprise SaaS brand. It demonstrates the full Margraph loop end-to-end across four distinct Voices.

**Four Voices:**
- `ServiceNow US` — corporate brand voice, product and enterprise audience, LinkedIn company page
- `ServiceNow India` — corporate brand voice, tuned for the Indian IT market
- `Alex Chen (CEO)` — thought leadership, transformation narrative, executive personal brand
- `Priya Nair (ServiceNow Developer)` — employee advocacy on personal LinkedIn; authentic developer posts that incidentally reflect well on the brand

**Two Regions:**
- `United States` — direct, ROI-focused, enterprise buyer
- `India` — massive IT services market, growth story, aspiration framing

**One Platform (v0):** LinkedIn

---

## What Margraph Does

### The Loop

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│   SCOUT          BRIDGE         GUARDIAN      PUBLISH   │
│   ──────         ──────         ────────      ───────   │
│   Scans          Writes         Checks        Posts     │
│   signals   →    content   →    compliance →  content   │
│   per Voice      per Voice      before live             │
│                                                         │
│                       ↑                                 │
│                  REFLECTION                             │
│                  ──────────                             │
│                  Ingests results                        │
│                  Updates style model                    │
│                  Improves next cycle                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### The Four Agents

**Scout** — discovers what to post about, tailored to each Voice
Scans Reddit and news sources for signals relevant to the brand's industry. Crucially, each Voice gets its own opportunity — a corporate Voice gets IT/enterprise signals, the CEO gets executive/competitor signals, and the developer Voice gets community and engineering signals. Returns one tailored opportunity per Voice.

**Bridge** — writes the content
Takes each Voice's opportunity and generates a platform-ready LinkedIn post. Applies the Voice's current learned style model. The developer Voice writes in first person as Priya Nair — authentic, from the trenches, incidentally brand-positive. The CEO writes as a thought leader. The brand accounts write as the company.

**Guardian** — checks before publishing
Rules-first compliance check. Hard brand constraints (competitor mentions, prohibited phrases, financial language) run deterministically before any LLM judgment. Blocks non-compliant content; passes everything else.

**Reflection** — closes the loop
After posts accumulate performance data, the Reflection Agent runs a structured retrospective. It updates each Voice's style model independently — adjusting tone, brevity, hook intensity, and more — so the next cycle is better than the last.

---

## The Demo Flow

```
1. Dashboard loads with ServiceNow brand profile pre-configured
   Four Voices are shown in the sidebar with their current style models

2. Click "Scan for Opportunities"
   → Scout queries live signals (Reddit + NewsAPI) with per-Voice context
   → Corporate voices scan r/sysadmin, r/ITManagers, enterprise news
   → CEO voice scans r/technology, r/business, competitor signals
   → Developer voice scans r/devops, r/programming, engineering community
   → Returns 4 opportunity cards — one per Voice, each tailored to its persona

3. Click "Generate All Posts"
   → Bridge generates 4 posts in parallel, each from its Voice's opportunity

   ┌─────────────────────────┬─────────────────────────┐
   │  ServiceNow US          │  ServiceNow India        │
   ├─────────────────────────┼─────────────────────────┤
   │  Alex Chen (CEO)        │  Priya Nair (Developer)  │
   └─────────────────────────┴─────────────────────────┘

   Each post is visibly different — different opportunity, different voice,
   different tone, and different cultural framing

4. Guardian runs automatically on each post
   → Compliance badge shown: Pass / Review / Block

5. Input performance data (Learn tab)
   → Engagement numbers per post

6. Click "Reflect & Learn"
   → Reflection Agent analyses what worked per Voice
   → Each Voice's style model updates independently
   → Before/after radar chart shows the shifts

7. Click "Start New Cycle"
   → Next scan uses updated style models
   → Each Voice gets better at what works for it
```

---

## Technical Architecture

### Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) — deployed on Vercel |
| Backend | Express (Node.js) — deployed on Render |
| Styling | Tailwind CSS |
| LLM | Azure OpenAI (`gpt-4.1`) |
| Scout — Community | Reddit public JSON API |
| Scout — News | NewsAPI REST |
| Data persistence | JSON files (v0) — no database required |

### Project Structure

```
margraph/
│
├── app/                            # Next.js frontend (Vercel)
│   ├── layout.tsx
│   ├── page.tsx                    # Main dashboard (Discover / Create / Learn tabs)
│   ├── globals.css
│   └── fonts/
│
├── components/
│   ├── OpportunityCard.tsx         # Voice-specific opportunity (signal bars, hook, why)
│   ├── PostCard.tsx                # Generated post with Guardian badge + opportunity context
│   ├── VoiceCard.tsx               # Sidebar voice entry with style model summary
│   ├── PerformanceInput.tsx        # Engagement number inputs per post
│   ├── ReflectionPanel.tsx         # Before/after style model diff
│   └── StyleRadar.tsx              # SVG radar chart of 8 style dimensions
│
├── data/
│   └── servicenow/
│       ├── brand.json              # Brand identity, hard constraints, value props
│       ├── voices.json             # 4 Voice definitions with scoutContext per Voice
│       └── styles.json             # Default style models (read by frontend for initial state)
│
├── types/
│   └── index.ts                    # Shared TypeScript types (frontend)
│
├── backend/                        # Express API server (Render)
│   ├── package.json
│   ├── tsconfig.json
│   ├── data/                       # Copy of data/ — authoritative copy (styles.json is mutated here)
│   │   └── servicenow/
│   └── src/
│       ├── server.ts               # Express app with CORS
│       ├── routes/
│       │   ├── generate.ts         # POST /api/generate → GeneratedPost
│       │   ├── scout.ts            # POST /api/scout → ContentOpportunity[]
│       │   ├── reflect.ts          # POST /api/reflect → ReflectionResult[]
│       │   └── styles.ts           # GET /api/styles → current style models
│       ├── lib/
│       │   ├── agents/             # Scout, Bridge, Guardian, Reflection
│       │   ├── sources/            # Reddit + NewsAPI fetchers
│       │   ├── azureClient.ts      # Azure OpenAI client
│       │   └── styleModel.ts       # Style model load/save + prompt translation
│       └── types/
│           └── index.ts            # Shared TypeScript types (backend)
│
├── render.yaml                     # Render deployment config
├── .env.local.example              # Frontend env var template
└── PRODUCT.md                      # Full product vision document
```

### The Brand Data Model

```typescript
// A Voice — a managed content identity
type Voice = {
  id: string
  name: string                  // "ServiceNow US" | "Alex Chen (CEO)" | "Priya Nair (Developer)"
  persona: string               // Who this voice is and what they care about
  audienceDescription: string   // Who reads this
  region: 'US' | 'India'
  platform: 'linkedin'
  scoutContext: string          // What signals the Scout should prioritise for this Voice
  styleModel: StyleModel        // Current learned style (updated by Reflection)
}

// The style model — what gets learned
type StyleModel = {
  tone: number                  // 0 = formal, 1 = conversational
  brevity: number               // 0 = long-form, 1 = punchy
  hookIntensity: number         // 0 = soft open, 1 = strong hook
  expertiseDepth: number        // 0 = accessible, 1 = technical
  evidenceStyle: number         // 0 = anecdotal, 1 = data-driven
  ctaFriction: number           // 0 = soft CTA, 1 = direct ask
  perspective: number           // 0 = brand-out, 1 = audience-in
  vocabularyRigor: number       // 0 = plain language, 1 = industry terms
}
```

### Voice-Specific Scout

The Scout fetches signals from different sources depending on each Voice's persona:

```typescript
// reddit.ts — context-aware subreddit selection
const SUBREDDITS_BY_CONTEXT = {
  corporate:  ['sysadmin', 'ITManagers', 'BusinessIntelligence', 'artificial'],
  executive:  ['technology', 'business', 'artificial', 'MachineLearning'],
  developer:  ['devops', 'programming', 'node', 'softwareengineering'],
}
```

Each Voice in `voices.json` has a `scoutContext` field that tells the Scout what to look for — e.g. the developer Voice asks for "trending GitHub projects, Stack Overflow hot topics, r/devops discussions."

### Style Model → Prompt

Style model weights are translated to natural language before every generation:
- `brevity: 0.8` → *"Be punchy and concise. Under 120 words."*
- `hookIntensity: 0.3` → *"Open with a calm, grounded observation."*
- `expertiseDepth: 0.9` → *"Go deep — assume a technically literate audience."*

This means the learning loop directly influences the generation prompt.

---

## Deployment

### Backend → Render

1. Create a new **Web Service** on [render.com](https://render.com) from this repo
2. Set **Root Directory** to `backend`
3. **Build command:** `npm install && npm run build`
4. **Start command:** `npm start`
5. Add the following environment variables in the Render dashboard:

```
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_ENDPOINT=https://<resource>.cognitiveservices.azure.com/
AZURE_OPENAI_DEPLOYMENT=gpt-4.1
AZURE_OPENAI_API_VERSION=2025-01-01-preview
NEWS_API_KEY=...
ALLOWED_ORIGINS=https://your-app.vercel.app
```

### Frontend → Vercel

1. Import this repo on [vercel.com](https://vercel.com) (root directory — no change needed)
2. Add one environment variable:

```
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
```

3. Deploy. The Next.js frontend calls the Render backend directly from the browser.

---

## Local Development

### Prerequisites

- Node.js 18+
- Azure OpenAI resource (gpt-4.1 deployment)
- NewsAPI key (free tier at newsapi.org)

### Run the backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in credentials in .env
npm run dev        # starts on http://localhost:3001
```

### Run the frontend

```bash
# from repo root
npm install
cp .env.local.example .env.local
# set NEXT_PUBLIC_API_URL=http://localhost:3001
npm run dev        # starts on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000)

---

## What This Proves

By the end of this prototype, a viewer can see:

1. **The system found what to post** — without the user typing a topic, and tailored to each Voice's persona
2. **Four different posts from four different signals** — same brand, but the CEO got competitor news, the developer got engineering community signals, and the brand accounts got enterprise IT trends
3. **Employee advocacy as a Voice** — Priya Nair posts authentically as a developer, generating organic brand-positive content without a corporate account
4. **The loop closed** — performance data came in, each Voice's style model shifted independently, and the next generation reflects what worked

That is the Margraph thesis, demonstrated end-to-end.

---

*Prototype v0.1 — ServiceNow demo*
*margraph.ai*
