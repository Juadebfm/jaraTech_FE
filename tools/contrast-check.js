const fs = require("fs");
const path = require("path");

const cssPath = path.resolve(__dirname, "..", "src", "index.css");
const css = fs.readFileSync(cssPath, "utf8");

function parseTokens(block) {
  const re = /--([a-zA-Z0-9-]+):\s*([0-9.]+)\s*([0-9.]+)%\s*([0-9.]+)%/g;
  const tokens = {};
  let m;
  while ((m = re.exec(block)) !== null) {
    tokens[m[1]] = {
      h: parseFloat(m[2]),
      s: parseFloat(m[3]),
      l: parseFloat(m[4]),
    };
  }
  return tokens;
}

function hslToRgb(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [
    Math.round(255 * f(0)),
    Math.round(255 * f(8)),
    Math.round(255 * f(4)),
  ];
}

function luminance([r, g, b]) {
  const srgb = [r, g, b]
    .map((v) => v / 255)
    .map((v) =>
      v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    );
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function contrast(l1, l2) {
  const a = Math.max(l1, l2);
  const b = Math.min(l1, l2);
  return (a + 0.05) / (b + 0.05);
}

const rootBlockMatch = css.match(/:root\s*\{([\s\S]*?)\n\}/);
const darkBlockMatch = css.match(/\.dark\s*\{([\s\S]*?)\n\}/);

const rootTokens = rootBlockMatch ? parseTokens(rootBlockMatch[1]) : {};
const darkTokens = darkBlockMatch ? parseTokens(darkBlockMatch[1]) : {};

function checkPairs(tokens, prefix) {
  const pairs = [
    ["background", "foreground"],
    ["card", "card-foreground"],
    ["popover", "popover-foreground"],
    ["sidebar-background", "sidebar-foreground"],
    ["sidebar-accent", "sidebar-accent-foreground"],
    ["muted", "muted-foreground"],
    ["primary", "primary-foreground"],
    ["accent", "accent-foreground"],
  ];
  const results = [];
  pairs.forEach(([bg, fg]) => {
    if (tokens[bg] && tokens[fg]) {
      const bgRgb = hslToRgb(tokens[bg].h, tokens[bg].s, tokens[bg].l);
      const fgRgb = hslToRgb(tokens[fg].h, tokens[fg].s, tokens[fg].l);
      const l1 = luminance(bgRgb);
      const l2 = luminance(fgRgb);
      const ratio = contrast(l1, l2);
      results.push({ bg, fg, ratio: Number(ratio.toFixed(2)), bgRgb, fgRgb });
    }
  });
  return results;
}

console.log("Checking contrast for :root tokens...");
const rootResults = checkPairs(rootTokens, ":root");
rootResults.forEach((r) => {
  const pass = r.ratio >= 4.5 ? "PASS" : r.ratio >= 3 ? "AA-large" : "FAIL";
  console.log(`${r.bg} vs ${r.fg}: ${r.ratio} -> ${pass}`);
});

console.log("\nChecking contrast for .dark tokens...");
const darkResults = checkPairs(darkTokens, ".dark");
darkResults.forEach((r) => {
  const pass = r.ratio >= 4.5 ? "PASS" : r.ratio >= 3 ? "AA-large" : "FAIL";
  console.log(`${r.bg} vs ${r.fg}: ${r.ratio} -> ${pass}`);
});

// Report tokens not found
function missing(tokens, list) {
  return list.filter((k) => !tokens[k]).map((x) => x);
}
const keys = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "sidebar-background",
  "sidebar-foreground",
  "muted",
  "muted-foreground",
];
const missingRoot = missing(rootTokens, keys);
if (missingRoot.length)
  console.log("\nMissing token(s) in :root:", missingRoot.join(", "));
const missingDark = missing(darkTokens, keys);
if (missingDark.length)
  console.log("\nMissing token(s) in .dark:", missingDark.join(", "));

process.exit(0);
