# FirstCommit

**From zero to merged.** FirstCommit helps 1st and 2nd year college students make their **first open-source contribution**.

![FirstCommit landing page](docs/screenshots/landing.png)

GitHub has thousands of open issues, but beginners can't tell which ones fit them. Many "good first issues" are already taken, already have a pull request, or sit in dead repos. And even with a good issue, the codebase, the setup and the PR rules make people give up.

FirstCommit learns what you know, shows only issues that are **free to take and fit your level**, explains each one in simple words, and guides you step by step until your pull request is merged.

> **The AI explains and guides. You write the code.** FirstCommit never writes the fix for you. You do the real work, and real maintainers review it.

Built by **Fivestack** for **CoNSTruct 2.0** (a Product x AI hackathon by Replit and Newton School of Technology).

---

## What it does

| | |
|---|---|
| ![Issue feed](docs/screenshots/issues.png) | **Smart issue feed.** Only open, unassigned beginner issues with no linked pull request, in projects active in the last 90 days, filtered by your language, domain and level. Each issue gets an **AI difficulty badge** (Easy / Medium / Hard) and a "Fits your level" tag. |
| ![AI explainer](docs/screenshots/issue-checklist.png) | **AI issue explainer + first PR checklist.** What the issue means in simple words, what to do, which files to look at, concepts to learn, setup steps from the README, and questions to ask the maintainer. Next to it, a 9-step checklist with real commands, from "ask to work on it" to "open a pull request". |
| ![My Journey](docs/screenshots/journey-levelup.png) | **My Journey.** Track every saved issue from Interested → Working → PR opened → Merged. Each merge gives you **+1 level** in that language, with confetti. |
| ![Projects](docs/screenshots/projects.png) | **Recommended projects.** Active projects with open beginner issues, by domain (Web, AI/ML, Dev tools, Mobile, Data). Ranked only by fit and activity, never by brand. |
| ![Skill Profile](docs/screenshots/profile.png) | **Skill Profile.** We read your public GitHub repos and give you a 5-question code-reading quiz. Your level (1-5) per language is simple and explained, e.g. "Level 3: 5 repos in Python, 4/5 on skill check". |
| ![Glossary](docs/screenshots/glossary.png) | **Open-source glossary.** Words like *fork*, *branch*, *PR* and *merge* in one line each, with a tiny example. These words have a dotted underline across the app; hover or tap them to see the meaning. |

Also: an **Ask AI** mentor chat on every issue (it gives hints, not the full fix), light and dark mode, and a layout that works on phones.

<p align="center">
  <img src="docs/screenshots/mobile-issues.png" alt="Issue feed on a phone" width="260">
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-issue.png" alt="Issue page on a phone" width="260">
</p>

### Built to never break during a demo

- **Demo mode:** "Try the demo" on the landing page loads a ready profile and two example saved issues.
- **Saved examples:** if GitHub can't be reached (rate limit, no internet), the app shows saved real issues and projects with a small "Showing saved examples" note.
- **AI fallbacks:** if Gemini is busy, the app tries several backup models. If all fail, it shows a saved explanation or a simple guide made without AI. Difficulty badges fall back to a simple rule-based estimate.
- **No accounts, no database.** Your profile and journey live in your browser (localStorage).

---

## Run it on your laptop

You need **Node.js 20.9 or newer**.

```bash
git clone https://github.com/kga0209/firstcommit.git
cd firstcommit
npm install
cp .env.example .env.local
```

Open `.env.local` and fill in your keys (see below), then:

```bash
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Key | Needed? | What it does | Where to get it |
|---|---|---|---|
| `GEMINI_API_KEY` | For AI features | Explanations, difficulty badges, Ask AI | [Google AI Studio](https://aistudio.google.com/apikey) → Create API key |
| `GITHUB_TOKEN` | Strongly recommended | Raises GitHub's limit from 60 to 5,000 requests/hour, and lets the Projects page count beginner issues | GitHub → Settings → Developer settings → Personal access tokens → Fine-grained token. Public repositories, read-only. No extra permissions needed. |
| `GEMINI_MODEL` | Optional | Main Gemini model. Default `gemini-3.8-flash`, with backups if it's busy | Leave empty |

`.env.local` is never committed. The app also runs with no keys at all: it then uses saved examples and non-AI guides.

> **AI quota:** the free Gemini tier allows only about **20 requests per day per model**. The app spreads requests over several models and remembers answers for 24 hours, but on a busy day the free quota can run out. For a live demo, turn on billing for your key in Google AI Studio (Flash calls cost very little).

---

## Deploy on Replit

Everything Replit needs is already in the repo (`.replit` and the `start` script).

1. Go to [replit.com](https://replit.com) → **Create App** → **Import from GitHub** → pick `kga0209/firstcommit`.
2. Open the **Secrets** tool (padlock icon) and add:
   - `GEMINI_API_KEY`
   - `GITHUB_TOKEN`
   - `GEMINI_MODEL` (optional, you can skip it)
3. Press **Run**. Replit runs `npm run dev` and opens a preview.
4. Press **Publish** (Deploy) → choose **Autoscale** → keep the default settings. Replit will run:
   - build: `npm install && npm run build`
   - run: `PORT=3000 npm run start` (Next.js on `0.0.0.0:3000`, served on port 80)
5. Copy your `.replit.app` link and open it to check.

Secrets are read as environment variables. You don't need a `.env.local` on Replit.

### Before the live demo

- [ ] Gemini key has **billing turned on** (or at least was not used much that day).
- [ ] `GITHUB_TOKEN` is set in Replit Secrets.
- [ ] Open the published app once, 10 minutes before. Press **Try the demo** and open the issue *"Fix the broken Solo guide links…"* so its explanation is ready.
- [ ] Demo path: Landing → **Try the demo** → Issues (badges) → open an issue → explainer + checklist → **Ask AI** "Can you write the fix for me?" (it says no and gives a hint) → **Journey** → set the "PR opened" issue to **Merged** → confetti and level-up.

---

## How it works

| Part | Choice |
|---|---|
| App | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS, lucide-react icons, framer-motion (light) |
| AI | Google Gemini via `@google/genai`, structured JSON output |
| GitHub data | GitHub REST API (search, repos, issues) + one GraphQL call for issue counts |
| Storage | Browser localStorage (`fc_profile`, `fc_saved_issues`, `fc_ai_cache`) |
| Hosting | Replit |

All GitHub and Gemini calls happen in **server routes** (`src/app/api/*`), so keys never reach the browser. The server keeps a small in-memory cache: GitHub searches 10 min, repo and issue data 30 min, AI results 24 h.

```
src/
  app/                 pages (/, /onboarding, /profile, /issues, /projects, /journey, /glossary)
    api/               server routes: issues, issue, projects, github/user, stats, ai/{difficulty,explain,chat}
  components/          UI, grouped by page (issues/, issue/, journey/, projects/, ...)
  lib/                 types, levels, quiz bank, glossary, localStorage helpers
    server/            GitHub + Gemini helpers, prompts, cache (server only)
  data/                saved example issues, projects and explanations (demo fallback)
```

See [CLAUDE.md](CLAUDE.md) for the full spec, the build phases and every design decision.

---

Built by **Fivestack** for CoNSTruct 2.0.
