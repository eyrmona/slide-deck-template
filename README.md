# slide-deck-template

A template for presentation decks, built as responsive web pages and styled with
[Tailwind CSS](https://tailwindcss.com) and [Radix Colors](https://www.radix-ui.com/colors). One config file,
`tailwind.config.js`, holds every design token (colours, fonts, radius, line weights, footer), so you can apply your
own design system in one place. Slides are written in HTML with layout classes and Tailwind utilities, so they can
hold working UI: live terminals, animations, games, diagrams. A landing page lists every deck. Each deck has a
presenter view with notes from a Markdown file, a timer and a preview of the next slide.

The template comes with one example deck: twelve slides of placeholder content, including an animated slide and
a playable one.

**Live site:** <https://eyrmona.github.io/slide-deck-template/> ·
[Example deck](https://eyrmona.github.io/slide-deck-template/example-deck/)

**Contents:** [Quick start](#quick-start) · [How it fits together](#how-it-fits-together) ·
[Apply your design system](#apply-your-design-system) · [Make your first deck](#make-your-first-deck) ·
[Slide reference](#slide-reference) · [Presenter notes](#presenter-notes-and-the-presenter-view) ·
[Publishing](#publishing)

---

## Quick start

You need [Node.js](https://nodejs.org) 20 or later.

```bash
npm install
```

```bash
npm run dev
```

Open <http://localhost:4322> and click **Example deck**. With `npm run dev` running, the site rebuilds whenever
you save a file in `decks/`, `src/` or `tailwind.config.js`. Refresh the browser to see the change.

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds, serves at http://localhost:4322 and rebuilds on every change |
| `npm run build` | Writes the static site to `dist/` |
| `npm run serve` | Serves `dist/` without rebuilding (`PORT=… npm run serve` changes the port) |

## How it fits together

```
tailwind.config.js        ← the look: colours, fonts, radius, line weights, footer. Start here.
decks/
  site.json               ← landing page title and tagline
  decks.json              ← which decks exist, in what order
  example-deck/
    slides.html           ← the slides: one <section> per slide
    notes.md              ← presenter notes, one ## section per slide
    media/                ← images used by the deck (optional)
src/
  html-deck.css           ← slide layouts (.hd-* classes); reads its colours from the config
  html-deck.js            ← live pieces: terminal, ASCII scene, tic-tac-toe, diagrams
  styles.css              ← landing page and deck viewer
  presenter.css / .js     ← presenter view
scripts/                  ← the build (you shouldn't need to touch these)
dist/                     ← the built site (generated, don't edit)
```

Most people only edit three things: **`tailwind.config.js`** for the look, **`slides.html`** for the content and
**`notes.md`** for what to say.

## Apply your design system

All styling comes from one file, **`tailwind.config.js`**, which is built on
[Tailwind CSS](https://tailwindcss.com) and [Radix Colors](https://www.radix-ui.com/colors). The slides, landing
page, presenter view and Mermaid diagrams all read from it. You shouldn't need to edit a CSS file to restyle a deck.

The config has four sections, top to bottom:

### 1. Scales: your colours

Everything is built from 12-step colour scales, following Radix's conventions: steps 1–2 are backgrounds, 3–5 are
component fills, 6–8 are borders, 9–10 are solid colours and 11–12 are text. By default `neutral` is Radix
`gray` and `accent` is also `gray`, which keeps the deck monochrome.

```js
const scales = {
  neutral: radix.gray,
  neutralDark: radix.grayDark,
  neutralAlpha: radix.grayA,
  neutralDarkAlpha: radix.grayDarkA,
  accent: radix.gray,
  accentDark: radix.grayDark,
};
```

- **Use another Radix scale:** swap `radix.gray` for `radix.slate`, `radix.mauve`, `radix.sand` and so on. For a
  coloured accent, try `accent: radix.indigo, accentDark: radix.indigoDark`. The accent fills highlighted cards,
  the pull quote, buttons and the winning line in the game.
- **Use your own design system's colours:** paste its 12 steps as an array, lightest to darkest:

  ```js
  neutral: ['#fcfcfd', '#f9f9fb', '#eff0f3', /* … */ '#1e1f24'],
  ```

  If your system has fewer steps, repeat the nearest one. If it has more, pick the twelve that best match Radix's
  roles above.

### 2. Roles: which colour goes where

`roles` maps each part of a slide to a step of a scale, separately for light slides and dark slides
(`class="dark"`). For example, `paper` is the slide background and `ink` is the headings. Change these when your
design system has its own semantic tokens. You can map a role straight to a hex value:

```js
light: {
  paper: step(neutral, 2),   // slide background
  ink: '#0b1f3a',            // your brand's text colour
  …
}
```

`roles.code` styles code blocks and terminals (always dark), and `roles.site` styles the landing page and presenter
view, which follow the viewer's light or dark system setting.

### 3. Type: fonts

```js
export const fonts = {
  display: ['"Funnel Display"', …],   // titles and big numbers
  sans: ['"Funnel Sans"', …],         // body text
  mono: ['Cousine', …],               // code and terminals
  google: ['Funnel+Display:wght@500;700;800', …],
};
```

`google` lists the Google Fonts to load, written the way they appear after `family=` in an embed link from
[fonts.google.com](https://fonts.google.com). If your fonts are self-hosted or installed locally, set
`google: []`, add your `@font-face` rules to the top of `src/html-deck.css` and `src/styles.css`, and name the
families above.

### 4. Shape: radius, lines, grid and footer

```js
const shape = {
  radius: 8,      // corner radius of cards, panels and code blocks
  border: 2,      // panel and card borders
  rule: 3,        // the footer rule, list dashes and label rules
  grid: true,     // the faint isometric grid behind every slide
  footer: 'Your name or organization',  // bottom right of every slide; '' hides it
};
```

Sizes are in slide pixels. Every slide is a 1280 × 720 canvas, scaled to fit the screen.

### Try it

With `npm run dev` running, change `accent: radix.gray` to `accent: radix.indigo` and `accentDark: radix.grayDark`
to `accentDark: radix.indigoDark`, then save and refresh. Highlighted cards, the quote, buttons and the game's
winning line turn indigo. Change it back (or don't).

### Tailwind utilities in slides

The config's tokens are also Tailwind classes, so you can style one-off elements right in `slides.html`:

```html
<div class="bg-panel border-2 border-line rounded-card p-6">
  <h3 class="font-display text-3xl text-ink">A custom panel</h3>
  <p class="mt-2 text-body">Built from utilities, using your tokens.</p>
</div>
```

- Colours: `paper`, `panel`, `ink`, `body`, `muted`, `rule`, `line`, `tint`, `accent`, `accent-ink`, `code-bg`,
  `code-ink`, … as `bg-*`, `text-*` and `border-*`.
- `font-display`, `font-sans`, `font-mono`, and `rounded-card` (your radius).
- Inside a slide, Tailwind's spacing (`p-6`, `gap-4`, `mt-2`), text sizes (`text-xl`) and border widths scale with
  the slide, so `p-6` is always 24 slide pixels, whatever the screen size.
- Utilities win over the built-in `.hd-*` classes, so you can tweak a layout in place:
  `<div class="hd-cols grid-cols-2">`.
- All of Tailwind's own classes work too (`grid`, `flex`, `shadow-md`, `opacity-50`, …).

Only classes you actually use are included in the build.

## Make your first deck

1. **Name the site.** Set the title and tagline in `decks/site.json`.
2. **Copy the example.** Copy `decks/example-deck/` to `decks/my-talk/`.
3. **Register it** in `decks/decks.json`:

   ```json
   { "dir": "my-talk", "slug": "my-talk", "title": "My talk", "description": "…", "date": "2026", "minutes": 30 }
   ```

   `slug` is the URL (`/my-talk/`). `minutes` is the length of your slot, which the presenter view's timer uses.
   Add `"hidden": true` to the example deck once you no longer want it listed.
4. **Write the slides.** Open `decks/my-talk/slides.html`. Each `<section>` is one slide; add `class="dark"` for a
   dark slide. Replace the placeholder text, delete the slides you don't need and copy the ones you want more of.
   Put images in `decks/my-talk/media/` and reference them as `media/photo.jpg`.
5. **Write the notes** in `decks/my-talk/notes.md` (see [Presenter notes](#presenter-notes-and-the-presenter-view)).
6. **Check it** at http://localhost:4322/my-talk/.

A `.pptx` file dropped into `decks/` is also converted into a deck (positioned text, shapes and images).

## Slide reference

### Layout classes

The example deck uses the main layouts: cover, agenda, section divider, cards, two columns with code, process flow,
diagram, live terminal, an animated ASCII scene, a tic-tac-toe game, demo break and closing slide. The rest are
ready for your own slides.

- `hd-cover` with `hd-kicker`, `hd-display` and `hd-sub`: the title slide. `hd-people`: speaker names.
- `hd-label` + `hd-title`: section label and slide title. `hd-lede`: a line under the title.
- `hd-section`: a section divider (`hd-section-num`, `hd-section-title`, `hd-section-sub`), with an `hd-band`
  below it: a full-width band between thick rules (`span.is-off` dims an item).
- `hd-cols`: two columns. Change the split with a utility (`grid-cols-2`) or `style="grid-template-columns: …"`.
  `hd-stack`: a vertical stack.
- `hd-list`, `hd-num`: dash and numbered lists. `hd-quote`: a pull statement.
- `hd-cards` / `hd-card`: three cards in a row, with `hd-after` for a closing line. `hd-why`: a 3 × 2 grid of cards
  (`is-key` highlights one).
- `hd-tpls` / `hd-tpl` with `hd-wf`: cards with outline wireframe thumbnails.
- `hd-flow` / `hd-flow-step`: a left-to-right process (`is-key` highlights a step).
- `hd-vs`: a side-by-side comparison (`hd-vs-head`, `is-good` for the recommended side).
- `hd-anatomy`: a command or phrase broken into labelled parts (`--seg` sets each part's underline).
- `hd-pre`: a code block (`.k` keyword, `.s` string, `.c` comment, `.bad`, `.good`). `hd-shell`: static terminal
  text.
- `hd-diagram` (with a `<script type="text/x-mermaid">` inside) and `hd-diagram-cap`: a Mermaid diagram on a
  slide, coloured from your tokens. A `<span>` in the caption becomes a second, lighter line.
- `hd-break` with `hd-break-tag` and `hd-break-list`: a pause slide for a live demo.
- `hd-close`: the closing slide.
- `hd-demo`: a panel for a live piece. `hd-todo`: content still needed (dashed box).

### Live pieces (`src/html-deck.js`)

Live pieces only run while their slide is on screen. With reduced motion turned on, they show a still frame.

- `<div data-terminal="example">`: a terminal that plays a scripted session, then loops. Scripts live in `SCRIPTS`;
  add your own under a new name.
- `<div data-ascii-scene>`: a looping ASCII animation. A cat adds a brick to a pile, then a dog takes it away. The
  characters, pile and timeline live in `SCENE`, `ACTORS`, `sceneTimeline()` and `drawScene()`.
- `<div data-tictactoe>`: tic-tac-toe against the deck. It usually blocks, but not always, so the room can win.
- `<button data-walkthrough="walkthrough/">`: opens a page from `decks/<dir>/pages/` in a layer over the deck,
  without leaving full screen. The page closes it with
  `parent.postMessage({ type: 'walkthrough-close', finished })`; `finished` moves on to the next slide.

Files in `decks/<dir>/pages/` are copied next to the deck as they are. Mermaid is bundled into `dist/vendor/`, so
diagrams work without a network connection.

To add a live piece of your own, write a function in `src/html-deck.js` that takes the element, register it next to
the others at the bottom (`document.querySelectorAll('[data-my-thing]').forEach(myThing)`), and use
`whileShown()` to start and stop it with its slide. Style it with the token variables (`var(--ink)`,
`var(--panel)`, …) or with Tailwind utilities, so it follows the config.

## Presenter notes and the presenter view

Each deck's notes live in `decks/<name>/notes.md`, so you can edit them in any text editor without touching the
HTML. One section per slide, starting with `##` and the slide's number:

```markdown
## 4 · Three cards
Speaker: Speaker One
Minutes: 1.5

Introduce each card briefly:

- **First idea**: why it matters
- **Second idea**: why it matters

[[Switch to the demo]] Then land the line at the bottom.
```

- The number after `##` says which slide the notes belong to. Anything after it is a reminder for you. If you add,
  remove or reorder slides, update the numbers to match.
- `Speaker:` names who presents the slide; the presenter view warns before a handoff.
- `Minutes:` is the slide's time budget. Both lines are optional and go right under the heading.
- Notes are plain Markdown: paragraphs, `-` and `1.` lists, `**bold**`, `*italic*`, `` `code` `` and
  `[links](https://…)`. Wrap something to do rather than say in double brackets, `[[like this]]`, to show it as a
  cue.
- Text before the first `##` is ignored, so the file can start with a title or reminders.
- The build warns about a heading without a number, a number with no matching slide, or a slide listed twice.

A slide can also carry its notes in its `<section>`:
`<aside class="notes" data-speaker="…" data-minutes="…"><p>…</p></aside>`. If a slide has both, `notes.md` wins.

**Presenting:** in the deck, press `N` (or **Presenter view**) to open the presenter view in its own window. Put the
deck on the projector and the presenter view on your laptop. It shows the notes, who's speaking, this slide and the
next, a talk timer (`T` starts and pauses it) and whether you're ahead of or behind your budget. `←` / `→`, `Space`,
`Enter`, `1`–`4` and `Esc` drive the deck from there. Both windows must be open in the same browser.

**Viewing:** `←` / `→`, swipe or the ‹ › buttons move between slides. Each slide has its own link
(`/example-deck/#5`). **Present** (or `P`) goes full screen.

## Publishing

`npm run build` writes a static site to `dist/` that any static host can serve. All links are relative, so it works
from a subfolder as well as a domain root.

**GitHub Pages:** the repo includes a workflow (`.github/workflows/pages.yml`) that builds the site and publishes it
on every push to `main`. To turn it on, open the repo's **Settings → Pages** and set **Source** to
**GitHub Actions**. (Don't use "Deploy from a branch": `dist/` isn't committed, so Pages would serve the source
files instead of the decks.) The site appears at `https://<user>.github.io/<repo>/`, and the **Actions** tab shows
each deploy.

## Troubleshooting

- **My change doesn't show.** Refresh the browser. If you edited a file while `npm run dev` wasn't running, run
  `npm run build`.
- **A Tailwind class does nothing.** The build only includes classes it finds in `decks/` and `src/html-deck.js`.
  Write class names in full (`text-accent`, not `` `text-${name}` ``) so it can find them.
- **The fonts look wrong.** Check `fonts.google` in `tailwind.config.js` matches the family names in
  `fonts.display`, `fonts.sans` and `fonts.mono`.
- **The build stops with an error about the config.** It's a JavaScript file: check for a missing comma or quote
  near the line it names.
