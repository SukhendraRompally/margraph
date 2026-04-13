# MARGRAPH — Company & Product Documentation

> **Margraph is an autonomous marketing agency.**
> It discovers what to say, creates content across every format and platform, publishes in the right voice for the right region and persona, and gets measurably better every week — without human involvement.

---

## 1. The Problem

Marketing is broken in two different ways depending on who you are.

**For enterprises and growth-stage companies**, the problem is fragmentation and decay. They have agencies, in-house teams, freelancers, and a stack of point tools — each producing content in isolation. There is no institutional memory. When an agency rotates account managers, the brand nuance walks out the door. When a campaign underperforms, no one systematically changes what gets created next. The feedback loop is a Monday morning meeting, not a machine.

**For smaller companies and lean teams**, the problem is capacity. They know they should be producing content consistently across LinkedIn, Instagram, Twitter, and TikTok — tailored to different regions, different audiences, different personas within the company. They cannot. They pick one platform and post sporadically, or they pay an agency they can't really afford.

Both problems share a root cause: **marketing today is an open loop**. Content gets created, published, and then the insights from what worked die in a dashboard nobody checks. The next piece of content is created from scratch, with no memory of what came before.

---

## 2. The Solution

Margraph closes the loop.

It is a system that:
1. **Discovers** what to create — by scanning industry trends, regional signals, and competitive pulses to surface content opportunities that are both timely and on-brand
2. **Creates** content across every format — text, image, carousel, video — tailored to the platform, the region, and the specific voice publishing it
3. **Publishes** autonomously — executing across platforms on an intelligent schedule
4. **Learns** from results — ingesting performance data and using it to improve both what it chooses to create and how it creates it

The system does not just help marketers do their jobs faster. It replaces the end-to-end workflow of a marketing agency — strategy, creative, execution, and optimization — running continuously and getting better every week.

---

## 3. Core Concepts

### 3.1 Voices

The fundamental unit of Margraph is a **Voice** — a managed content identity with its own persona, platform presence, regional targeting, and performance history.

A company doesn't have one marketing presence. It has many:
- The **Company Page** — polished, product-focused, institutional
- The **CEO** — visionary, industry narrative, personal brand
- The **Employee Advocate** — an individual (developer, engineer, manager) posting on their personal LinkedIn about what they work on, organically reflecting well on the brand
- The **Regional Account** — culturally tuned for a specific market

Each of these is a Voice in Margraph. Every Voice is configured independently, learns independently, and publishes independently — but all Voices share the company's core brand constraints, ensuring consistency at the identity level while allowing expression to vary.

**Employee advocacy is a first-class Voice type.** A developer posting authentically about a problem they solved, a tool they built, or a conference talk they attended generates more trust and reach than any branded content. Margraph manages employee advocate Voices the same way it manages corporate Voices — with learned style models, persona-appropriate signal discovery, and brand guardrails that prevent anything problematic without stifling authenticity. The developer sounds like a developer. The brand benefit is incidental, not forced.

A company can have as many Voices as it needs. Adding a new market, launching a new executive's personal brand, or spinning up a product line's dedicated presence is as simple as creating a new Voice.

### 3.2 The Three Axes

Every piece of content Margraph produces is defined by three axes:

**Platform** — the distribution channel and its native content physics
Each platform has its own game. What drives engagement on TikTok (authenticity, raw takes, storytelling hooks) actively undermines credibility on LinkedIn (authority, data, structured insight). Margraph understands the mechanics of each platform — not just format constraints, but what kinds of ideas spread and why.

| Platform | Content Physics |
|---|---|
| LinkedIn | Authority, data, long-form insight, thought leadership |
| Twitter / X | Punchy, contrarian, conversation-starting, reactive |
| Instagram | Visual narrative, aspirational, brand aesthetic |
| TikTok | Authentic, trend-native, storytelling, raw |
| YouTube | Educational, long-form, searchable |

