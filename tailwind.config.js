// tailwind.config.js: the one place to style every deck.
//
// Change something here, run `npm run build` (or keep `npm run dev` running), and every slide, the landing
// page and the presenter view follow. You shouldn't need to edit any CSS file to restyle a deck.
//
//   1. Scales    the colour scales everything is built from (Radix Colors by default)
//   2. Roles     which step of a scale each part of a slide uses, for light and dark slides
//   3. Type      font families, and the Google Fonts to load
//   4. Shape     corner radius, line weights, the background grid and the footer text
//
// The same tokens are also Tailwind utilities you can use in slides.html, e.g.
// <div class="bg-panel border-2 border-line rounded-card p-6 font-display text-3xl text-ink">.
// Inside a slide, spacing, text sizes and border widths scale with the slide, like everything else.

import * as radix from '@radix-ui/colors';

// ------------------------------------------------------------------ 1. Scales
// Each scale has 12 steps, light to dark (or dark to light for the dark scales), following Radix's
// conventions: 1–2 backgrounds, 3–5 component fills, 6–8 borders, 9–10 solid colours, 11–12 text.
//
// Swap in any Radix scale (gray, mauve, slate, sage, olive, sand, or a coloured one like indigo or teal),
// or paste your own design system's 12 steps, e.g. neutral: ['#fcfcfc', '#f9f9f9', …, '#202020'].
const scales = {
  neutral: radix.gray,
  neutralDark: radix.grayDark,
  neutralAlpha: radix.grayA, // translucent steps, for hover fills and inline code
  neutralDarkAlpha: radix.grayDarkA,
  // The accent highlights key cards, the pull quote, buttons and the winning line in the game.
  // It's the neutral scale by default, which keeps the deck monochrome. Try radix.indigo / radix.indigoDark.
  accent: radix.gray,
  accentDark: radix.grayDark,
};

// step(scale, 12) → the 12th colour of a scale, whether it's a Radix object or a plain array.
const step = (scale, n) => Object.values(scale)[n - 1];
const { neutral, neutralDark, neutralAlpha, neutralDarkAlpha, accent, accentDark } = scales;

// ------------------------------------------------------------------ 2. Roles
// Every colour a slide uses. Light slides use `light`; slides with class="dark" use `dark`.
const roles = {
  light: {
    paper: step(neutral, 2), //       slide background
    panel: step(neutral, 1), //       cards, panels, the diagram box
    ink: step(neutral, 12), //        headings and strong text
    body: step(neutral, 11), //       paragraph text
    muted: step(neutral, 11), //      captions and secondary lines
    rule: step(neutral, 12), //       the thick rules, list dashes and the footer line
    line: step(neutral, 12), //       panel and card borders
    tint: step(neutralAlpha, 3), //   inline code and hover fills
    accent: step(accent, 12), //      highlighted cards, quote, buttons
    accentInk: step(accent, 1), //    text on the accent
    codeBg: step(neutralDark, 2), //  code blocks and terminals
  },
  dark: {
    paper: step(neutralDark, 2),
    panel: step(neutralDark, 3),
    ink: step(neutralDark, 12),
    body: step(neutralDark, 11),
    muted: step(neutralDark, 11),
    rule: step(neutralDark, 12),
    line: step(neutralDark, 12),
    tint: step(neutralDarkAlpha, 4),
    accent: step(accentDark, 12),
    accentInk: step(accentDark, 1),
    codeBg: step(neutralDark, 1),
  },
  // Code blocks and terminals are dark on every slide.
  code: {
    ink: step(neutralDark, 11), //    plain code
    strong: step(neutralDark, 12), // keywords, prompts, highlights
    soft: step(neutralDark, 12), //   strings
    dim: step(neutralDark, 9), //     comments and quiet output
    chrome: step(neutralDark, 3), //  the terminal's title bar
    border: step(neutralDark, 7), //  terminal border on dark slides
  },
  // The landing page, the deck viewer around the slides, and the presenter view.
  site: {
    light: { bg: step(neutral, 2), surface: step(neutral, 1), text: step(neutral, 12), muted: step(neutral, 11), line: step(neutral, 6) },
    dark: { bg: step(neutralDark, 1), surface: step(neutralDark, 2), text: step(neutralDark, 12), muted: step(neutralDark, 11), line: step(neutralDark, 6) },
  },
};

