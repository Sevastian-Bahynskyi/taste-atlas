# verify.mjs

Captures for web work: showing options side by side, checking a build at phone and desktop width, and recording a live reference to rebuild from (see [`../sources.md`](../sources.md#look-then-rebuild)). Web only; for the app use the simulator. It needs Playwright from your own project (this repository has none): run it where `node_modules/playwright` exists, or set `PLAYWRIGHT_FROM=/path/to/package.json`. `CHROMIUM=/path/to/chrome` picks the browser binary.

```sh
node verify.mjs shoot page.html                       # 390 / 1440, full pages, dark, reduced motion, 320 px, 200 % text; overflow + console errors
node verify.mjs perf page.html                        # idle and main-thread cost at 390 px, 4× CPU throttle (a health check, not a gate)
node verify.mjs strip page.html --sel .gallery --do hold   # frame strip: flick | hold | idle | tap | scroll | play
node verify.mjs shoot page.html --steps 6             # also first-screen shots at 6 scroll positions (pinned sections)
node verify.mjs ref https://example.com --steps 6     # private captures of a reference for the reviewer; blank frames skipped
```

Reference captures are other people's work: keep them out of the repository.

Output goes to `--out` (default `./verify/`). Healthy numbers: 0 animation frames at rest, under 100 ms of main thread per second, no task over 200 ms. Headless GPU numbers say nothing about a mid-range Android; confirm there.