**Region** — the cultural and market context of the audience
The same company targeting India and the UK is talking to fundamentally different audiences, even if the product is identical. Business culture, communication norms, market maturity, and trending topics all differ. A post that resonates with ambition and hustle framing in Mumbai may read as aggressive in London, where understatement and proof carry more weight. Margraph manages regional strategy as a first-class concern, not a translation layer applied at the end.

**Persona** — the identity and role of the Voice publishing the content
A CEO posting about AI and a company's engineering team posting about AI are different conversations with different audiences, different tones, and different purposes. The CEO is building industry authority. The engineering team is building credibility and recruiting signal. Margraph understands the intent behind each persona and generates content that serves that intent.

The intersection of these three axes — Platform × Region × Persona — defines the full context of every piece of content. A CEO's LinkedIn post for the Indian market is a distinct content context from the same CEO's Twitter presence for a US audience. Margraph manages all of these simultaneously.

### 3.3 The Learning Loop

The defining characteristic of Margraph — what separates it from every existing tool — is that it learns.

Most AI content tools are stateless. They generate a post and stop. Each generation starts from zero, with no memory of what worked before.

Margraph is stateful. After every piece of content is published, the system watches what happens: engagement, reach, click-through, conversion. It then performs a structured retrospective:

- Did this topic resonate with this audience in this region?
- Did this tone land better than previous posts on this platform?
- Did a specific hook style outperform others for this persona?
- What was different about the posts that overperformed?

These insights update the system's understanding of what works — not as raw data in a dashboard, but as active knowledge that shapes the next generation of content. Over time, Margraph develops a precise, evidence-based model of what drives results for each Voice, on each platform, in each region.

The learning improves two things in parallel:

**Ideation quality** — the system gets better at knowing what to write about. It learns which topics, angles, and trend signals actually convert for this brand, rather than just what appears popular.

**Execution quality** — the system gets better at how to write it. It learns which tone, structure, hook style, and call-to-action approach lands with this specific audience.

Both loops compound. Six months of learned brand-specific signal is a moat that cannot be replicated by a competitor who builds the same system from scratch.

---

## 4. System Architecture

Margraph operates through four specialized agents, each with a distinct role in the content lifecycle.

### 4.1 The Scout — Discovery Agent

The Scout is responsible for finding what to create. It runs continuously, scanning multiple signal sources to surface content opportunities that sit at the intersection of cultural relevance and brand fit.

**Signal sources:**
- Industry trend data (Google Trends, search velocity)
- Regional conversation signals (Reddit, public forums, community platforms)
- News and publication pulse (industry RSS, NewsAPI)
- Platform-native trending signals (where API access allows)
- Internal brand signals (recent product updates, company news, announcements)

The Scout is **Voice-specific**. Every Voice gets its own tailored opportunity — not a single brand topic distributed to all. A corporate Voice scans enterprise IT and business operations communities. The CEO Voice scans competitor moves, executive narratives, and industry inflection points. A developer advocate Voice scans engineering communities, open-source trends, and platform-specific technical discussions. The output is one signal-backed opportunity per Voice, each chosen because it genuinely fits that persona's audience and area of authority.

For each Voice, the Scout performs **Regional Triangulation** — cross-referencing what is trending in the target market against the brand's value propositions and the persona's areas of authority. The output is a ranked set of content opportunities: topics that are timely, regionally relevant, and meaningfully connected to what the brand stands for.

The Scout does not surface noise. A trend in Mumbai may be a content opportunity for a B2B SaaS company targeting Indian SMBs. The same trend may be irrelevant to their UK presence. The Scout understands the difference.

### 4.2 The Bridge — Creative Agent

The Bridge takes a content opportunity from the Scout and creates the content itself. Its core function is the **Semantic Bridge** — connecting a culturally relevant, timely hook to a specific brand message in a way that feels natural rather than forced.

