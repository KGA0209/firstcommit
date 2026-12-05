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
| ![Home dashboard](docs/screenshots/home.png) | **Home.** Your dashboard: continue where you left off, an issue of the day, your journey progress and level, 3 recommended issues and 2 projects. |
| ![Issue feed](docs/screenshots/issues.png) | **Smart issue feed.** Only open, unassigned beginner issues with no linked pull request, in projects active in the last 90 days, filtered by your language, domain and level. Each issue gets an **AI difficulty badge** (Easy / Medium / Hard) and a "Fits your level" tag. Issues written in other spoken languages are hidden by default (**English only**, detected offline); pick another language or "Any language" in the filter or your profile. |
| ![AI explainer](docs/screenshots/issue-explainer.png) | **AI issue explainer.** What the issue means in simple words, what to do, which files to look at, concepts to learn, setup steps from the README, and questions to ask the maintainer. The issue page has tabs: Overview, ✦ Explain, Checklist and ✦ Ask AI. An issue written in another language gets a **✦ Translate to English** button, and the AI always answers in English. |
| ![First PR checklist](docs/screenshots/issue-checklist.png) | **First PR checklist.** 9 steps with real commands, from "ask to work on it" to "open a pull request". Your progress is saved. |
| ![My Journey](docs/screenshots/journey-levelup.png) | **My Journey.** Track every saved issue from Interested → Working → PR opened → Merged. Each merge gives you **+1 level** in that language, with confetti. |
| ![Projects](docs/screenshots/projects.png) | **Recommended projects.** Active projects with open beginner issues, by domain (Web, AI/ML, Dev tools, Mobile, Data). Ranked only by fit and activity, never by brand. |
| ![Repo Friendliness Score](docs/screenshots/friendliness.png) | **Repo Friendliness Score.** A 0–100 score from real GitHub data: how many first-time contributors got merged in the last 90 days, how fast PRs are merged, how recently the code changed, helpful files (CONTRIBUTING, templates, code of conduct) and open beginner issues, minus PRs left waiting. Hover or tap the badge for a plain-English breakdown. Shown on project cards, the issue page and Home, plus a small dot on every issue. Filter with "Friendly repos only" or sort by "Friendliest". |
| ![Skill Profile](docs/screenshots/profile.png) | **Skill Profile.** We read your public GitHub repos and give you an adaptive skill check: 8 code-reading questions that get harder as you get them right, plus 3 about open source. Every answer is explained right away. You get a level (1-5) per language with a topic breakdown (strong / okay / needs practice), e.g. "Level 3: solved level-2 questions on Functions & scope, 6 of 8 correct, 5 Python repos on GitHub". The AI explains your weak topics more slowly. Retake it any time from your profile. |
| ![Learn](docs/screenshots/learn.png) | **Learn (open-source words).** 55 words like *fork*, *rebase*, *CI* and *squash and merge*, in one line each with a tiny example, grouped in 5 categories (Git basics, Working on GitHub, Code quality, Community, FirstCommit words). Filter by category or search. These words have a dotted underline across the app; hover or tap them to see the meaning. |

Also: an **Ask AI** mentor chat on every issue (it gives hints, not the full fix), a **⌘K command palette** (Ctrl+K on Windows) with keyboard shortcuts (`g i` Issues, `g j` Journey, `/` search, `?` all shortcuts), light and dark mode, export/import of your profile, and a layout that works on phones.

<p align="center">
  <img src="docs/screenshots/mobile-issues.png" alt="Issue feed on a phone" width="260">
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-issue.png" alt="Issue page on a phone" width="260">
</p>

<p align="center">
  <img src="docs/screenshots/issues-dark.png" alt="Issue feed in dark mode" width="720">
</p>

### Built to never break during a demo

- **Demo mode:** "Try the demo" on the landing page loads a ready profile and two example saved issues.
- **Saved examples:** if GitHub can't be reached (rate limit, no internet), the app shows saved real issues, projects and friendliness scores with a small "Showing saved examples" note.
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
| `SITE_URL` | Optional | Full address of the live app, so link previews show the FirstCommit image. On Replit the app's own domain is used if this is empty | e.g. `https://your-app.replit.app` |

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

## Brand

<img src="public/brand/logo-mark-light.svg" alt="FirstCommit logo" width="64">

- **Logo ("Start cursor"):** a terminal frame with a `>` prompt. The orange dot is your first commit, sitting where the cursor is; the two faint dots are the path ahead. The dot blinks while something is loading. Files: [`brand/`](brand/) and `public/brand/`.
- **Wordmark:** "First" + orange "Commit", in JetBrains Mono ExtraBold.
- **Colors:** two warm modes. The app follows your system setting until you pick one.

| | Oat (light) | Roast (dark) |
|---|---|---|
| Background | `#E6DBC7` | `#342C27` |
| Surface | `#F7F1E6` | `#40372F` |
| Text | `#2B2D42` | `#F2EADC` |
| Brand (buttons, logo dot) | `#F26B1D` | `#FF8A3D` |
| Success / Easy | `#06A77D` | `#3CC9A0` |
| AI (✦) | `#118AB2` | `#5BB8DE` |
| Highlight | `#FFD166` | `#FFD27A` |

- **Fonts:** JetBrains Mono for headings, the logo, labels and code. DM Sans for everything else.
- **Style:** flat cards with thin borders. The bold "retro" outline + offset shadow is used only on primary buttons, the landing terminal, one featured panel per screen and framed screenshots.

The full brand rules are in [`brand/BRAND-THEME.md`](brand/BRAND-THEME.md).

---

## How it works

| Part | Choice |
|---|---|
| App | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS, lucide-react icons, framer-motion (light). Brand theme: see [Brand](#brand) |
| AI | Google Gemini via `@google/genai`, structured JSON output |
| GitHub data | GitHub REST API (search, repos, issues) + one GraphQL call for issue counts |
| Storage | Browser localStorage (`fc_profile`, `fc_saved_issues`, `fc_ai_cache`, `fc_theme`, `fc_issue_filters`) |
| Hosting | Replit |

All GitHub and Gemini calls happen in **server routes** (`src/app/api/*`), so keys never reach the browser. The server keeps a small in-memory cache: GitHub searches 10 min, repo and issue data 30 min, AI results 24 h.

```
src/
  app/                 landing (/) and /onboarding
    (app)/             pages inside the app shell: /home, /issues, /projects, /journey, /learn, /profile
    api/               server routes: issues, issue, projects, repo-health, github/user, stats, ai/{difficulty,explain,chat,translate}
  components/          UI, grouped by page (shell/, home/, issues/, issue/, journey/, ...)
  lib/                 types, levels, skill check engine (quiz.ts) + question banks (quizBank/), glossary, localStorage helpers
    server/            GitHub + Gemini helpers, prompts, cache (server only)
  data/                saved example issues, projects and explanations (demo fallback)
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the app is built: pages, server routes, data, levels and fallbacks.

---

Built by **Fivestack** for CoNSTruct 2.0.
