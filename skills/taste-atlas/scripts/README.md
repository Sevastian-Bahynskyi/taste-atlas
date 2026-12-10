# scan.mjs

A dependency-free scanner (Node 18+) for the tells in [`RULES.md`](../RULES.md) that show in code. Every hit is a **lead**: it names the place and what to confirm on the rendered screen. It is never a verdict.

```sh
node scan.mjs <path ...>                # print leads by rule, worst first
node scan.mjs src/ --fail-on S1         # exit 1 if any S1 lead exists (CI)
node scan.mjs src/ --json               # machine-readable: scanned, skipped, findings
```

| Flag | Does |
|---|---|
| `--fail-on S1\|S2\|S3` | exit 1 when a lead at or above that severity exists. Contested rules print as `ask` and never fail. |
| `--json` | JSON output with the same exit codes. |
| `--only G1,W1` | run only these rule ids. |
| `--max 8` | places printed per rule. |
| `--rules <path>` | the rules file. Default: `data/rules.json` found by walking up from this script, else `../RULES.md`. |
| `--docs` | also scan `.md` files under a `skills/` folder (skipped by default: they quote the tells). |

Exit codes: 0 ok, 1 `--fail-on` tripped, 2 usage error or a path that yielded 0 files.

Severity, confidence and names come from the rules file, so the scanner can't disagree with RULES. Silence a reviewed lead with a comment: `taste-scan-ignore-next-line [IDS]` on the line above, or `taste-scan-ignore-file [IDS]` anywhere in the file.

**What it handles.** Single-file pages up to 20 MB: `data:` URIs and long base64 runs are stripped first. Minified lines over 2,000 characters are split on `}`, `>` and `;`, still reported at the original `file:line`. Every skipped file is printed with its reason. Test fixtures (`fixtures/`), the rules data and the scanner itself are skipped.

**What it can't see.** Anything that needs the rendered screen: contrast, hierarchy, spacing rhythm, whether three cards look identical, whether a loop means something, motion feel and frame rate, layout at phone width, imagery quality, and every taste (A), UX law (H) and most effects (E) rule. A clean scan means only that the code-level leads are gone. The audit still walks RULES.md on screen.

Detectors are one table (`DETECTORS` in `scan.mjs`): `[id, file types, pattern(s), what to confirm, options]`, with options for whole-file matching, line exemptions and file or project conditions. Add a row, then a planted case in `test/fixtures/sloppy.html` and a near miss in `test/fixtures/clean.html`, and run:

```sh
node --test test/scan.test.mjs
```

# verify.mjs

Captures for the verification step of [taste-design](../../taste-design/SKILL.md) and for [taste-audit](../../taste-audit/SKILL.md). It needs Playwright from your own project (this repository has none): run it where `node_modules/playwright` exists, or set `PLAYWRIGHT_FROM=/path/to/package.json`. `CHROMIUM=/path/to/chrome` picks the browser binary.

```sh
node verify.mjs shoot page.html                       # 390 / 1440, full pages, dark, reduced motion, 320 px, 200 % text; overflow + console errors
node verify.mjs perf page.html                        # the performance gate at 390 px, 4× CPU throttle; exit 1 on a fail
node verify.mjs strip page.html --sel .gallery --do hold   # frame strip: flick | hold | idle | tap | scroll | play
node verify.mjs shoot page.html --steps 6             # also first-screen shots at 6 scroll positions (pinned sections)
node verify.mjs ref https://example.com --steps 6     # private captures of a reference for the reviewer; blank frames skipped
```

Reference captures are other people's work: keep them out of the repository.

Output goes to `--out` (default `./verify/`). The gate numbers are taste-design's "Done when": 0 animation frames at rest, under 100 ms of main thread per second, no task over 200 ms. Headless GPU numbers say nothing about a mid-range Android; confirm there.
