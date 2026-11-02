// Generates src/styles/_tokens.css (Tailwind v4 @theme) from the Penpot token
// export in design/globals/*.json. Run with `npm run tokens:build`.
//
// The output is deterministic: files are read in sorted order and variables are
// emitted grouped by namespace, sorted by name, with no timestamps.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const INPUT_DIR = join(ROOT, "design", "globals");
const OUTPUT_FILE = join(ROOT, "src", "styles", "_tokens.css");

const BASE_FONT_SIZE = 16;

type Namespace = "color" | "font" | "text" | "font-weight" | "radius" | "border-width";

// Emission order of the namespaces inside the @theme block.
const NAMESPACE_ORDER: Namespace[] = ["color", "font", "text", "font-weight", "radius", "border-width"];

type TypeRule = {
  namespace: Namespace;
  // Leading group names dropped from the variable name because the namespace
  // already says it (e.g. Radius.Small -> --radius-small, not --radius-radius-small).
  dropPrefix?: string;
  // Trailing name suffix dropped for the same reason (Body-font -> --font-body).
  dropSuffix?: string;
};

const TYPE_RULES: Record<string, TypeRule> = {
  color: { namespace: "color" },
  fontFamilies: { namespace: "font", dropSuffix: "-font" },
  fontSizes: { namespace: "text" },
  typography: { namespace: "text" },
  fontWeights: { namespace: "font-weight" },
  borderRadius: { namespace: "radius", dropPrefix: "radius" },
  borderWidth: { namespace: "border-width", dropPrefix: "stroke" },
};

const TYPOGRAPHY_FIELDS = ["fontFamilies", "fontSizes", "fontWeights", "lineHeights"] as const;

const GENERIC_FAMILIES = new Set([
  "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui",
  "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "emoji", "math",
]);

type Token = { path: string; type: string; value: unknown; file: string };
type CssVar = { name: string; value: string; namespace: Namespace };

class TokenError extends Error {}

function fail(message: string): never {
  throw new TokenError(message);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

function collectTokens(
  node: Record<string, unknown>,
  path: string[],
  inheritedType: string | undefined,
  file: string,
  out: Map<string, Token>,
): void {
  const groupType = typeof node.$type === "string" ? node.$type : inheritedType;

  if ("$value" in node) {
    const tokenPath = path.join(".");
    if (!groupType) fail(`${file}: token "${tokenPath}" has no $type.`);
    if (out.has(tokenPath)) {
      fail(`${file}: token "${tokenPath}" is already defined in ${out.get(tokenPath)!.file}.`);
    }
    out.set(tokenPath, { path: tokenPath, type: groupType, value: node.$value, file });
    return;
  }

  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    if (!isObject(child)) fail(`${file}: "${[...path, key].join(".")}" is neither a group nor a token.`);
    collectTokens(child, [...path, key], groupType, file, out);
  }
}

function loadTokens(): Map<string, Token> {
  const files = readdirSync(INPUT_DIR).filter((name) => name.endsWith(".json")).sort();
  if (files.length === 0) fail(`No token files found in ${relative(ROOT, INPUT_DIR)}.`);

  const tokens = new Map<string, Token>();
  for (const name of files) {
    const file = relative(ROOT, join(INPUT_DIR, name));
    let json: unknown;
    try {
      json = JSON.parse(readFileSync(join(INPUT_DIR, name), "utf8"));
    } catch (error) {
      fail(`${file}: invalid JSON (${(error as Error).message}).`);
    }
    if (!isObject(json)) fail(`${file}: root must be an object.`);
    collectTokens(json, [], undefined, file, tokens);
  }
  return tokens;
}

// ---------------------------------------------------------------------------
// Alias resolution
// ---------------------------------------------------------------------------

const REFERENCE = /\{([^{}]+)\}/g;
const WHOLE_REFERENCE = /^\{([^{}]+)\}$/;

function resolveValue(value: unknown, tokens: Map<string, Token>, stack: string[]): unknown {
  if (typeof value === "string") {
    const whole = WHOLE_REFERENCE.exec(value);
    if (whole) return resolveReference(whole[1], tokens, stack);
    return value.replace(REFERENCE, (_, ref: string) => {
      const resolved = resolveReference(ref, tokens, stack);
      if (typeof resolved !== "string" && typeof resolved !== "number") {
        fail(`Token "${stack[stack.length - 1]}" embeds "{${ref}}" inside a string, but it resolves to a non-scalar value.`);
      }
      return String(resolved);
    });
  }
  if (Array.isArray(value)) return value.map((item) => resolveValue(item, tokens, stack));
  if (isObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, resolveValue(item, tokens, stack)]),
    );
  }
  return value;
}

