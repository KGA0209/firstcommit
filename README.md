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
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.8-flash`, with automatic backups if it is busy |
| `GITHUB_TOKEN` | Strongly recommended | Raises GitHub's limit from 60 to 5000 requests/hour |

`.env.local` is never committed.

## Tech

Next.js (App Router) + TypeScript, Tailwind CSS, lucide-react, framer-motion. All GitHub and Gemini calls happen in server routes under `src/app/api`. Your profile and saved issues live in your browser (localStorage). There are no accounts and no database.

## Project status

See the build phases in [CLAUDE.md](CLAUDE.md).
