# FirstCommit

**From zero to merged.** FirstCommit helps 1st and 2nd year college students make their first open-source contribution.

It learns what you know (Skill Profile), shows only GitHub issues that are open, unassigned, have no pull request yet and match your level, and guides you until your PR is merged. The AI explains and guides. **You write the code.**

Built by **Fivestack** for CoNSTruct 2.0.

## Run it on your laptop

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Key | Needed? | What it does |
|---|---|---|
| `GEMINI_API_KEY` | For AI features | Google Gemini key |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.8-flash`, with automatic backup models if it is busy |
| `GITHUB_TOKEN` | Strongly recommended | Raises GitHub's limit from 60 to 5000 requests/hour |

`.env.local` is never committed.

> **AI quota:** the free Gemini tier allows about 20 requests per day for each model. The app switches between several models and remembers answers, but for a live demo, turn on billing for your key in Google AI Studio.

## What's inside

- **Skill Profile:** GitHub language detection + a 5-question code-reading skill check gives a level (1-5) per language.
- **Smart issue feed:** open, unassigned beginner issues with no linked PR, in active repos, filtered by language, domain and level.
- **AI difficulty badges** and an **AI explainer** for every issue (what to do, files to look at, concepts, setup steps). The AI never writes the fix.
- **First PR checklist** with real commands, and an **Ask AI** mentor chat.
- **Recommended projects** by domain, ranked only by fit and activity.
- **My Journey:** Interested → Working → PR opened → Merged, with a level-up and confetti on every merge.
- **Glossary** of open-source words, with tooltips across the app.
- **Demo mode** with saved example data, so the app never shows a broken page.

## Tech

Next.js (App Router) + TypeScript, Tailwind CSS, lucide-react, framer-motion. All GitHub and Gemini calls happen in server routes under `src/app/api`. Your profile and saved issues live in your browser (localStorage). There are no accounts and no database.

## Project status

See the build phases in [CLAUDE.md](CLAUDE.md).
