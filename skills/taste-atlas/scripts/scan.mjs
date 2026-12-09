#!/usr/bin/env node
// Slop scanner: finds code-detectable tells listed in ../RULES.md (details in ../quick/). No dependencies (Node 18+).
// Usage: node scan.mjs <path ...> [--json] [--only G1,W1] [--max 8] [--fail-on S1|S2|S3] [--rules data/rules.json] [--docs]
// Every hit is a lead, not a verdict: confirm it on screen and read the rule's "Not a fail" line in ../quick/.
// Severity, confidence and names come from data/rules.json (or RULES.md), so the scanner never disagrees with the rules.
// Silence a lead: `taste-scan-ignore-next-line [IDS]` on the line above, `taste-scan-ignore-file [IDS]` anywhere in the file.
import { readdirSync, readFileSync, statSync, existsSync, realpathSync } from "node:fs";
import { join, extname, relative, dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", ".nuxt", ".expo", ".turbo", "coverage", "Pods", "vendor", ".output", "out", ".svelte-kit", "android", "ios", "fixtures", "__fixtures__"]);
const CODE = [".tsx", ".jsx", ".ts", ".js", ".mjs", ".vue", ".svelte", ".astro", ".html", ".css", ".scss", ".less"];
const COPY = [...CODE, ".md", ".mdx", ".json", ".yml", ".yaml", ".strings", ".xml"];
const STYLE = [".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte", ".astro", ".html", ".css", ".scss", ".less"];
const MARKUP = [".tsx", ".jsx", ".vue", ".svelte", ".astro", ".html"];
const SCRIPT = [".tsx", ".jsx", ".ts", ".js", ".mjs", ".vue", ".svelte", ".astro", ".html"];
const RN = [".tsx", ".jsx", ".ts", ".js"];
const MAX_BYTES = 20 * 1024 * 1024, LONG = 2000;
const YEAR = new Date().getFullYear();
const STALE = Array.from({ length: YEAR - 2010 }, (_, i) => 2010 + i).join("|");

// Colour helpers for G1 (functional notation) and C3. Hue in degrees (HSL space), s and l in 0..1.
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return { h: 0, s: 0, l }; const s = d / (1 - Math.abs(2 * l - 1)); const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: (h * 60 + 360) % 360, s, l }; };
const hex = (x) => { x = x.replace("#", ""); if (x.length <= 4) x = [...x.slice(0, 3)].map((c) => c + c).join(""); return hsl(parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)); };
const num = (v, scale) => (v.endsWith("%") ? (parseFloat(v) / 100) * scale : parseFloat(v));
const colours = (s) => [...s.matchAll(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(([^)]*)\)|hsla?\(([^)]*)\)|oklch\(([^)]*)\)/gi)].map((m) => {
  const p = (m[1] ?? m[2] ?? m[3] ?? "").split(/[\s,/]+/).filter(Boolean);
  if (m[0][0] === "#") return hex(m[0]);
  if (m[1] !== undefined) return hsl(num(p[0], 255), num(p[1], 255), num(p[2], 255));
  if (m[2] !== undefined) return { h: parseFloat(p[0]), s: num(p[1], 1) > 1 ? num(p[1], 1) / 100 : num(p[1], 1), l: 0.5 };
  return { h: (parseFloat(p[2]) - 30 + 360) % 360, s: num(p[1], 0.4) / 0.25, l: num(p[0], 1) }; // oklch hue sits ~30° above HSL in the blue-violet band
}).filter((c) => !Number.isNaN(c.h));
const gradients = (t) => [...t.matchAll(/(?:linear|radial|conic)-gradient\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/gi)];
// G1: a gradient whose saturated stops all sit in blue-violet-pink and at least one is violet/purple.
const aiGradient = (t) => gradients(t).filter((m) => { const c = colours(m[0]).filter((x) => x.s > 0.35 && x.l > 0.2 && x.l < 0.85);
  return c.length >= 2 && c.some((x) => x.h >= 250 && x.h <= 320) && c.every((x) => x.h >= 190 && x.h <= 345); });