The Bridge is aware of:
- The Voice's persona and its audience
- The platform's content physics and format requirements
- The regional cultural context
- The brand's hard constraints (tone, language, prohibited topics)
- The historical performance data for this Voice — what has worked and what hasn't

The output is platform-ready content: a LinkedIn post, a tweet thread, an Instagram caption, a video script, a carousel structure. The format is determined by the platform. The voice is determined by the persona. The angle is determined by the Scout's opportunity and the Bridge's understanding of how to make it land.

As multimedia capabilities expand, the Bridge also coordinates the generation of visual assets — images, branded graphics, video — ensuring that creative output is consistent with the brand's visual identity, not just its verbal identity.

### 4.3 The Guardian — Compliance Agent

The Guardian reviews every piece of content before it is published. It operates on a **Rules-first, LLM-second** principle: deterministic checks run first, catching hard violations instantly and cheaply. AI judgment is only invoked for nuanced cases.

**What the Guardian checks:**
- Brand hard constraints (prohibited language, required disclaimers, logo and trademark usage)
- Legal and regulatory requirements (varies by region and industry)
- Platform community guidelines
- Regional sensitivity — content that is acceptable in one market may be inappropriate in another
- Factual claims that require substantiation

The Guardian is not a soft filter. It is a gatekeeper. Content that fails a hard constraint is blocked, not softened. Content that passes all checks proceeds to publish.

For enterprises with compliance requirements, the Guardian's rule set is fully auditable — every decision is logged with the specific rule that triggered it.

### 4.4 The Reflection Agent — Learning Agent

The Reflection Agent closes the loop. After a piece of content has been live long enough to accumulate meaningful performance data, the Reflection Agent ingests that data and performs a structured analysis.

It does not just record that a post performed well. It attempts to understand **why** — isolating variables to attribute performance to specific choices: the topic, the tone, the hook style, the timing, the format. Over time, as the system accumulates more data points for a given Voice, these attributions become more reliable and the learning more precise.

The Reflection Agent updates the system's working model of what works for each Voice. This model is the active ingredient in every future generation — the Scout uses it to prioritize opportunities, the Bridge uses it to shape execution.

---

## 5. Content Evolution

Margraph is built as a text-first system, with a clear and deliberate expansion path into every content format that matters for modern marketing.

**Phase 1 — Text**
The foundation. Posts, threads, articles, captions. Every platform, every persona, every region. This is where the core loop — discover, create, publish, learn — is established and proven.

**Phase 2 — Images & Graphics**
Brand-consistent visual content. Product graphics, quote cards, branded data visualizations. The brand's visual identity (colors, fonts, style) is encoded alongside its verbal identity. Images are generated to be native to the platform they're published on.

**Phase 3 — Carousels & Structured Visual Content**
LinkedIn carousels, Instagram slideshows. High-engagement formats that combine structured thinking with visual design. The Bridge generates both the content architecture and the visual layout.

**Phase 4 — Video**
Short-form video for TikTok, Instagram Reels, YouTube Shorts. Long-form for YouTube. Talking-head scripts for executive Voices. Product demos. Video is where a human marketing agency's cost structure breaks down — and where Margraph's advantage becomes most significant.

**Phase 5 — Paid & Distribution**
The same creative engine that generates organic content generates paid ad creative — copy, visuals, targeting rationale. Margraph begins managing not just what gets created, but what gets amplified and at what cost.

Throughout all phases, the underlying intelligence is the same. The Brain — the accumulated knowledge of what works for each Voice, on each platform, in each region — applies equally to every content format. A video script for the CEO's LinkedIn presence in India draws on the same learned model as a text post from the same Voice.

---

## 6. Target Market

### Primary: Mid-Market and Enterprise Companies with Multi-Regional Presence

Companies operating across multiple markets with multiple internal brands (corporate, executive, functional teams) are the highest-value customers. They have the most to gain from systematic consistency and the most pain from the current fragmented approach. They are currently spending $10k–$100k/month on agencies and in-house teams to do what Margraph does autonomously.