// ------------------------------------------------------------------ 3. Type
export const fonts = {
  display: ['"Funnel Display"', '"Funnel Sans"', 'system-ui', 'sans-serif'], // titles and big numbers
  sans: ['"Funnel Sans"', 'system-ui', 'sans-serif'], //                        body text
  mono: ['Cousine', 'ui-monospace', '"SF Mono"', 'Menlo', 'monospace'], //       code and terminals
  // Google Fonts to load, as they appear after `family=` in a fonts.google.com embed link.
  // Leave it empty if your fonts are installed locally or loaded some other way.
  google: [
    'Funnel+Display:wght@500;700;800',
    'Funnel+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400',
    'Cousine:wght@400;700',
  ],
};

// ------------------------------------------------------------------ 4. Shape
const shape = {
  radius: 8, //   corner radius of cards, panels and code blocks, in slide pixels (the canvas is 1280 × 720)
  border: 2, //   panel and card borders
  rule: 3, //     the footer rule, list dashes and label rules (section bands are a little heavier)
  grid: true, //  the faint isometric grid behind every slide
  footer: 'Your name or organization', // bottom right of every slide; '' hides it
};

// ------------------------------------------------------------------ how the tokens reach the CSS
// You shouldn't need to change anything below this line.
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const vars = (obj, prefix = '') => Object.fromEntries(Object.entries(obj).map(([k, v]) => [`--${prefix}${kebab(k)}`, v]));
const scaled = (px) => `calc(${px} * var(--u))`;
// Tailwind's text sizes, in slide pixels, so text-xl inside a slide scales with it.
const TEXT = { xs: [12, 1.33], sm: [14, 1.43], base: [16, 1.5], lg: [18, 1.56], xl: [20, 1.4], '2xl': [24, 1.33], '3xl': [30, 1.2], '4xl': [36, 1.11], '5xl': [48, 1], '6xl': [60, 1], '7xl': [72, 1], '8xl': [96, 1], '9xl': [128, 1] };

function slideTokens({ addBase }) {
  const fontVars = { '--display': fonts.display.join(', '), '--sans': fonts.sans.join(', '), '--mono': fonts.mono.join(', ') };
  addBase({
    ':root': {
      ...vars(roles.site.light),
      ...fontVars,
      // The colour behind each slide while it loads.
      '--slide-paper': roles.light.paper,
      '--slide-paper-dark': roles.dark.paper,
    },
    '@media (prefers-color-scheme: dark)': { ':root': { ...vars(roles.site.dark), 'color-scheme': 'dark' } },
    '.hd': {
      ...vars(roles.light),
      ...vars(roles.code, 'code-'),
      ...fontVars,
      '--footer': JSON.stringify(shape.footer),
      '--hd-radius': scaled(shape.radius),
      '--hd-border': scaled(shape.border),
      '--hd-rule': scaled(shape.rule),
      '--hd-grid': shape.grid ? "url('theme/iso-grid.svg')" : 'none',
      // Tailwind's spacing and type scale, in slide pixels.
      '--spacing': scaled(4),
      ...Object.fromEntries(Object.entries(TEXT).flatMap(([k, [px, lh]]) => [[`--text-${k}`, scaled(px)], [`--text-${k}--line-height`, String(lh)]])),
    },
    '.hd.dark': {
      ...vars(roles.dark),
      '--hd-grid': shape.grid ? "url('theme/iso-grid-dark.svg')" : 'none',
    },
  });
}

/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: Object.fromEntries(
        [...Object.keys(roles.light).map((k) => [kebab(k), `var(--${kebab(k)})`]),
          ...Object.keys(roles.code).map((k) => [`code-${kebab(k)}`, `var(--code-${kebab(k)})`])],
      ),
      fontFamily: { display: 'var(--display)', sans: 'var(--sans)', mono: 'var(--mono)' },
      borderRadius: { card: 'var(--hd-radius)' },
      borderWidth: { DEFAULT: 'var(--hd-border)', 2: scaled(2), 3: scaled(3), 4: scaled(4), 5: scaled(5), 8: scaled(8) },
    },
  },
  plugins: [slideTokens],
};
