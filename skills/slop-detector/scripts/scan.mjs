#!/usr/bin/env node
// Slop scanner: finds code-detectable tells from ../tells.md. No dependencies (Node 18+).
// Usage: node scan.mjs <path ...> [--json] [--only G1,W1] [--max 8]
// Every hit is a candidate, not a verdict: confirm it on screen and check the tell's "Not slop" line.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", ".nuxt", ".expo", ".turbo", "coverage", "Pods", "vendor", ".output", "out", ".svelte-kit", "android", "ios"]);
const CODE = [".tsx", ".jsx", ".ts", ".js", ".mjs", ".vue", ".svelte", ".astro", ".html", ".css", ".scss", ".less"];
const COPY = [...CODE, ".md", ".mdx", ".json", ".yml", ".yaml", ".strings", ".xml"];
const STYLE = [".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte", ".astro", ".html", ".css", ".scss", ".less"];
const RN = [".tsx", ".jsx", ".ts", ".js"];

// id, name, default severity, regex, file types. Keep ids in sync with tells.md.
const RULES = [
  ["C1", "Default AI palette (indigo / violet / purple primary)", "S2", /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|accent)-(?:indigo|violet|purple)-(?:400|500|600|700)\b|#(?:6366f1|4f46e5|818cf8|8b5cf6|7c3aed|a855f7|9333ea|a78bfa)\b/i, STYLE],
  ["C2", "Raw framework colours outside the theme", "S3", /#(?:3b82f6|2563eb|ef4444|f59e0b|10b981|22c55e|0ea5e9|f43f5e|64748b|94a3b8)\b/i, STYLE],
  ["G1", "Default AI gradient (purple, pink, blue diagonal)", "S1", /(?:from|via)-(?:purple|violet|indigo|fuchsia|pink)-\d{2,3}[^"'`\n]{0,120}to-(?:blue|indigo|purple|violet|pink|cyan|fuchsia)-\d{2,3}|(?:from|via)-(?:blue|cyan)-\d{2,3}[^"'`\n]{0,120}to-(?:purple|violet|pink|fuchsia)-\d{2,3}|#667eea|#764ba2|linear-gradient\([^)]*#(?:6366f1|8b5cf6|a855f7|7c3aed|ec4899|d946ef)/i, STYLE],
  ["G2", "Gradient text", "S1", /bg-clip-text[^"'`\n]{0,120}text-transparent|text-transparent[^"'`\n]{0,120}bg-clip-text|background-clip:\s*text|WebkitBackgroundClip:\s*['"]text|MaskedView[^\n]{0,80}LinearGradient/, STYLE],
  ["G3", "Gradient on a control (button, chip, progress, border)", "S2", /<(?:button|Button|a|Link|Pressable|TouchableOpacity)\b[^>]{0,300}(?:bg-gradient-to|bg-linear-to|linear-gradient)|(?:btn|button|chip|badge|progress)[\w-]*\s*\{[^}]{0,200}linear-gradient|GradientButton|<LinearGradient[^>]{0,200}(?:button|btn)/i, STYLE],
  ["G4", "Blurred blob or orb behind content", "S2", /(?:blur-(?:2xl|3xl|\[\d{2,3}px\]))[^"'`\n]{0,120}rounded-full|rounded-full[^"'`\n]{0,120}blur-(?:2xl|3xl|\[\d{2,3}px\])|filter:\s*blur\((?:[5-9]\d|\d{3})px\)|MeshBackground|AuroraBackground|BackgroundBeams|<Blob\b/, STYLE],
  ["G5", "Coloured glow shadow", "S2", /shadow-(?:purple|violet|indigo|pink|fuchsia|blue|cyan|emerald)-\d{3}(?:\/\d+)?|shadow-\[0_0_\d+px_(?:rgba?\(|#)|drop-shadow-\[0_0_|box-shadow:\s*0\s+0\s+\d{2,}px\s+(?:rgba?\((?!0,\s*0,\s*0)|#(?!000))|shadowColor:\s*['"]#(?!000)[0-9a-f]{3,6}/i, STYLE],
  ["T2", "Heavy display weight (800/900)", "S3", /\bfont-(?:extrabold|black)\b|font-weight:\s*(?:800|900)|fontWeight:\s*['"]?(?:800|900)/, STYLE],
  ["T3", "Uppercase tracked eyebrow", "S3", /\buppercase\b[^"'`\n]{0,120}tracking-(?:wide|wider|widest|\[)|tracking-(?:wide|wider|widest|\[)[^"'`\n]{0,120}\buppercase\b|text-transform:\s*uppercase|textTransform:\s*['"]uppercase/, STYLE],
  ["T1", "Inter as the only face (check pairing)", "S3", /font-family:[^;]*\bInter\b|fontFamily:\s*['"]Inter|\bInter\s*\(\s*\{|family=Inter[:&]/, STYLE],
  ["K2", "Glass card (backdrop blur on content)", "S2", /backdrop-blur(?:-\w+)?[^"'`\n]{0,120}(?:bg-white\/(?:5|10|15|20)|bg-black\/(?:10|20|30)|border-white\/)|(?:bg-white\/(?:5|10|15|20))[^"'`\n]{0,120}backdrop-blur|backdrop-filter:\s*blur|<BlurView\b/, STYLE],
  ["K3", "Pill on inputs or cards", "S3", /<(?:input|textarea|select|Input|TextInput|Card)\b[^>]{0,200}rounded-full/, STYLE],
  ["K5", "Coloured side stripe on a card or alert", "S3", /\bborder-l-(?:4|8)\b|border-left:\s*[3-9]px\s+solid|borderLeftWidth:\s*[3-9]\b/, STYLE],
  ["K8", "Rotating or animated gradient border", "S2", /conic-gradient\([^)]*from\s+var\(|@property\s+--(?:angle|border|gradient)|animate-(?:spin-slow|border|shine|shimmer)|BorderBeam|ShineBorder|MovingBorder/, STYLE],
  ["I1", "Emoji as icon, bullet or status", "S2", /(?:["'`>]\s*|^\s*[-*]\s*)[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2705}]/u, COPY],
  ["I2", "Sparkle / robot / brain as AI shorthand", "S2", /✨|🤖|🧠|\b(?:Sparkles|Sparkle|BrainCircuit|Bot|Wand2|WandSparkles)\b(?=[\s,}/>])/u, CODE],
  ["P3", "Placeholder people and images", "S1", /pravatar\.cc|randomuser\.me|ui-avatars\.com|i\.pravatar|placehold\.co|placeholder\.com|via\.placeholder|picsum\.photos|unsplash\.it|source\.unsplash\.com|dummyimage\.com/i, COPY],
  ["M1", "Same fade-up entrance on every section", "S2", /whileInView|initial=\{\{\s*opacity:\s*0\s*,\s*y:|data-aos=|animate-fade-in-up|fade-?in-?up|entering=\{(?:FadeIn(?:Down|Up)|SlideIn)/i, CODE],
  ["M2", "Loop on something not live (pulse, ping, glow)", "S3", /\banimate-(?:pulse|ping|bounce)\b|animation:[^;]*\binfinite\b|withRepeat\(/, STYLE],
  ["M3", "Bounce, overshoot or hover-scale on routine UI", "S3", /hover:scale-1(?:0[2-9]|1\d)|whileHover=\{\{\s*scale|Easing\.(?:bounce|elastic|back)|easeOutBack|ease-out-back|cubic-bezier\([^)]*,\s*1\.[2-9]/, STYLE],
  ["M5", "Gimmick interaction (tilt, typewriter, cursor blob)", "S2", /vanilla-tilt|react-parallax-tilt|\bTilt\b|[Tt]ypewriter|react-type-animation|TypeAnimation|cursor-?follow|SplashCursor|BlobCursor/, CODE],
  ["W1", "Hype vocabulary", "S2", /\b(?:elevate|seamless(?:ly)?|unlock|supercharge|revolutioni[sz]e|effortless(?:ly)?|empower(?:s|ing)?|cutting-edge|game-?changer|next-level|unleash|harness|streamline|leverage|delve|tapestry|reimagine|redefine|world-class|best-in-class|state-of-the-art|blazing(?:ly)? fast|AI-powered|magical)\b/i, COPY],
  ["W2", "Template headline", "S2", /Everything you need to|all-in-one|Say goodbye to|Built for (?:teams|developers|the modern)|The (?:future|new way) of|faster than ever|Ship (?:faster|smarter)|without the (?:hassle|headache)|Get started (?:for free|today|in minutes)|Trusted by (?:thousands|teams|\d)|Join (?:thousands|\d[\d,]*\+)|in today'?s fast-paced|Take your \w+ to the next level/i, COPY],
  ["W3", "Em dash and 'not just X, it's Y' rhythm", "S3", /—|It'?s not just [^.]{1,60}, it'?s|not just a \w+[^.]{0,40}, (?:it'?s|but)/i, COPY],
  ["W4", "Fake social proof and stand-in names", "S1", /\bAcme\b|TechCorp|Lorem ipsum|John Doe|Jane Doe|Sarah Johnson|example\.com|\b(?:10,?000|50,?000|100,?000)\+ (?:users|customers|teams|developers)|99\.9% uptime|★★★★★|rating:\s*5\b/i, COPY],
  ["W7", "Vague error copy", "S3", /Oops|Something went wrong|An (?:unexpected )?error (?:has )?occurred|Please try again later/i, COPY],
  ["U3", "Dead link or no-op control", "S2", /href=["']#["']|href=\{["']#["']\}|onClick=\{\(\)\s*=>\s*\{\s*\}\}|onPress=\{\(\)\s*=>\s*\{\s*\}\}|onPress=\{\(\)\s*=>\s*console\.log/, CODE],
  ["N1", "Web idiom in a native app (hover, hamburger)", "S2", /onMouseEnter|onHoverIn|name=["'](?:menu|reorder-three|hamburger)["']|<Menu\s*\/?>|HamburgerMenu/, RN],
  ["N3", "Hand-rolled header or modal (native)", "S2", /headerShown:\s*false|from ['"]react-native['"][^\n]*\bModal\b|<Modal\b[^>]*animationType/, RN],
  ["N5", "Opacity-flash press feedback everywhere (native)", "S3", /<TouchableOpacity\b/, RN],
  ["D2", "Raw date or number format in UI", "S3", /toISOString\(\)\s*\.(?:slice|split|substring)|\{\s*\w+\s*\}\s*days?\b(?!\s*=)/, CODE],
];

const args = process.argv.slice(2);
const json = args.includes("--json");
const onlyI = args.indexOf("--only"); const only = onlyI >= 0 ? new Set(args[onlyI + 1].split(",")) : null;
const maxI = args.indexOf("--max"); const MAX = maxI >= 0 ? +args[maxI + 1] : 8;
const roots = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--only" && args[i - 1] !== "--max");
if (!roots.length) { console.error("usage: node scan.mjs <path ...> [--json] [--only G1,W1] [--max 8]"); process.exit(2); }

const files = [];
const walk = (p) => {
  let s; try { s = statSync(p); } catch { return; }
  if (s.isDirectory()) { for (const e of readdirSync(p)) if (!SKIP_DIRS.has(e) && !e.startsWith(".")) walk(join(p, e)); }
  else if (s.size < 600_000 && COPY.includes(extname(p))) files.push(p);
};
roots.forEach(walk);

const hits = new Map();
for (const f of files) {
  const ext = extname(f); const lines = readFileSync(f, "utf8").split("\n");
  if (/\.min\.|package-lock|yarn\.lock|pnpm-lock/.test(f)) continue;
  for (const [id, name, sev, re, exts] of RULES) {
    if (only && !only.has(id)) continue;
    if (!exts.includes(ext)) continue;
    lines.forEach((ln, i) => {
      if (ln.length > 2000) return;
      if (/^[WI]/.test(id) && /^\s*(?:\/\/|\/\*|\*|#(?!\w)|<!--)/.test(ln)) return;
      if (re.test(ln)) {
        if (!hits.has(id)) hits.set(id, { id, name, severity: sev, count: 0, places: [] });
        const h = hits.get(id); h.count++;
        h.places.push({ file: relative(process.cwd(), f), line: i + 1, text: ln.trim().slice(0, 160) });
      }
    });
  }
}

const order = { S1: 0, S2: 1, S3: 2 };
const out = [...hits.values()].sort((a, b) => order[a.severity] - order[b.severity] || b.count - a.count);
if (json) { console.log(JSON.stringify({ scanned: files.length, findings: out }, null, 1)); process.exit(0); }
console.log(`slop scan: ${files.length} files, ${out.length} tells with candidates (confirm each on screen; see tells.md)\n`);
for (const h of out) {
  console.log(`${h.severity} ${h.id} ${h.name}: ${h.count}`);
  for (const p of h.places.slice(0, MAX)) console.log(`   ${p.file}:${p.line}  ${p.text}`);
  if (h.count > MAX) console.log(`   … ${h.count - MAX} more`);
}
