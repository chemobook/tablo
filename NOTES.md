# Notes

State on 29 Dec 2026.

- Tested in Chromium: phone (portrait and landscape), tablet, all three modes, rotation, tap protection (only a 2 s hold exits), offline reload from a `?t=` link.
- Screen stays on: Screen Wake Lock, re-requested when released, on focus, on page show, on fullscreen change, on taps and every 10 s. On iPhone and iPad a 3 s silent video also plays. WebKit only keeps the display on for a video that has an audio track and no `loop` attribute, so the video carries a silent AAC track and is rewound by script.
- A sign opened from a link (no tap yet) asks for one tap, because browsers only allow the screen lock after a user gesture.
- Fullscreen is requested on start where the Fullscreen API exists (Android, desktop, iPad). Install button appears where `beforeinstallprompt` fires.
- Scroll-left letters are 68% of the visible height (visualViewport, under browser bars); long names scroll rather than shrink. The size slider scales that by 50–150%.
- Saved signs live in localStorage (`tablo-saved`), shown as a list on the start screen. The single "Save" button (named and anonymous) saves the sign and opens its own address (`?t=…&home=1`, the `home` part is removed at once), which keeps its address in sync with the sign and drops the manifest link, because iPhone uses the page address for a home screen icon only when there is no manifest; each icon opens its own sign. iPhone and iPad: the user taps Share → Add to Home Screen. Android Chrome: menu → Add to Home screen; one-tap install may be offered only once per site.
- iOS Lockdown Mode limits some web features; the sign still draws and scrolls without them.
- Device help (install on iPhone, Guided Access, Android app pinning) sits behind the small "?" button and only shows what fits the current browser.
- Service worker: cache first, refreshed in the background, fetches bypass the HTTP cache. A new version reaches a device on its second visit.
- `robots.txt` only works at the domain root; the root repo chemobook.github.io already allows everything. TABLö has its own `sitemap.xml`, a canonical link, and `noindex` on sign pages (`?t=…`) so people's names stay out of search. Submit `tablo/sitemap.xml` in Google Search Console.
- Promotion ideas discussed, not done: address on the sign, drivers and transfers, share link, a search-friendly page, posts on Habr, Pikabu, Reddit, Product Hunt.
- Google Search Console: URL-prefix property https://chemobook.github.io/tablo/ is verified with the google-site-verification meta tag in index.html. Keep the tag.
- Anonymous meeting (`m=a`): symbols are inline vector SVG pictures (sharp at any size, same on every device; emoji are kept only for text and titles), code word up to 24 characters, background presets with optional flashing at 1 Hz (well under the 3 flashes per second limit for photosensitive epilepsy). The share text says "look for this sign" with the symbol and word. Saved and home screen icons work the same as for named signs.
- Site icon: yellow rounded square with a black "T" and two umlaut dots (from the ö in TABLö). Master is `favicon.svg` (plain shapes, no fonts); PNGs and `favicon.ico` (16/32/48) are rendered from it. `icon-maskable-512.png` keeps the art inside the safe zone. Google refreshes search favicons on its own schedule.
- Build: edit `_src/index.html` (readable source), then `node _src/build.js` writes the minified `index.html` (terser + clean-css, installed with `npm i --no-save terser clean-css`). Never edit `index.html` by hand. The visitor counter is shown inside the "?" help box; the "?" button appears on every device once the count loads. One "Save" button (named and anonymous) saves to "My signs" and opens the home-screen step.
- Send link shows a QR code of the same link (#qrBox, moved under the button group that was pressed; hidden again on any change via save()). Encoder qrSvg() is inline, byte mode, error correction L, versions 1-40, after Project Nayuki (MIT); checked with zxing-cpp decoder.
- Offline mark: a small green "✓ Works without internet" line under the heading (#off), shown only after the service worker is ready and the page is found in the cache; the longer text is its title.
- Footer link to github.com/chemobook/tablo (#gh, 5 languages) so visitors can ask, suggest a fix or star; repo Issues are on.
