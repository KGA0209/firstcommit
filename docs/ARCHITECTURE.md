# FirstCommit: architecture

A short tour of how FirstCommit is built. For what the app does, see the [README](../README.md).

## Stack

| Part | Choice |
|---|---|
| Framework | Next.js (App Router, Cache Components) + TypeScript |
| Styling | Tailwind CSS v4 with theme variables in `src/app/globals.css` ("Oat" light / "Roast" dark, see `brand/BRAND-THEME.md`) |
| Icons, motion | lucide-react, framer-motion (light, off for reduced motion) |
| Popovers | `@floating-ui/react` (`src/components/Popover.tsx`) |
| AI | Google Gemini through `@google/genai`, structured JSON output |
| GitHub data | GitHub REST API + one GraphQL call (issue counts, newcomer merges) |
| Language detection | `eld` (offline, server only) |
| Storage | Browser localStorage. No accounts, no database |
| Hosting | Replit (`.replit`, `npm run build`, `npm run start`) |

## Folders

```
src/
  app/
    page.tsx, onboarding/     landing page and the Skill Profile form
    (app)/                    pages inside the app shell: home, issues, projects, journey, learn, profile
    api/                      server routes (all GitHub and Gemini calls happen here)
  components/                 UI, grouped by page (shell/, home/, issues/, issue/, onboarding/, ...)
  lib/                        shared logic: types, levels, skill check engine, glossary, storage helpers
    quizBank/                 skill check questions per language + open-source readiness
    server/                   server-only helpers: GitHub, Gemini, prompts, cache, repo health, issue language
  data/                       saved example data used when GitHub or Gemini can't be reached
```

## Pages

| Route | Page |
|---|---|
| `/` | Landing page, "Try the demo" |
| `/onboarding` | Skill Profile: about you, studies, languages and domains, adaptive skill check (`?retake=1` jumps to the check) |
| `/home` | Dashboard: continue, issue of the day, journey, recommendations |
| `/issues` | Smart issue feed with filters in the URL |
| `/issues/[owner]/[repo]/[number]` | Issue page: AI explainer, first PR checklist, Ask AI, translate |
| `/projects` | Recommended beginner-friendly repos by domain |
| `/journey` | Saved issues from Interested to Merged, level-ups |
| `/learn` | Open-source glossary (55 words, 5 categories) |
| `/profile` | Skill Profile card, skill check results, export/import |

## Server routes

| Route | Purpose |
|---|---|
| `GET /api/github/user` | Public profile + top languages from public repos |
| `GET /api/issues` | Beginner issue search: open, unassigned, no linked PR, active in the last 90 days, filtered by language, domain and spoken language |
| `GET /api/issue` | One issue + repo info + trimmed README and CONTRIBUTING |
| `GET /api/projects` | Recommended repos with open beginner issues |
| `GET /api/repo-health` | Real numbers for the Repo Friendliness Score |
| `GET /api/stats` | Live count for the landing page |
| `POST /api/ai/difficulty` | Batch difficulty rating (up to 10 issues) |
| `POST /api/ai/explain` | Structured explanation of one issue |
| `POST /api/ai/chat` | Mentor chat about one issue (hints, never the full fix) |
| `POST /api/ai/translate` | Translate an issue's title and body to English |

## Data in the browser

All reads and writes go through `src/lib/storage.ts` (wrapped in try/catch, so blocked storage never crashes the app).

| Key | What |
|---|---|
| `fc_profile` | Skill Profile: name, year, subjects, domains, languages with level and skill check result, issue language, readiness |
| `fc_saved_issues` | Journey: saved issues, status, checklist progress |
| `fc_ai_cache` | AI answers for 24 hours (saves quota on reloads) |
| `fc_theme` | Light / Dark choice |
| `fc_issue_filters` | Last feed filters |

## Levels (1–5 per language)

Start at 1. GitHub repos in the language: +1 for 1+, +1 more for 4+. Skill check: solved a level-3 question with 75%+ right → +3, solved level 2 with 50%+ right → +2, at least 2 right → +1. 2nd year or above: +0.5, rounded down. Each merged PR in My Journey: +1. Max 5. The profile always explains the level in one line. Code: `src/lib/levels.ts`.

## Skill check

Static question banks (no AI, so it always works): 24 questions per language (Python, JavaScript, TypeScript, Java, C++, Go) tagged by level, topic and type, plus 14 open-source readiness questions. 8 adaptive questions (2 right in a row → harder, 2 wrong in a row → easier, never repeated), then 3 readiness questions. The result has a topic breakdown; "needs practice" topics are passed to the AI prompts. Code: `src/lib/quiz.ts`, `src/components/onboarding/SkillCheck.tsx`.

## Reliability

- **Caching (server, in memory):** GitHub searches 10 min, repo and issue data 30 min, repo health 6 h, AI results 24 h.
- **GitHub limits:** `GITHUB_TOKEN` is optional but raises the limit from 60 to 5000 requests an hour. On a 403/429 the server returns cached data, then saved example data.
- **AI fallbacks:** several Gemini models are tried in order with a time budget. If all fail: a saved explanation, then a simple guide built without AI. Difficulty badges fall back to a rule-based estimate marked "est.".
- **Demo mode:** a ready profile, two saved Journey issues, and saved issues, projects, explanations and friendliness data in `src/data/`.

## Environment variables

```
GEMINI_API_KEY=   # required for AI features
GEMINI_MODEL=     # optional, defaults to the current Flash model
GITHUB_TOKEN=     # optional, raises GitHub rate limits
```