// C3: a near-black background with exactly one saturated accent hex in the file.
const nearBlackNeon = (t) => { const bg = t.match(/background(?:-color)?:\s*#(?:[01][0-9a-f]){3}\b|\bbg-(?:black|zinc-950|neutral-950|slate-950|gray-950|stone-950)\b/i); if (!bg) return [];
  const acc = new Set([...t.matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0].toLowerCase()).filter((h) => { const c = hex(h); return c.s > 0.7 && c.l > 0.4 && c.l < 0.7; }));
  return acc.size === 1 ? [bg] : []; };

// The detector table. One row per lead: [id, file types, pattern(s), what to confirm on screen, options].
// Ids are rule ids in data/rules.json; check-structure verifies them. Options:
//   whole: match over the whole file (patterns may span lines); find: fn(text) -> matches (implies whole)
//   skip: line exemption; ifFile: every regex must match the file; unlessFile: the file must not match;
//   unlessProject: no scanned file may match; once: first hit per file only; min: hits needed within 6 lines.
const DETECTORS = [
  ["C1", STYLE, /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|accent)-(?:indigo|violet|purple)-(?:400|500|600|700)\b|#(?:6366f1|4f46e5|818cf8|8b5cf6|7c3aed|a855f7|9333ea|a78bfa)\b/i, "the indigo/violet default: confirm the brand chose it from a reference"],
  ["C2", STYLE, /#(?:3b82f6|2563eb|ef4444|f59e0b|10b981|22c55e|0ea5e9|f43f5e|64748b|94a3b8)\b/i, "a framework default colour: confirm it is a tuned brand token, not the kit's"],
  ["C3", STYLE, [], "near-black page with one saturated accent: ask whether that is the brand's identity", { find: nearBlackNeon }],
  ["C8", STYLE, /#(?:f5f0e8|faf7f2|f4efe6|fbf8f3|f7f3ed|fdfbf7|f8f5f0|efe9df|f6f1e7)\b|\bbg-(?:stone|amber)-50\b/i, "cream base + serif + terracotta together: confirm the brand chose this look from references", { once: true, ifFile: [/(?<!sans-)\bserif\b|Instrument[ +]Serif|Fraunces|Playfair|Cormorant|Garamond|Newsreader|Lora\b/i, /#(?:c2410c|d97757|b45309|c96442|cc785c|e07a5f|bc6c25|9a3412|ea580c)\b|\b(?:text|bg)-orange-(?:700|800)\b/i] }],
  ["G1", STYLE, /(?:from|via)-(?:purple|violet|indigo|fuchsia|pink)-\d{2,3}[^"'`\n]{0,120}to-(?:blue|indigo|purple|violet|pink|cyan|fuchsia)-\d{2,3}|(?:from|via)-(?:blue|cyan)-\d{2,3}[^"'`\n]{0,120}to-(?:purple|violet|pink|fuchsia)-\d{2,3}|#667eea|#764ba2/i, "blue-purple-pink gradient: confirm on screen; it reads as the AI default"],
  ["G1", STYLE, [], "blue-purple-pink gradient (any notation): confirm on screen; it reads as the AI default", { find: aiGradient }],
  ["G2", STYLE, /bg-clip-text[^"'`\n]{0,120}text-transparent|text-transparent[^"'`\n]{0,120}bg-clip-text|background-clip:\s*text|WebkitBackgroundClip:\s*['"]text|MaskedView[^\n]{0,80}LinearGradient/, "gradient-filled text: confirm whether a headline or label is painted with a gradient"],
  ["G3", STYLE, /<(?:button|Button|a|Link|Pressable|TouchableOpacity)\b[^>]{0,300}(?:bg-gradient-to|bg-linear-to|linear-gradient)|(?:btn|button|chip|badge|progress)[\w-]*\s*\{[^}]{0,200}linear-gradient|GradientButton|<LinearGradient[^>]{0,200}(?:button|btn)/i, "a gradient on a button, chip or progress bar: confirm the control is not a gradient fill", { skip: /(?:phone|device)[\w-]*\s+\.btn/ }],
  ["G4", STYLE, /(?:blur-(?:2xl|3xl|\[\d{2,3}px\]))[^"'`\n]{0,120}rounded-full|rounded-full[^"'`\n]{0,120}blur-(?:2xl|3xl|\[\d{2,3}px\])|filter:\s*blur\((?:[5-9]\d|\d{3})px\)|MeshBackground|AuroraBackground|BackgroundBeams|<Blob\b/, "a big blurred blob or aurora: confirm whether it sits behind content as decoration"],
  ["G5", STYLE, /shadow-(?:purple|violet|indigo|pink|fuchsia|blue|cyan|emerald)-\d{3}(?:\/\d+)?|shadow-\[0_0_\d+px_(?:rgba?\(|#)|drop-shadow-\[0_0_|box-shadow:\s*0\s+0\s+\d{2,}px\s+(?:rgba?\((?!0,\s*0,\s*0)|#(?!000))|shadowColor:\s*['"]#(?!000)[0-9a-f]{3,6}/i, "a coloured zero-offset glow: ask whether the glow carries meaning"],
  ["T1", STYLE, /font-family:[^;]*\bInter\b(?![ +-]Tight)|fontFamily:\s*['"]Inter['"]|\bInter\s*\(\s*\{|family=Inter[:&]/, "Inter as the only face: confirm the type has a voice beyond the default"],
  ["T2", STYLE, /\bfont-(?:extrabold|black)\b|font-weight:\s*(?:800|900)|fontWeight:\s*['"]?(?:800|900)/, "800/900 display weight: confirm the heading is tuned, not shouting"],
  ["T3", STYLE, /\buppercase\b[^"'`\n]{0,120}tracking-(?:wide|wider|widest|\[)|tracking-(?:wide|wider|widest|\[)[^"'`\n]{0,120}\buppercase\b|text-transform:\s*uppercase|textTransform:\s*['"]uppercase/, "tracked caps: confirm it is not a tiny eyebrow above every section heading"],
  ["T3", STYLE, /\{(?=[^}]*letter-spacing:\s*0?\.(?:1[2-9]|[2-9])\d*em)(?=[^}]*font-size:\s*(?:\d|1[0-3])(?:\.\d+)?px)|all-small-caps|tracking-(?:widest|\[0?\.[2-9]\d*em\])[^"'`\n]{0,80}text-(?:xs|\[1[01]px\])/, "small, widely tracked text (eyebrow without the word uppercase): confirm it on screen", { whole: true }],
  ["T5", STYLE, /<h[12]\b[^>]*>[^<]*<(?:em|i)\b|\bh[12]\s+(?:em|i)\s*\{[^}]*color/i, "an italic or recoloured accent word in the headline: confirm the voice came from a reference", { whole: true }],
  ["T6", STYLE, /Space[ +]Grotesk|Instrument[ +](?:Serif|Sans)|\bGeist\b(?![ +-]Mono)|Fraunces|Manrope|Satoshi|Clash[ +]Display|General[ +]Sans|Plus[ +]Jakarta/, "a trend face: confirm there is a stated product reason for it", { once: true }],
  ["T7", MARKUP, />\s*0[1-9](?:\s*[.):/—–-])?\s+[A-Za-z<]|decimal-leading-zero/, "01 / 02 / 03 numbering: confirm the order carries meaning (steps), not decoration", { ifFile: [/>\s*02\b|decimal-leading-zero/] }],
  ["T10", STYLE, /font-size:\s*(?:\d|1[01])(?:\.\d+)?px|text-\[(?:\d|1[01])px\]|fontSize:\s*(?:\d|1[01])\b|font-size:\s*0?\.(?:[0-5]\d*|6[0-8]\d*)rem/, "text under 12 px: confirm nobody has to read it (labels, captions, legal)"],
  ["L3", STYLE, /repeat\(\s*3,\s*(?:1fr|minmax)|\bgrid-cols-3\b/, "three equal columns: confirm they aren't three identical icon-title-text cards", { skip: /grid-template-rows|grid-rows-/ }],
  ["K2", STYLE, /backdrop-blur(?:-\w+)?[^"'`\n]{0,120}(?:bg-white\/(?:5|10|15|20)|bg-black\/(?:10|20|30)|border-white\/)|(?:bg-white\/(?:5|10|15|20))[^"'`\n]{0,120}backdrop-blur|backdrop-filter:\s*blur|<BlurView\b/, "frosted glass: confirm it sits over moving content and isn't on every surface"],
  ["K3", STYLE, /<(?:input|textarea|select|Input|TextInput|Card)\b[^>]{0,200}rounded-full/, "a pill-shaped field or card: ask whether one radius is used on everything"],
  ["K4", STYLE, /\{(?=[^}]*\bbox-shadow:\s*(?!none)[^;}]*\d)(?=[^}]*\bborder:\s*(?!none|0\b)\d)(?=[^}]*\bbackground(?:-color)?:)[^}]*\}/, "border + shadow + fill on one surface: confirm the card uses one elevation cue", { whole: true, skip: /thumb|knob|::-webkit-|::-moz-/ }],
  ["K5", STYLE, /\bborder-l-(?:4|8)\b|border-left:\s*[3-9]px\s+solid|borderLeftWidth:\s*[3-9]\b/, "a thick side stripe: confirm it marks state, not decoration"],
  ["K7", MARKUP, />\s*(?:&#?\w+;\s*|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*)*(?:New|Introducing|Announcing|Just (?:launched|shipped))\s*[:!·|—–-]/u, "an announcement pill above the headline: confirm the news is real and current"],
  ["K8", STYLE, /conic-gradient\([^)]*from\s+var\(|@property\s+--(?:angle|border|gradient)|animate-(?:spin-slow|border|shine|shimmer)|BorderBeam|ShineBorder|MovingBorder/, "a rotating or rainbow border: confirm it isn't decoration on a static card"],
  ["I1", COPY, /(?:["'`>]\s*|^\s*[-*]\s*)[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2705}]|&#(?:12[89]\d{3}|9[7-9]\d\d);|&#x1F[3-9A-F][0-9A-F]{2};/iu, "emoji used as an icon: confirm on screen and use one drawn icon set"],
  ["I2", CODE, /✨|🤖|🧠|&#10024;|&#x2728;|&#X2728;|&#129302;|&#x1F916;|&#x1f916;|&#129504;|&#x1F9E0;|&#x1f9e0;|\b(?:Sparkles|Sparkle|BrainCircuit|Bot|Wand2|WandSparkles)\b(?=[\s,}/>])/u, "sparkle, robot or brain for an AI feature: confirm the icon says what it does"],
  ["P3", COPY, /pravatar\.cc|randomuser\.me|ui-avatars\.com|i\.pravatar|placehold\.co|placeholder\.com|via\.placeholder|picsum\.photos|unsplash\.it|source\.unsplash\.com|dummyimage\.com|images\.unsplash\.com\/[^"'\s)]*[?&][wh]=\d{2,3}\b/i, "a placeholder or stock face: confirm the person and photo are real"],
  ["M1", CODE, /whileInView|initial=\{\{\s*opacity:\s*0\s*,\s*y:|data-aos=|animate-fade-in-up|fade-?in-?up|entering=\{(?:FadeIn(?:Down|Up)|SlideIn)/i, "fade-up on scroll: confirm not every section slides in the same way"],
  ["M2", STYLE, /\banimate-(?:pulse|ping|bounce)\b|animation:[^;]*\binfinite\b|withRepeat\(/, "an infinite loop: confirm it marks a live state (loading, recording), not idle decoration", { skip: /i-spin|aria-busy|spinner|\bspin\b/i }],
  ["M3", STYLE, /hover:scale-1(?:0[2-9]|1\d)|whileHover=\{\{\s*scale|Easing\.(?:bounce|elastic|back)|easeOutBack|ease-out-back|cubic-bezier\([^)]*,\s*1\.[2-9]/, "hover scale or overshoot: confirm no bounce where no finger moved", { skip: /\b(?:knob|thumb|switch|toggle|slider|handle|sw)\b/ }],
  ["M3", STYLE, /:hover[^{]*\{[^}]*(?:scale\(1\.(?:0[2-9]|[1-9])|translateY\(-(?:[4-9]|\d{2})px\))/, "hover lift or scale: confirm hover feedback is subtle and short", { whole: true }],
  ["M5", CODE, /vanilla-tilt|react-parallax-tilt|\bTilt\b|[Tt]ypewriter|react-type-animation|TypeAnimation|cursor-?follow|SplashCursor|BlobCursor/, "tilt, typewriter or a chasing cursor: confirm it isn't a gimmick"],
  ["M6", SCRIPT.concat(STYLE), /@keyframes|animation:|requestAnimationFrame|\banimate-\w|<motion\.|withRepeat\(/, "animation with no reduced-motion query anywhere: confirm the OS setting stills it", { once: true, unlessProject: /prefers-reduced-motion|useReducedMotion|motion-reduce:|motion-safe:|isReduceMotionEnabled|reduceMotion/ }],
  ["M7", STYLE, /outline:\s*(?:none|0)\b|\boutline-none\b/, "focus outline removed and no :focus-visible in this file: tab through and confirm focus shows", { unlessFile: /focus-visible|focus:ring|focus:border|focus:shadow|:focus\s*\{[^}]*(?:box-shadow|border|outline:\s*\d)/ }],
  ["X1", MARKUP, /<(?:div|span|li|img|td)\b(?![^>]*\brole=)[^>]*\bon[Cc]lick=/, "a div or span with a click handler: confirm it is a real button or link with keyboard access", { whole: true }],
  ["X2", STYLE, /transition:\s*all\b|transition-property:\s*all\b|\btransition-all\b/, "transition: all: confirm only transform and opacity animate"],
  ["W1", COPY, /\b(?:elevate|seamless(?:ly)?|unlock|supercharge|revolutioni[sz]e|effortless(?:ly)?|empower(?:s|ing)?|cutting-edge|game-?changer|next-level|unleash|harness|streamline|leverage|delve|tapestry|reimagine|redefine|world-class|best-in-class|state-of-the-art|blazing(?:ly)? fast|AI-powered|magical)\b/i, "a filler verb: confirm the sentence says something specific"],
  ["W2", COPY, /Everything you need to|all-in-one|Say goodbye to|Built for (?:teams|developers|the modern)|The (?:future|new way) of|faster than ever|Ship (?:faster|smarter)|without the (?:hassle|headache)|Get started (?:for free|today|in minutes)|Trusted by (?:thousands|teams|\d)|Join (?:thousands|\d[\d,]*\+)|in today'?s fast-paced|Take your \w+ to the next level/i, "a headline that fits any product: swap in a competitor's name and confirm it no longer fits"],
  ["W3", COPY, /—|&mdash;|&#8212;|&#x2014;|It'?s not just [^.]{1,60}, it'?s|not just a \w+[^.]{0,40}, (?:it'?s|but)/i, "em dash or 'not just X': confirm the copy doesn't run on AI rhythm"],
  ["W4", COPY, /\bAcme\b|TechCorp|Northwind|Contoso|Fabrikam|Globex|Initech|Lorem ipsum|John Doe|Jane Doe|Sarah Johnson|example\.com|\b(?:10,?000|50,?000|100,?000)\+ (?:users|customers|teams|developers)|99\.9% uptime|★★★★★|rating:\s*5\b/i, "a sample company, person or round claim: confirm it is real, attributed and permitted"],
  ["W4", MARKUP, /\b[A-Z][a-z]+ [A-Z][a-z]+,\s*(?:CEO|CTO|COO|CMO|Founder|Co-founder|Head of \w+|VP of \w+|Product (?:Manager|Lead)|Lead Designer|Engineering Manager)\b/, "a quote with a name and a job title: confirm the person exists and said it"],
  ["W5", MARKUP, />\s*(?:Get started|Learn more|Sign up|Submit|Click here|Read more)\s*</i, "a generic button label: confirm the label says what happens"],
  ["W7", COPY, /\bOops\b|Something went wrong|An (?:unexpected )?error (?:has )?occurred|Please try again later/i, "vague error copy: confirm it says what happened and what to do"],
  ["W9", COPY, new RegExp(`(?:©|&copy;|\\(c\\))\\s*(?:${STALE})\\b(?!\\s*[–-]\\s*\\d)|\\bTODO\\b|\\bFIXME\\b|javascript:void|href=["']#["']|href=\\{["']#["']\\}|lorem ipsum`, "i"), "a leftover (stale year, TODO, # or void link): confirm nothing unfinished ships"],
  ["U3", CODE, /onClick=\{\(\)\s*=>\s*\{\s*\}\}|onPress=\{\(\)\s*=>\s*\{\s*\}\}|onPress=\{\(\)\s*=>\s*console\.log|\bfunction\s+\w+\s*\(\s*\)\s*\{\s*\}/, "an empty handler: tap the control and confirm it does something"],
  ["D1", MARKUP, />\s*(?:\d{1,3}(?:\.\d)?\s?%|\d+(?:\.\d+)?\s?[x×]|24\/7|\d+(?:[.,]\d+)?\s?[kKmMbB]\+?|\d{1,3}(?:,\d{3})+\+?)\s*</g, "a row of bare stats (98% · 3x · 24/7): confirm each number has a source and a date (also L6)", { min: 2 }],
  ["D2", CODE, /toISOString\(\)\s*\.(?:slice|split|substring)|\{\s*\w+\s*\}\s*days?\b(?!\s*=)/, "a raw date or count format: confirm it reads naturally on screen"],
  ["E8", SCRIPT, /\bdevicePixelRatio\b/, "raw devicePixelRatio: confirm the canvas caps it (Math.min(devicePixelRatio, 1.5))", { skip: /Math\.min\([^;]*devicePixelRatio|setPixelRatio\(\s*Math\.min/ }],
  ["E8", SCRIPT, /\brequestAnimationFrame\(\s*[A-Za-z_$][\w$.]*\s*\)/, "a frame loop with no IntersectionObserver or visibilitychange: confirm it stops when idle or off-screen", { once: true, unlessFile: /IntersectionObserver|visibilitychange|document\.hidden|useInView/ }],
  ["E8", SCRIPT, /addEventListener\(\s*['"](?:touchmove|touchstart|wheel|scroll)['"][^)]*passive:\s*false/, "a non-passive scroll or touch listener: confirm scrolling stays smooth on a phone"],
  ["N1", RN, /onMouseEnter|onHoverIn|name=["'](?:menu|reorder-three|hamburger)["']|<Menu\s*\/?>|HamburgerMenu/, "hover or a hamburger in a native app: confirm the screen uses platform navigation"],
  ["N3", RN, /headerShown:\s*false|from ['"]react-native['"][^\n]*\bModal\b|<Modal\b[^>]*animationType/, "a hidden header or custom modal: confirm the back gesture and button still work"],
  ["N5", RN, /<TouchableOpacity\b/, "TouchableOpacity: confirm the target is 44 pt and the press feedback is visible"],
];

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const VALUED = ["--only", "--max", "--fail-on", "--rules"];
const json = args.includes("--json"), docs = args.includes("--docs");
const only = flag("--only") ? new Set(flag("--only").split(",")) : null;
const MAX = flag("--max") ? +flag("--max") : 8;
const failOn = flag("--fail-on");
const roots = args.filter((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1]));
if (!roots.length || (failOn && !/^S[123]$/.test(failOn))) { console.error("usage: node scan.mjs <path ...> [--json] [--only G1,W1] [--max 8] [--fail-on S1|S2|S3] [--rules data/rules.json] [--docs]"); process.exit(2); }

// Rules: data/rules.json found by walking up from this script (or --rules); RULES.md beside the scripts folder as a fallback.
const SELF = realpathSync(fileURLToPath(import.meta.url));
const findUp = (from, rel) => { for (let d = from; ; d = dirname(d)) { if (existsSync(join(d, rel))) return join(d, rel); if (dirname(d) === d) return null; } };
const rulesPath = flag("--rules") ? resolve(flag("--rules")) : findUp(dirname(SELF), "data/rules.json");
const RULE = new Map();
if (flag("--rules") && !existsSync(rulesPath)) { console.error(`scan: --rules ${rulesPath} not found`); process.exit(2); }
let rulesFrom = rulesPath;
if (rulesPath) {
  for (const r of JSON.parse(readFileSync(rulesPath, "utf8")).rules) RULE.set(r.id, { name: r.name, severity: r.severity, confidence: r.confidence });
} else {
  const md = join(dirname(SELF), "..", "RULES.md");
  if (!existsSync(md)) { console.error(`scan: no rules found (data/rules.json above ${dirname(SELF)}, or ${md}); pass --rules <path>`); process.exit(2); }
  rulesFrom = md;
  for (const m of readFileSync(md, "utf8").matchAll(/^- \[ \] \[([A-Z]+\d+)\]\([^)]*#[a-z]+\d+-([^)]*)\) (S[123]) · .*?(?: · \*(\w+)\*)?\s*$/gm))
    RULE.set(m[1], { name: m[2].replace(/-/g, " "), severity: m[3], confidence: m[4] || "unverified" });
}
const ruleOf = (id) => RULE.get(id) || (console.error(`scan: detector id ${id} is not in the rules; reported as S3`), RULE.set(id, { name: id, severity: "S3", confidence: "unverified" }).get(id));

// Collect files; every skip is printed with its reason.
const files = [], skipped = [], perRoot = new Map();
const rulesReal = rulesPath ? realpathSync(rulesPath) : null;
const rel = (f) => { const r = relative(process.cwd(), f); return !r ? f : r.startsWith("..") ? resolve(f) : r; };
const walk = (p, root, explicit) => {
  let s; try { s = statSync(p); } catch (e) { skipped.push({ file: p, reason: `unreadable (${e.code})` }); return; }
  if (s.isDirectory()) { for (const e of readdirSync(p).sort()) if (!SKIP_DIRS.has(e) && !e.startsWith(".")) walk(join(p, e), root, false); return; }
  if (!COPY.includes(extname(p))) { if (explicit) skipped.push({ file: p, reason: `not a scanned type (${extname(p) || "no extension"})` }); return; }
  const real = realpathSync(p);
  if (real === SELF) return skipped.push({ file: p, reason: "the scanner itself" });
  if (real === rulesReal) return skipped.push({ file: p, reason: "the rules data (quotes every tell)" });
  if (/\.min\.|package-lock|yarn\.lock|pnpm-lock/.test(p)) return skipped.push({ file: p, reason: "lockfile or .min bundle" });
  if (!docs && !explicit && /\.mdx?$/.test(p) && resolve(p).split(sep).includes("skills")) return skipped.push({ file: p, reason: "docs under skills/ (--docs to include)", docs: true });
  if (s.size > MAX_BYTES) return skipped.push({ file: p, reason: `${(s.size / 1048576).toFixed(1)} MB, over the 20 MB limit` });
  files.push(p); perRoot.set(root, (perRoot.get(root) || 0) + 1);
};
for (const r of roots) { perRoot.set(r, 0); walk(r, r, true); }

// Read, strip data: URIs and long base64 runs (keeps line numbers), note ignore comments.
const strip = (t) => t.replace(/data:[^"')\s]+/g, "data:…").replace(/[A-Za-z0-9+/]{200,}={0,2}/g, "…base64…");
const src = files.map((f) => {
  const text = strip(readFileSync(f, "utf8")), lines = text.split("\n"), starts = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) starts.push(i + 1);
  const ign = new Map(); let ignFile = null;
  lines.forEach((ln, i) => {
    const n = ln.match(/taste-scan-ignore-next-line\b([ \t]+[A-Z]+\d+(?:\s*,\s*[A-Z]+\d+)*)?/); if (n) ign.set(i + 1, n[1] ? new Set(n[1].trim().split(/\s*,\s*/)) : "all");
    const g = ln.match(/taste-scan-ignore-file\b([ \t]+[A-Z]+\d+(?:\s*,\s*[A-Z]+\d+)*)?/); if (g) ignFile = g[1] ? new Set(g[1].trim().split(/\s*,\s*/)) : "all";
  });
  return { f, ext: extname(f), text, lines, starts, ign, ignFile };
});
for (const s of src) if (s.ignFile === "all") skipped.push({ file: s.f, reason: "taste-scan-ignore-file" });

// Long lines (minified CSS/JS) are split on } and >, then on ; if still long; each part keeps the original line number.
const pieces = (ln) => {
  if (ln.length <= LONG) return [ln];
  const out = [];
  for (const a of ln.split(/(?<=[}>])/)) for (const b of a.length > LONG ? a.split(/(?<=;)/) : [a]) for (let k = 0; k < b.length; k += LONG) out.push(b.slice(k, k + LONG));
  return out;
};
const lineAt = (starts, idx) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= idx) lo = m; else hi = m - 1; } return lo + 1; };
const COMMENT = /^\s*(?:\/\/|\/\*|\*|#(?!\w)|<!--)/;
const asList = (x) => (Array.isArray(x) ? x : [x]);
const projectHas = new Map();

const hits = new Map();
for (const s of src) {
  if (s.ignFile === "all") continue;
  for (const [id, exts, pats, message, o = {}] of DETECTORS) {
    if (only && !only.has(id)) continue;
    if (!exts.includes(s.ext) || (s.ignFile && s.ignFile.has(id))) continue;
    if (o.ifFile && !o.ifFile.every((re) => re.test(s.text))) continue;
    if (o.unlessFile && o.unlessFile.test(s.text)) continue;
    if (o.unlessProject) { if (!projectHas.has(o.unlessProject)) projectHas.set(o.unlessProject, src.some((x) => o.unlessProject.test(x.text))); if (projectHas.get(o.unlessProject)) continue; }
    const found = []; // { line, text }
    const keep = (line, text) => {
      const ig = s.ign.get(line - 1); if (ig === "all" || (ig && ig.has(id))) return;
      if (/^[WI]/.test(id) && COMMENT.test(text)) return;
      if (o.skip && o.skip.test(text)) return;
      if (!found.some((f) => f.line === line && (text.length <= LONG || f.text === text))) found.push({ line, text });
    };
    if (o.whole || o.find) {
      const ms = o.find ? o.find(s.text) : asList(pats).flatMap((re) => [...s.text.matchAll(new RegExp(re.source, re.flags.replace("g", "") + "g"))]);
      for (const m of ms) { const line = lineAt(s.starts, m.index); const ln = s.lines[line - 1]; const col = m.index - s.starts[line - 1];
        keep(line, ln.length > LONG ? ln.slice(Math.max(0, col - 40), col + 120) : ln); }
    } else {
      const res = asList(pats).map((re) => new RegExp(re.source, re.flags.replace("g", "") + (o.min ? "g" : "")));
      for (let i = 0; i < s.lines.length; i++) {
        for (const part of pieces(s.lines[i])) {
          if (!res.some((re) => (re.lastIndex = 0, re.test(part)))) continue;
          if (o.min) { const win = s.lines.slice(i, i + 6).join("\n"); const n = res.reduce((a, re) => a + (win.match(re) || []).length, 0); if (n < o.min) continue; keep(i + 1, part); i += 5; break; }
          keep(i + 1, part);
        }
      }
    }
    for (const p of o.once ? found.slice(0, 1) : found) {
      if (!hits.has(id)) { const r = ruleOf(id); hits.set(id, { id, name: r.name, severity: r.severity, confidence: r.confidence, verdict: r.confidence === "contested" ? "ask" : "lead", count: 0, places: [] }); }
      const h = hits.get(id); h.count++;
      h.places.push({ file: rel(s.f), line: p.line, text: p.text.trim().slice(0, 160), message });
    }
  }
}

const order = { S1: 0, S2: 1, S3: 2 };
const out = [...hits.values()].sort((a, b) => (a.verdict === "ask") - (b.verdict === "ask") || order[a.severity] - order[b.severity] || b.count - a.count);
const empty = [...perRoot].filter(([, n]) => n === 0).map(([r]) => r);
const failing = failOn ? out.filter((h) => h.verdict !== "ask" && order[h.severity] <= order[failOn]) : [];
const code = empty.length ? 2 : failing.length ? 1 : 0;
const docSkips = skipped.filter((s) => s.docs), otherSkips = skipped.filter((s) => !s.docs);

if (json) {
  console.log(JSON.stringify({ rules: rulesFrom, scanned: files.length, skipped: skipped.map(({ file, reason }) => ({ file: rel(file), reason })), emptyRoots: empty, findings: out }, null, 1));
  process.exit(code);
}
console.log(`slop scan: ${files.length} files, ${out.length} tells with leads (confirm each on screen; rules in RULES.md, checks and exceptions in quick/)`);
for (const s of otherSkips) console.log(`   skipped ${rel(s.file)}: ${s.reason}`);
if (docSkips.length) console.log(`   skipped ${docSkips.length} docs under skills/ (${docSkips.slice(0, 3).map((s) => rel(s.file)).join(", ")}${docSkips.length > 3 ? ", …" : ""}); --docs to include`);
for (const r of empty) console.error(`scan: ${r} yielded 0 files`);
console.log("");
for (const h of out) {
  console.log(`${h.verdict === "ask" ? `ask (${h.severity}, contested)` : h.severity} ${h.id} ${h.name}: ${h.count}`);
  let last = null;
  for (const p of h.places.slice(0, MAX)) {
    if (p.message !== last) { console.log(`   → ${p.message}`); last = p.message; }
    console.log(`     ${p.file}:${p.line}  ${p.text}`);
  }
  if (h.count > MAX) console.log(`     … ${h.count - MAX} more`);
}
if (failing.length) console.log(`\nfail: ${failing.length} tells at ${failOn} or above (${failing.map((h) => h.id).join(", ")})`);
process.exit(code);
