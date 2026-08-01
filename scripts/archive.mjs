/**
 * Safe source archive generator
 *
 * Produces a distributable source archive that CANNOT contain credentials or
 * local machine state. This exists because hand-zipping the project folder
 * (the previous workflow) swept in `.env.local`, `.git/`, `.vercel/`, and
 * `supabase/.temp/` — see docs/mvp/01-current-project-review.md finding #1.
 *
 * `git archive` only ever sees files tracked at a commit, so untracked and
 * gitignored paths are excluded structurally rather than by an allowlist a
 * human has to remember to maintain. On top of that this script asserts the
 * resulting manifest against an explicit denylist, so the guarantee is
 * verified on every run instead of merely assumed.
 *
 * The manifest is computed with git alone (`ls-tree` + `check-attr`) rather
 * than by unpacking a tarball: bsdtar on Windows treats a `C:/...` path as a
 * remote host and fails, and we do not want archive integrity to depend on
 * which tar implementation happens to be installed.
 *
 * Usage:
 *   node scripts/archive.mjs [--ref <commit-ish>] [--out <dir>] [--allow-dirty]
 *
 * Exit codes: 0 archive written and verified, 1 refused or verification failed.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Paths that must never appear in a distributable archive. Each entry is
 * [regex, why] — the reason is printed on failure so whoever hits this knows
 * what leaked rather than just that something did.
 */
const DENYLIST = [
  [/^\.env$/, "environment file"],
  [/^\.env\.(?!example$)/, "environment file with real values"],
  [/(^|\/)\.env\.local$/, "local environment file"],
  [/^\.git\//, "git metadata"],
  [/^\.vercel\//, "Vercel deployment metadata"],
  [/^\.claude\//, "local agent tooling state"],
  [/(^|\/)\.temp\//, "Supabase CLI temporary state"],
  [/^node_modules\//, "installed dependencies"],
  [/^\.next\//, "build output"],
  [/^test-results\//, "test output"],
  [/^playwright-report\//, "test output"],
  [/^dist\//, "archive output"],
  [/\.pem$/, "private key"],
  [/\.key$/, "private key"],
  [/\.p12$/, "key store"],
  [/\.pfx$/, "key store"],
  [/\.tsbuildinfo$/, "local build cache"],
];

function git(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

function parseArgs(argv) {
  const opts = { ref: "HEAD", out: "dist", allowDirty: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--allow-dirty") opts.allowDirty = true;
    else if (arg === "--ref") opts.ref = argv[(i += 1)];
    else if (arg === "--out") opts.out = argv[(i += 1)];
    else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  if (!opts.ref || !opts.out) {
    console.error("--ref and --out require a value");
    process.exit(1);
  }
  return opts;
}

/**
 * The exact file list `git archive <ref>` will emit: every blob in the tree,
 * minus anything carrying the `export-ignore` attribute.
 *
 * `check-attr` reads .gitattributes from the WORKING TREE while `git archive`
 * reads it from <ref>. Those agree only when the tree is clean, which is why
 * a dirty tree is refused by default — otherwise this check could certify a
 * manifest that differs from what actually ships.
 */
function archiveManifest(ref) {
  const tracked = git(["ls-tree", "-r", "--name-only", ref])
    .split("\n")
    .filter(Boolean);
  if (tracked.length === 0) return [];

  const attrs = execFileSync(
    "git",
    ["check-attr", "--stdin", "export-ignore"],
    {
      encoding: "utf8",
      input: `${tracked.join("\n")}\n`,
      maxBuffer: 64 * 1024 * 1024,
    },
  ).split("\n");

  // Output lines look like: "<path>: export-ignore: set|unset|unspecified".
  // Paths may contain ": " so rebuild the path from everything before the
  // final two colon-separated fields.
  const ignored = new Set();
  for (const line of attrs) {
    if (!line) continue;
    const parts = line.split(": ");
    if (parts.length < 3) continue;
    const value = parts[parts.length - 1];
    if (value === "set") ignored.add(parts.slice(0, -2).join(": "));
  }

  return tracked.filter((path) => !ignored.has(path));
}

function main() {
  const { ref, out, allowDirty } = parseArgs(process.argv.slice(2));

  const status = git(["status", "--porcelain"]).trim();
  const trackedChanges = status
    .split("\n")
    .filter((line) => line && !line.startsWith("??"));
  if (trackedChanges.length > 0 && !allowDirty) {
    console.error(
      "Refusing to archive: tracked files have uncommitted changes.",
    );
    console.error(trackedChanges.join("\n"));
    console.error(
      "\nThe archive is built from a commit, so local edits would be silently",
    );
    console.error(
      "omitted. Commit them, or pass --allow-dirty if that is intended.",
    );
    process.exit(1);
  }

  const sha = git(["rev-parse", "--short", ref]).trim();
  const manifest = archiveManifest(ref);

  const violations = [];
  for (const path of manifest) {
    for (const [pattern, reason] of DENYLIST) {
      if (pattern.test(path)) violations.push({ path, reason });
    }
  }

  if (violations.length > 0) {
    console.error("Refusing to archive: sensitive paths are tracked at", ref);
    for (const { path, reason } of violations) {
      console.error(`  ${path}  (${reason})`);
    }
    console.error(
      "\nUntrack these files and add them to .gitignore, or mark them",
    );
    console.error("export-ignore in .gitattributes.");
    process.exit(1);
  }

  const name = `1fund-${sha}`;
  mkdirSync(out, { recursive: true });
  const target = join(out, `${name}.zip`);

  git(["archive", "--format=zip", `--prefix=${name}/`, "-o", target, ref]);

  const bytes = statSync(target).size;
  console.log(`Archive:  ${target}`);
  console.log(`Ref:      ${ref} (${sha})`);
  console.log(`Entries:  ${manifest.length} files`);
  console.log(`Size:     ${(bytes / 1024 / 1024).toFixed(2)} MiB`);
  console.log(
    `Verified: no path matches any of the ${DENYLIST.length} denied patterns.`,
  );
}

main();
