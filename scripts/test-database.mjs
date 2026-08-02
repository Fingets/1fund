/**
 * Runs the database integration suite against an isolated local Supabase.
 *
 * Safety contract: this runner obtains its URL and keys from `supabase status`
 * after starting the local stack, rejects every non-loopback API URL, resets
 * the local migration chain without application seed data, and stops the stack
 * without preserving test state.
 */

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import process from "node:process";

const rootDir = path.dirname(
  path.dirname(fileURLToPath(new URL(import.meta.url))),
);
const supabaseCli = path.join(
  rootDir,
  "node_modules",
  "supabase",
  "dist",
  "supabase.js",
);
const vitestCli = path.join(rootDir, "node_modules", "vitest", "vitest.mjs");
let stackStarted = false;

function run(
  executable,
  args,
  { capture = false, env = process.env, includeOutputOnFailure = true } = {},
) {
  const result = spawnSync(executable, args, {
    cwd: rootDir,
    encoding: "utf8",
    env,
    stdio: capture ? "pipe" : "inherit",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    const detail =
      capture && includeOutputOnFailure
        ? `\n${result.stdout ?? ""}${result.stderr ?? ""}`
        : "";
    throw new Error(
      `${path.basename(executable)} ${args.join(" ")} failed${detail}`,
    );
  }
  return result.stdout ?? "";
}

function assertLoopback(rawUrl) {
  const url = new URL(rawUrl);
  const allowed = new Set(["127.0.0.1", "localhost", "[::1]"]);
  if (!allowed.has(url.hostname)) {
    throw new Error(
      `Refusing database tests against non-loopback Supabase URL: ${url.origin}`,
    );
  }
}

function prepareLocalFixtureGrants() {
  // Migrations 0001-0027 relied on the hosted project's historical automatic
  // grants. New local stacks default those grants off. Recreate only the ACLs
  // needed for this integration fixture. Conditional browser grants make
  // removing a corrective privacy migration reproduce the original exposure
  // instead of passing because the runner silently restored the fixed ACLs.
  const sql = `
    grant select, insert, update, delete on public.campaigns to service_role;
    grant select, insert, update, delete on public.reward_tiers to service_role;
    grant select, insert, update, delete on public.campaign_updates to service_role;
    grant select, insert, update, delete on public.campaign_milestones to service_role;
    grant select, insert, update, delete on public.team_members to service_role;
    grant insert, update, delete on public.campaigns to authenticated;
    grant insert, update, delete on public.reward_tiers to authenticated;
    grant insert, update, delete on public.campaign_updates to authenticated;
    grant insert, update, delete on public.campaign_milestones to authenticated;
    grant insert, update, delete on public.team_members to authenticated;
    grant select, insert, update, delete on public.campaign_reservations to service_role;
    grant select on public.campaign_reservations to authenticated;
    grant select, insert, delete on public.pledges to service_role;
    grant select on public.xazna_invoices to service_role;
    grant select on public.campaign_interest_stats to service_role;
    grant execute on function public.campaign_interest_rollup() to service_role;
    do $fixture$
    begin
      if exists (
        select 1 from pg_policies
        where schemaname = 'public'
          and tablename = 'profiles'
          and policyname = 'profiles_read'
      ) then
        grant select on public.profiles to anon, authenticated, service_role;
      end if;

      if exists (
        select 1 from pg_policies
        where schemaname = 'public'
          and tablename = 'campaigns'
          and policyname = 'campaigns_read'
      ) then
        grant select on public.campaigns to anon, authenticated;
        grant select on public.reward_tiers to anon, authenticated;
        grant select on public.campaign_updates to anon, authenticated;
        grant select on public.campaign_milestones to anon, authenticated;
        grant select on public.team_members to anon, authenticated;
      end if;
    end
    $fixture$;
  `;
  const result = spawnSync(
    "docker",
    [
      "exec",
      "-i",
      "supabase_db_web",
      "psql",
      "-U",
      "postgres",
      "-d",
      "postgres",
      "-v",
      "ON_ERROR_STOP=1",
      "-q",
    ],
    {
      cwd: rootDir,
      encoding: "utf8",
      input: sql,
      stdio: ["pipe", "pipe", "pipe"],
    },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(
      `Failed to prepare local database fixtures\n${result.stderr}`,
    );
  }
}

try {
  // Capture start output because it prints local development keys. They are
  // disposable loopback credentials, but test logs do not need them.
  run(process.execPath, [supabaseCli, "start"], {
    capture: true,
    includeOutputOnFailure: false,
  });
  stackStarted = true;
  run(process.execPath, [supabaseCli, "db", "reset", "--local", "--no-seed"]);

  const status = JSON.parse(
    run(process.execPath, [supabaseCli, "status", "-o", "json"], {
      capture: true,
    }),
  );
  const apiUrl = status.API_URL;
  const anonKey = status.ANON_KEY;
  const serviceRoleKey = status.SERVICE_ROLE_KEY;
  if (!apiUrl || !anonKey || !serviceRoleKey) {
    throw new Error("Local Supabase status did not return API credentials");
  }
  assertLoopback(apiUrl);
  prepareLocalFixtureGrants();

  run(
    process.execPath,
    [vitestCli, "run", "--config", "vitest.database.config.ts"],
    {
      env: {
        ...process.env,
        SUPABASE_TEST_URL: apiUrl,
        SUPABASE_TEST_ANON_KEY: anonKey,
        SUPABASE_TEST_SERVICE_ROLE_KEY: serviceRoleKey,
      },
    },
  );
} finally {
  if (stackStarted) {
    const stopped = spawnSync(
      process.execPath,
      [supabaseCli, "stop", "--no-backup"],
      {
        cwd: rootDir,
        encoding: "utf8",
        stdio: "inherit",
      },
    );
    if (stopped.status !== 0) process.exitCode = 1;
  }
}