function resolveReference(ref: string, tokens: Map<string, Token>, stack: string[]): unknown {
  const from = stack[stack.length - 1];
  const target = tokens.get(ref);
  if (!target) fail(`Broken reference: token "${from}" points to "{${ref}}", which does not exist.`);
  if (stack.includes(ref)) fail(`Circular reference: ${[...stack, ref].join(" -> ")}.`);
  return resolveValue(target.value, tokens, [...stack, ref]);
}

// ---------------------------------------------------------------------------
// Value conversion
// ---------------------------------------------------------------------------

function formatNumber(value: number, decimals: number): string {
  const rounded = Number(value.toFixed(decimals));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function parseNumber(value: unknown, path: string, what: string): number {
  const text = typeof value === "number" ? String(value) : value;
  if (typeof text !== "string" || !/^-?\d+(\.\d+)?$/.test(text.trim())) {
    fail(`Token "${path}": expected a plain number for ${what}, got ${JSON.stringify(value)}.`);
  }
  return Number(text);
}

function toRem(value: unknown, path: string): string {
  const text = typeof value === "string" ? value.trim().replace(/px$/, "") : value;
  const px = parseNumber(text, path, "a px dimension");
  return px === 0 ? "0" : `${formatNumber(px / BASE_FONT_SIZE, 6)}rem`;
}

function toFontWeight(value: unknown, path: string): string {
  const weight = parseNumber(value, path, "a font weight");
  if (!Number.isInteger(weight) || weight < 1 || weight > 1000) {
    fail(`Token "${path}": font weight must be an integer between 1 and 1000, got ${JSON.stringify(value)}.`);
  }
  return String(weight);
}

function toLineHeight(value: unknown, path: string): string {
  if (typeof value === "string" && value.trim().endsWith("px")) return toRem(value, path);
  if (typeof value === "string" && value.trim().endsWith("%")) {
    return formatNumber(parseNumber(value.trim().slice(0, -1), path, "a line height") / 100, 4);
  }
  return formatNumber(parseNumber(value, path, "a line height"), 4);
}

function toFontFamily(value: unknown, path: string): string {
  const families = typeof value === "string" ? value.split(",") : value;
  if (!Array.isArray(families) || families.length === 0 || !families.every((f) => typeof f === "string" && f.trim())) {
    fail(`Token "${path}": expected a non-empty list of font family names, got ${JSON.stringify(value)}.`);
  }
  return families
    .map((family: string) => family.trim().replace(/^["']|["']$/g, ""))
    .map((family) => (GENERIC_FAMILIES.has(family) ? family : `"${family}"`))
    .join(", ");
}

// sRGB <-> OKLab, after https://bottosson.github.io/posts/oklab/
function srgbToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(channel: number): number {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

function rgbToOklch(r: number, g: number, b: number): [number, number, number] {
  const [lr, lg, lb] = [r, g, b].map(srgbToLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const hue = (Math.atan2(bb, a) * 180) / Math.PI;
  return [L, Math.hypot(a, bb), hue < 0 ? hue + 360 : hue];
}

function oklchToRgb(L: number, C: number, H: number): [number, number, number] {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(linearToSrgb) as [number, number, number];
}

function toOklch(value: unknown, path: string): string {
  const match = typeof value === "string" ? /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value.trim()) : null;
  if (!match) fail(`Token "${path}": expected a hex color (#rgb, #rgba, #rrggbb or #rrggbbaa), got ${JSON.stringify(value)}.`);

  let hex = match[1];
  if (hex.length <= 4) hex = [...hex].map((c) => c + c).join("");
  const bytes = [0, 2, 4, 6].slice(0, hex.length / 2).map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [r, g, b] = bytes.map((byte) => byte / 255);

  let [L, C, H] = rgbToOklch(r, g, b);
  const lightness = formatNumber(L * 100, 2);
  const achromatic = C < 0.0002;
  const chroma = achromatic ? "0" : formatNumber(C, 4);
  const hue = achromatic ? "0" : formatNumber(H, 2);

  // The rounded OKLCH must map back to the exact same 8-bit sRGB color.
  [L, C, H] = [Number(lightness) / 100, Number(chroma), Number(hue)];
  const roundTrip = oklchToRgb(L, C, H).map((channel) => Math.round(Math.min(1, Math.max(0, channel)) * 255));
  if (roundTrip.some((byte, i) => byte !== bytes[i])) {
    fail(`Token "${path}": OKLCH conversion of ${value} does not round-trip (got rgb(${roundTrip.join(", ")})).`);
  }

  const alpha = bytes.length === 4 ? ` / ${formatNumber(bytes[3] / 255, 4)}` : "";
  return `oklch(${lightness}% ${chroma} ${hue}${alpha})`;
}

// ---------------------------------------------------------------------------
// Naming
// ---------------------------------------------------------------------------

function kebab(segment: string): string {
  return segment
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function variableName(token: Token, rule: TypeRule): string {
  const segments = token.path.split(".").map(kebab);
  if (rule.dropPrefix && segments.length > 1 && segments[0] === rule.dropPrefix) segments.shift();
  let name = segments.join("-");
  if (rule.dropSuffix && name.endsWith(rule.dropSuffix) && name !== rule.dropSuffix) {
    name = name.slice(0, -rule.dropSuffix.length);
  }
  if (!name) fail(`Token "${token.path}" produces an empty variable name.`);
  return `--${rule.namespace}-${name}`;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

function buildVariables(tokens: Map<string, Token>): CssVar[] {
  const vars: CssVar[] = [];
  const typographies: { token: Token; name: string; value: Record<string, unknown> }[] = [];

  for (const token of tokens.values()) {
    const rule = TYPE_RULES[token.type];
    if (!rule) {
      fail(`Token "${token.path}" (${token.file}) has unknown $type "${token.type}". Supported: ${Object.keys(TYPE_RULES).join(", ")}.`);
    }
    const name = variableName(token, rule);
    const value = resolveValue(token.value, tokens, [token.path]);
    const push = (cssValue: string) => vars.push({ name, value: cssValue, namespace: rule.namespace });

    switch (token.type) {
      case "color": push(toOklch(value, token.path)); break;
      case "fontFamilies": push(toFontFamily(value, token.path)); break;
      case "fontSizes":
      case "borderRadius":
      case "borderWidth": push(toRem(value, token.path)); break;
      case "fontWeights": push(toFontWeight(value, token.path)); break;
      case "typography":
        if (!isObject(value)) fail(`Token "${token.path}": typography value must be an object.`);
        typographies.push({ token, name, value });
        break;
    }
  }

  // Typography is emitted after families so its family can be checked against them.
  const families = new Map(vars.filter((v) => v.namespace === "font").map((v) => [v.value, v.name]));
  for (const { token, name, value } of typographies) {
    const unknown = Object.keys(value).filter((key) => !(TYPOGRAPHY_FIELDS as readonly string[]).includes(key));
    if (unknown.length > 0) {
      fail(`Token "${token.path}": unsupported typography field(s) ${unknown.join(", ")}. Supported: ${TYPOGRAPHY_FIELDS.join(", ")}.`);
    }
    if (value.fontSizes === undefined) fail(`Token "${token.path}": typography is missing fontSizes.`);
    if (value.fontFamilies !== undefined) {
      const family = toFontFamily(value.fontFamilies, token.path);
      if (!families.has(family)) {
        fail(`Token "${token.path}": typography family ${family} has no matching fontFamilies token, so it cannot be applied with a font-* utility.`);
      }
    }

    vars.push({ name, value: toRem(value.fontSizes, token.path), namespace: "text" });
    if (value.lineHeights !== undefined) {
      vars.push({ name: `${name}--line-height`, value: toLineHeight(value.lineHeights, token.path), namespace: "text" });
    }
    if (value.fontWeights !== undefined) {
      vars.push({ name: `${name}--font-weight`, value: toFontWeight(value.fontWeights, token.path), namespace: "text" });
    }
  }

  const seen = new Set<string>();
  for (const v of vars) {
    if (seen.has(v.name)) fail(`Two tokens generate the same variable "${v.name}". Rename one of them in Penpot.`);
    seen.add(v.name);
  }

  // Plain code-point comparison keeps the order independent of the system locale;
  // "--" sub-variables sort right after their base variable.
  return vars.sort((a, b) =>
    NAMESPACE_ORDER.indexOf(a.namespace) - NAMESPACE_ORDER.indexOf(b.namespace) ||
    (a.name < b.name ? -1 : a.name > b.name ? 1 : 0),
  );
}

function render(vars: CssVar[]): string {
  const lines = [
    "/* Generated by scripts/build-tokens.mts from design/globals/*.json. Do not edit. */",
    "",
    "@theme {",
  ];
  let previous: Namespace | undefined;
  for (const v of vars) {
    if (previous && previous !== v.namespace) lines.push("");
    lines.push(`  ${v.name}: ${v.value};`);
    previous = v.namespace;
  }
  lines.push("}", "");
  return lines.join("\n");
}

try {
  const vars = buildVariables(loadTokens());
  writeFileSync(OUTPUT_FILE, render(vars));
  console.log(`tokens: wrote ${vars.length} variables to ${relative(ROOT, OUTPUT_FILE)}`);
} catch (error) {
  if (!(error instanceof TokenError)) throw error;
  console.error(`tokens: ${error.message}`);
  process.exit(1);
}
