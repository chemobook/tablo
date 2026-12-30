# TABLö

A free airport pickup sign for phones and tablets. Type a name and the device shows it as big scrolling text on a black background.

Live: https://chemobook.github.io/tablo/

## Features

- Scrolls left, scrolls up, or stands still; speed, letter size, five high-contrast colors.
- Always landscape by default, even when the phone is held upright.
- Keeps the screen on (Screen Wake Lock, with a silent-video fallback for iPhone and iPad).
- Ignores accidental taps while showing: hold a finger for 2 seconds to exit.
- Installs as an app (PWA) and works offline after the first visit.
- One Save button: the sign goes to "My signs" and can get its own home screen icon.
- Send link also shows a QR code of the sign, made on the device (works offline), so a tablet or another phone can open it with its camera.
- Anonymous meeting: a big symbol and an optional code word on a bright background, steady or flashing slowly (one flash per second, off when the device asks for reduced motion). Link: `?m=a&e=0..11&w=WORD&b=0..5&f=0|1`.
- Languages: English, Spanish, Portuguese, German, Chinese (Simplified), Filipino, Russian. The main page picks the browser language (English otherwise; `?lang=de` forces one). Each language also has its own page for search engines: `/es/`, `/pt/`, `/de/`, `/zh/`, `/fil/`, `/ru/`, with hreflang links and a sitemap.
- No sign-up, no frameworks, no external fonts. One HTML file of about 15 KB gzipped.

## Share a ready sign

`?t=NAME&d=h|r|v|s&s=1..10&k=50..150&c=0..4&u=0|1&l=0|1&a=0|1`

| Parameter | Meaning |
|---|---|
| `t` | Text |
| `d` | `h` scroll left, `r` scroll right (button shown only to right-to-left languages), `v` scroll up, `s` still |
| `s` | Speed |
| `k` | Letter size, percent of the default size (default 100) |
| `c` | Color preset |
| `u` | Capital letters |
| `l` | Always landscape (default 1) |
| `a` | Site address at the bottom of the sign (default 1) |

## Files

- `index.html` — the whole app: markup, styles, script, translations.
- `sw.js` — offline cache. Its version `V` is set by `npm run build`.
- `manifest.webmanifest`, `favicon.svg` (icon master), `favicon.ico`, `icon-*.png`, `apple-touch-icon.png` — site and app icons.
- `sitemap.xml` — for search engines.

## Building

`index.html`, the language pages (`es/`, `pt/`, `de/`, `zh/`, `fil/`, `ru/`) and `sitemap.xml` are built from the readable source `_src/index.html` (Jekyll on GitHub Pages does not publish folders that start with "_"). After editing the source:

```
npm ci
npm run build
```

The build also sets the offline cache version in `sw.js` from the built files, so every change reaches phones without a manual version bump.

## Visitor counter

The help box ("?") shows a visitor count from the free [Abacus](https://abacus.jasoncameron.dev) counting service (no account). Each device is counted once. The request runs after the page loads, never blocks the sign and fails silently offline. Abacus deletes counters that are unused for about six months.

## Limits

- No web page can stay visible after the power button is pressed.
- On iPhone a page cannot install itself or hide Safari's bars; only Add to Home Screen does that.
