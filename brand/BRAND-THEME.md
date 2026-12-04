# FirstCommit: Final Brand, Theme & Layout Spec

> Visual + layout redesign only. **Do not add, remove or change features or app logic.**
> This file REPLACES the earlier THEMES.md (12-theme system). Remove the 12-theme picker; the app now has ONE brand theme with a Light and a Dark mode.
> A visual reference is in `brand/final-theme.html`. Open it in a browser and match it closely.

---

## 0. Notes about the current codebase (read first)

- Colors today live in `src/app/globals.css` as CSS variables (`--bg`, `--surface`, `--surface-2`, `--border`, `--border-strong`, `--fg`, `--muted`, `--primary`, `--primary-fg`, `--accent`, `--easy`, `--medium`, `--hard`, `--grid`) mapped through `@theme inline` (Tailwind v4). Replace their VALUES with the tokens below and add the new tokens. Keep or rename the old token names, but make sure every component ends up on the new palette and no old hex values remain anywhere (`grep` for #0b0d12, #3fb950, #2f81f7, #f85149, #d29922, #ffffff etc.).
  - Suggested mapping: `--fg` → `--text`/`--ink`, `--primary` → `--brand`, `--primary-fg` → `--brand-ink`, `--accent` → `--ai`, `--easy`/`--medium`/`--hard` → the difficulty tokens, `--border-strong` → `--outline`.
- Existing pieces to rework (not rewrite logic): `src/components/Logo.tsx` (becomes the new LogoMark + wordmark), `Navbar.tsx` (becomes the app-shell top bar; landing gets its own nav), `ThemeToggle.tsx` (becomes the Light | Dark segmented control), `InlineScript.tsx` (no-flash theme script), `Footer.tsx`, `Celebration.tsx` (confetti colors), `ui.tsx` (buttons, chips, panels), `src/app/layout.tsx` (fonts, favicon, metadata, shell).
- The current default is dark GitHub-style. The new default follows the system preference, with Oat (light) and Roast (dark).
- There is an untracked `index.html` in the project root (an old theme-picker preview). It is not part of the app: delete it (or move it into `brand/`) and never commit it.
- `src/app/favicon.ico` must be replaced by the new favicon (use `brand/favicon.svg`, plus generate a PNG/ICO fallback if needed).

## 1. Brand

- **Name:** FirstCommit. Wordmark = "First" in ink color + "Commit" in brand orange, set in **JetBrains Mono ExtraBold (800)**, letter-spacing -0.6px. "FirstCommit" is always one word, never "First Commit".
- **Tagline:** From zero to merged.
- **Logo mark ("Start cursor"):** a terminal frame with a prompt `>`; the orange dot is your first commit sitting where the cursor is, with two faint dots after it (the path ahead). Files are in `brand/`:
  - `logo-mark-light.svg`, `logo-mark-dark.svg`, `favicon.svg` (auto light/dark), `app-icon.svg`
- **Rules:** the frame stroke stays thin (2.2 at 48px viewBox) at every size, the same everywhere. Build the logo as an inline React component `<LogoMark />` that uses CSS variables (`--ink`, `--brand`) so it follows the theme automatically. Use it in: top bar (24px), landing nav (30px), footer, loading states, empty states, favicon, OG image.
- **Loading animation:** the orange dot blinks like a cursor (opacity 1 → 0.15, 1.1s, steps(2)). Use this for page/AI loading instead of a generic spinner. Off for `prefers-reduced-motion`.

## 2. Color tokens

Define as CSS variables on `[data-theme="light"]` and `[data-theme="dark"]`, map to Tailwind. **No hard-coded colors in components.** Remove all old theme colors.

| Token | Light "Oat" | Dark "Roast" | Use |
|---|---|---|---|
| `--bg` | #E6DBC7 | #342C27 | page background |
| `--surface` | #F7F1E6 | #40372F | cards, panels, top bar, list |
| `--surface-2` | #E8DECB | #4A4038 | list header, inputs, hover, tracks |
| `--border` | #D6C9B2 | #5A4E45 | thin 1px borders |
| `--ink` / `--text` | #2B2D42 | #F2EADC | main text, logo strokes |
| `--muted` | #6B6A72 | #B8AC9C | secondary text, meta lines |
| `--brand` | #F26B1D | #FF8A3D | primary buttons, logo dot, active nav bar |
| `--brand-ink` | #2B2D42 | #2A211C | text ON brand buttons |
| `--brand-soft` | #F9DCC7 | #5A3E2C | level chip bg |
| `--brand-text` | #C2500F | #FFA366 | orange text on bg (eyebrows, links) |
| `--ok` / `--ok-soft` / `--ok-text` | #06A77D / #CDEBDF / #04805F | #3CC9A0 / #2E4A3E / #6FDDBB | merged, success, progress, Easy |
| `--ai` / `--ai-soft` / `--ai-text` | #118AB2 / #D2E8F0 / #0B6A8A | #5BB8DE / #2F4550 / #8FD0EA | EVERYTHING AI (✦ icon) |
| `--hl` | #FFD166 | #FFD27A (35% opacity as marker) | highlight marker only |
| `--med` / `--med-soft` | #9A6200 / #F6E2B4 | #E8B04B / #55452C | Medium |
| `--hard` / `--hard-soft` | #C2364A / #F5D3D6 | #F2777E / #5A3536 | Hard, errors |
| `--outline` | #2B2D42 | #1F1915 | retro outline + hard shadow color |
| `--pop` | 3px 3px 0 var(--outline) | same | retro hard shadow |
| `--pop-lg` | 5px 5px 0 var(--outline) | same | retro hard shadow, large |

- Mode switch: a small "Light | Dark" segmented control in the top bar. Default = system preference; remember choice in localStorage (try/catch); apply before first paint (inline script) so there is no flash. Colors cross-fade 200ms.
- Check WCAG AA contrast for every pair in both modes.

## 3. Typography

- **Headings, logo, section labels, code:** JetBrains Mono (700/800). Page titles 24px, landing H1 46px (34px mobile), tight letter-spacing.
- **Body/UI:** DM Sans 400/500/600/700, 15px base, line-height 1.55.
- **Section labels:** JetBrains Mono 11–12px, uppercase, letter-spacing .08–.1em, muted color.
- Load with `next/font/google`. Remove all other fonts.

## 4. The retro touch: use it SPARINGLY

The Retro Arcade feel (2px outline + hard offset shadow) is used ONLY on:
- Primary buttons (`--brand` bg, `--brand-ink` text, 2px outline, `--pop`; hover lifts to `--pop-lg`).
- The landing terminal illustration.
- ONE featured panel per screen (e.g. "Continue" card on Home/issues rail, the AI explainer header on issue page).
- The outer frame of hero screenshots on the landing page.

Everything else (lists, rows, inputs, normal cards, sidebar) is **flat**: `--surface` + 1px `--border`, no hard shadow. This keeps it calm and readable.

## 5. Layout: GitHub-style app shell

### Landing page (`/`): marketing, no app shell
- Top nav: logo left; "How it works", "Learn", mode toggle, "Open app" right.
- Hero (2 columns): eyebrow "OPEN SOURCE, FOR BEGINNERS" (orange dot + mono), H1 "Your **first commit** starts here." (marker highlight on "first commit"), sub-text, primary "Get started →" + ghost "Try the demo", 3 check-mark trust points. Right: terminal illustration (see reference) with the blinking orange cursor dot.
- Below: How it works (4 steps in a row with mono step numbers 01–04), a real product screenshot in a retro frame, the problem section, final CTA, footer with logo + "Built by Fivestack for CoNSTruct 2.0".

### App shell (every page after onboarding)
- **Top bar (56px, `--surface`, bottom border):** logo · search box ("Search issues, repos, terms…" + `⌘K` hint) · mode toggle · avatar + name + level chip (`LV 2`, mono, brand-soft).
- **Left sidebar (210px, `--bg`, right border):** Home, Issues, Projects, Journey, Learn (icons + labels, lucide, 16px). Active item = `--surface` bg + bold + 3px orange inset bar on the left. Counters (mono, small) on Issues and Journey. Under a divider: shortcut hints (`g i`, `/`, `?`).
  - < 1000px: icons only. < 760px: sidebar hidden → bottom tab bar with the same 5 items; search + mode toggle move into a menu.
- **Content:** max-width ~1180px, padding 22–26px. Breadcrumbs (muted, 12.5px) above the page title.
- **Right rail (280px) on Home and Issues:** "Continue" featured panel (retro), Skill profile mini bars, AI tip panel (`--ai-soft`). Hidden < 1000px.

### Pages
- **Home (new, the default app page):** Continue where you left off · Issue of the day · Journey progress + level · 3 recommended issues (list rows) · 2 recommended projects. Use existing data/logic only.
- **Issues:** filter bar of dropdowns (Language ▾, Domain ▾, Difficulty ▾, Sort ▾) + "Fits my level" switch on the right. Results in ONE list container: header row ("12 issues · updated just now"), then rows: colored difficulty dot · title (600) · meta line (**owner/repo** · ★ stars · updated · comments) · max 2 chips on the right (difficulty + "✦ Fits you"). Save icon appears on row hover. Row hover = `--bg`.
- **Issue detail (2 columns):** left = title + tabs `Overview | ✦ Explain | Checklist | ✦ Ask AI`; right sidebar = difficulty + reason, repo info, labels, status dropdown, Save, "Open on GitHub". AI areas use `--ai-soft` and the ✦ icon.
- **Projects:** filter bar + clean list (or 2-column grid max) of project rows/cards.
- **Journey:** one-line summary + progress bar on top, 4 compact lanes below.
- **Profile:** left column avatar + level + logo-dot level badge; right: skills, subjects, export/import.
- **Learn (renamed Glossary):** searchable list.

### Habit / muscle memory
- `⌘K` / `Ctrl+K` command palette (go to page, search issues, toggle mode).
- Shortcuts: `/` search, `g h` Home, `g i` Issues, `g p` Projects, `g j` Journey, `?` shortcut list.
- Filters reflected in the URL and remembered.
- Sidebar never moves; active page always highlighted.

## 6. Components (consistent everywhere)

- **Buttons:** primary (retro, above) · ghost (`--surface`, 1.5px `--border`, hover border = `--ink`) · text link (`--brand-text`). Radius 8px. One primary button per screen.
- **Chips:** pill, 12px/600: Easy (ok-soft/ok-text), Medium (med-soft/med), Hard (hard-soft/hard), Fits you (ai-soft/ai-text with ✦).
- **Panels/cards:** `--surface`, 1px `--border`, radius 12px. Panel titles = mono uppercase label.
- **Inputs/dropdowns:** `--surface`, 1px `--border`, radius 8px, focus ring 2px `--brand` at 40%.
- **Progress bars:** 8px, track `--surface-2`, fill `--ok`.
- **Kbd hints:** mono 11px, `--surface-2` bg, 1px border.
- **Icons:** lucide only, 16px in nav/rows, 18–20px in headers. No emoji in UI (✦ and ✓ glyphs are fine).
- **Empty states:** logo mark with blinking dot + one line + one action.

## 7. Motion (subtle)
- Cursor-dot blink for loading (logo + terminal).
- List rows fade/slide 6px in a 30ms stagger on load.
- Primary buttons lift on hover; rows tint on hover.
- AI explainer sections appear one by one (80ms stagger).
- Level-up on merge: confetti in brand orange/teal/yellow + level chip pulse.
- Everything ≤ 400ms (except confetti); all off for `prefers-reduced-motion`.

## 8. Finish
1. Put the logo files in `public/brand/` and set favicon + app icon + OG image.
2. `npm run build` + lint must pass.
3. Screenshot every page in Light and Dark, desktop and 375px phone; compare with `brand/final-theme.html`; fix anything off.
4. Update README screenshots and the brand section.
5. Commit "Final brand: Oat/Roast theme, logo, app shell", push. Tell me what changed in simple words.
