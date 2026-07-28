/**
 * Message catalog validator
 *
 * Checks every non-English locale against the English source of truth:
 *  - file set and leaf-key parity (missing / extra keys)
 *  - ICU syntax validity (real parse, not regex)
 *  - ICU argument/tag name parity with the EN message
 *  - straight apostrophe directly before { or } (ICU escape hazard)
 *
 * Usage: node scripts/check-messages.mjs   (exit 1 on any problem)
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, TYPE } from "@formatjs/icu-messageformat-parser";

const MESSAGES_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "messages",
);
const REFERENCE_LOCALE = "en";
const LOCALES = ["uz", "ru"];

/** keys whose values are intentionally identical across locales */
const PARITY_EXEMPT_VALUES = new Set([
  "common:languages.en",
  "common:languages.uz",
  "common:languages.ru",
]);

function leaves(obj, prefix = "") {
  const out = new Map();
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out.set(path, value);
    else if (value && typeof value === "object") {
      for (const [p, v] of leaves(value, path)) out.set(p, v);
    }
  }
  return out;
}

function collectIcuNames(ast, args = new Set(), tags = new Set()) {
  for (const el of ast) {
    switch (el.type) {
      case TYPE.argument:
      case TYPE.number:
      case TYPE.date:
      case TYPE.time:
        args.add(el.value);
        break;
      case TYPE.plural:
      case TYPE.select:
        args.add(el.value);
        for (const opt of Object.values(el.options))
          collectIcuNames(opt.value, args, tags);
        break;
      case TYPE.tag:
        tags.add(el.value);
        collectIcuNames(el.children, args, tags);
        break;
      default:
        break;
    }
  }
  return { args, tags };
}

function loadLocale(locale) {
  const dir = join(MESSAGES_DIR, locale);
  const catalog = new Map(); // "fragment:leaf.path" -> message
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const fragment = file.replace(/\.json$/, "");
    const content = JSON.parse(readFileSync(join(dir, file), "utf8"));
    for (const [path, value] of leaves(content))
      catalog.set(`${fragment}:${path}`, value);
  }
  return catalog;
}

const problems = [];
const reference = loadLocale(REFERENCE_LOCALE);

// EN itself must parse
for (const [key, message] of reference) {
  try {
    parse(message);
  } catch (error) {
    problems.push(`[en] ${key}: ICU parse error — ${error.message}`);
  }
}

for (const locale of LOCALES) {
  const catalog = loadLocale(locale);

  for (const key of reference.keys()) {
    if (!catalog.has(key)) problems.push(`[${locale}] missing key: ${key}`);
  }
  for (const key of catalog.keys()) {
    if (!reference.has(key))
      problems.push(`[${locale}] extra key (not in en): ${key}`);
  }

  for (const [key, message] of catalog) {
    if (!reference.has(key)) continue;

    if (/'[{}]/.test(message)) {
      problems.push(
        `[${locale}] ${key}: straight apostrophe before { or } (ICU escape hazard)`,
      );
    }

    let ast;
    try {
      ast = parse(message);
    } catch (error) {
      problems.push(`[${locale}] ${key}: ICU parse error — ${error.message}`);
      continue;
    }

    const ours = collectIcuNames(ast);
    const theirs = collectIcuNames(parse(reference.get(key)));
    for (const arg of theirs.args) {
      if (!ours.args.has(arg))
        problems.push(`[${locale}] ${key}: missing ICU argument {${arg}}`);
    }
    for (const arg of ours.args) {
      if (!theirs.args.has(arg))
        problems.push(
          `[${locale}] ${key}: unknown ICU argument {${arg}} (not in en)`,
        );
    }
    for (const tag of theirs.tags) {
      if (!ours.tags.has(tag))
        problems.push(`[${locale}] ${key}: missing rich-text tag <${tag}>`);
    }
  }

  // language names render in their own language — must match EN values exactly
  for (const key of PARITY_EXEMPT_VALUES) {
    if (catalog.has(key) && catalog.get(key) !== reference.get(key)) {
      problems.push(
        `[${locale}] ${key}: language names must be identical to en ("${reference.get(key)}")`,
      );
    }
  }
}

if (problems.length > 0) {
  console.error(
    `Message catalog check FAILED — ${problems.length} problem(s):\n`,
  );
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log(
  `Message catalog check passed: ${reference.size} en keys, locales [${LOCALES.join(", ")}] in full parity.`,
);