**Profile:** 200–5,000 employees, operating in 3+ markets, with a marketing team that is perpetually under-resourced relative to the channels they need to manage.

### Secondary: Agencies Managing Multiple Client Brands

Marketing and PR agencies can use Margraph as the intelligence layer underneath their client work — automating execution while their team focuses on strategy and client relationships. For agencies, Margraph is a margin expansion tool: the same team can manage more clients, at higher quality, with more consistent results.

### Tertiary: High-Profile Executives and Founders

Executives who need a managed personal brand presence on LinkedIn, Twitter, and other platforms. This is a high-willingness-to-pay segment with relatively simple requirements — typically one persona, one or two platforms, one region. It is also a strong wedge into enterprise accounts: start with the CEO's personal brand, expand to the company.

---

## 7. Business Model

**Primary: Subscription by Voice**
Pricing is based on the number of Voices under management, the platforms each Voice is active on, and the content volume. This aligns Margraph's revenue with the customer's actual usage and scales naturally as customers expand into new markets or add new personas.

**Enterprise: Outcome-Based Tiers**
Larger customers are offered tiers tied to performance guarantees — content volume, engagement benchmarks, publishing reliability. This positions Margraph as an agency replacement with accountable deliverables, not a software tool with a seat license.

**Agency: White-Label Licensing**
Agencies can operate Margraph under their own brand, managing their client roster through a single interface. Revenue is per-client-brand under management.

---

## 8. Competitive Positioning

| | Margraph | Traditional Agency | Content Tools (Jasper, Copy.ai) | Social Schedulers (Buffer, Hootsuite) |
|---|---|---|---|---|
| Autonomous ideation | Yes | Human | No | No |
| Multi-persona management | Yes | Human | No | Limited |
| Regional intelligence | Yes | Human (often inconsistent) | No | No |
| Learns from performance | Yes | Ad hoc | No | No |
| Full content formats | Yes (roadmap) | Yes | Text only | No |
| Autonomous publishing | Yes | Human | No | Yes |
| Cost at scale | Flat | Linear | Low but manual | Low but manual |

The closest competitive threat is not another AI tool — it is the in-house marketing team or agency that gets replaced. The objection is not "there's a better tool" but "we already have people doing this." The answer is that those people will still exist, redirected to strategy and relationships, with Margraph handling execution.

---

## 9. Product Principles

**Closed loop over open loop.** Every action the system takes should feed back into its next action. There is no one-shot generation. There is only continuous improvement.

**Voices, not accounts.** The system manages identities, not platforms. A Voice exists independently of any single platform. Adding a new platform to a Voice is configuration, not reconstruction.

**Brand constraints are hard, style is soft.** What a brand will never do is a hard rule, enforced deterministically. How a brand expresses itself is a soft model, informed by evidence and updated by results.

**Platform-native always.** Content is never resized or reformatted from one platform to another. It is regenerated for each platform from the same brief, respecting the native content physics of each.

**Learning is the product.** The content produced on day one is not the product. The content produced after six months of learning — and the competitive moat that creates — is the product.

---

## 10. Vision

The marketing agency as a business model has existed for a century because the skills required to do it well — knowing what audiences want to hear, knowing how to say it, knowing where to say it, and knowing what worked — were human skills that required human judgment.

Margraph is built on the thesis that these skills can be systematized, automated, and continuously improved at a scale and cost structure that no human organization can match.

The long-term vision is not a better content tool. It is an autonomous marketing function — a system that any company in the world, regardless of size or resources, can deploy to compete with the marketing sophistication of the largest enterprises. A lean startup in Bangalore and a Fortune 500 company in London running the same underlying intelligence, both with a marketing operation that learns and improves every week without additional headcount.

That is the company Margraph is building.

---

*Document version: 0.1 — Internal working draft*
*Last updated: April 2026*
