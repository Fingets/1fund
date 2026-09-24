import { Pool } from "pg";
import { randomUUID } from "node:crypto";

// Run once against a fresh, migrated target. Never alters the source database.
// Existing sessions, pending email links and MFA secrets are not portable.
if (
  process.env.IMPORT_LEGACY_DATA !== "1" ||
  !process.env.LEGACY_DATABASE_URL ||
  !process.env.DATABASE_URL
)
  throw new Error(
    "Set LEGACY_DATABASE_URL, DATABASE_URL and IMPORT_LEGACY_DATA=1 in a private environment file",
  );
if (process.env.LEGACY_DATABASE_URL === process.env.DATABASE_URL)
  throw new Error("Source and target must differ");
const source = new Pool({
  connectionString: process.env.LEGACY_DATABASE_URL,
  max: 1,
});
const target = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const src = await source.connect();
const dst = await target.connect();
const quoted = (value) => '"' + value.replaceAll('"', '""') + '"';
try {
  await src.query("begin isolation level repeatable read read only");
  await dst.query("begin");
  const existing = await dst.query(
    "select count(*)::int as n from identity.identity_user",
  );
  if (existing.rows[0].n)
    throw new Error(
      "Target contains accounts; import requires an empty target",
    );
  const users = await src.query(
    "select id, email, encrypted_password, email_confirmed_at, created_at, raw_user_meta_data from auth.users order by created_at",
  );
  for (const user of users.rows) {
    if (!user.email)
      throw new Error(
        "Source includes an account without email; manual mapping required",
      );
    if (user.encrypted_password && !/^\$2[aby]\$/.test(user.encrypted_password))
      throw new Error(
        "Unrecognized source password hash; manual migration required",
      );
    const role =
      user.raw_user_meta_data?.role === "founder" ? "founder" : "supporter";
    await dst.query(
      `insert into identity.identity_user(id,name,email,"emailVerified","createdAt","updatedAt","signupRole","twoFactorEnabled") values($1,$2,$3,$4,$5,now(),$6,false)`,
      [
        user.id,
        user.raw_user_meta_data?.name || user.email.split("@")[0],
        user.email,
        Boolean(user.email_confirmed_at),
        user.created_at,
        role,
      ],
    );
    if (user.encrypted_password)
      await dst.query(
        `insert into identity.identity_account(id,"accountId","providerId","userId",password,"createdAt","updatedAt") values($1,$2::text,'credential',$2::uuid,$3,now(),now())`,
        [randomUUID(), user.id, user.encrypted_password],
      );
  }
  const tables = (
    await src.query("select tablename from pg_tables where schemaname='public'")
  ).rows.map((r) => r.tablename);
  const foreignKeys = (
    await src.query(`select child.relname as child, parent.relname as parent from pg_constraint c
    join pg_class child on child.oid=c.conrelid join pg_namespace ns on ns.oid=child.relnamespace
    join pg_class parent on parent.oid=c.confrelid join pg_namespace pns on pns.oid=parent.relnamespace
    where c.contype='f' and ns.nspname='public' and pns.nspname='public' and child.oid<>parent.oid`)
  ).rows;
  const pending = new Set(tables),
    ordered = [];
  while (pending.size) {
    const next = [...pending].find(
      (t) => !foreignKeys.some((f) => f.child === t && pending.has(f.parent)),
    );
    if (!next)
      throw new Error("Cyclic foreign keys require a reviewed import order");
    pending.delete(next);
    ordered.push(next);
  }
  // Restored rows already contain their derived totals, audit history and
  // timestamps. Suppress application triggers only inside this import
  // transaction; foreign-key constraints remain enabled. Rollback restores
  // the trigger state if any row fails.
  for (const table of ordered)
    await dst.query(`alter table public.${quoted(table)} disable trigger user`);
  for (const table of ordered) {
    const columns = (
      await src.query(
        "select column_name, data_type from information_schema.columns where table_schema='public' and table_name=$1 and is_generated='NEVER' order by ordinal_position",
        [table],
      )
    ).rows;
    const rows = (await src.query(`select * from public.${quoted(table)}`))
      .rows;
    const targetCount = (
      await dst.query(`select count(*)::int as n from public.${quoted(table)}`)
    ).rows[0].n;
    if (targetCount && !["profiles", "platform_settings"].includes(table))
      throw new Error(`Target ${table} is not empty`);
    for (const row of rows) {
      const keys = columns.map((c) => c.column_name);
      const values = columns.map((c) =>
        row[c.column_name] != null && ["json", "jsonb"].includes(c.data_type)
          ? JSON.stringify(row[c.column_name])
          : row[c.column_name],
      );
      const conflict =
        table === "profiles"
          ? "id"
          : table === "platform_settings"
            ? "key"
            : null;
      await dst.query(
        `insert into public.${quoted(table)} (${keys.map(quoted).join(",")}) values(${keys.map((_, i) => `$${i + 1}`).join(",")})${
          conflict
            ? ` on conflict (${quoted(conflict)}) do update set ${keys
                .filter((k) => k !== conflict)
                .map((k) => `${quoted(k)}=excluded.${quoted(k)}`)
                .join(",")}`
            : ""
        }`,
        values,
      );
    }
    console.log(`Copied ${rows.length} rows: ${table}`);
  }
  for (const table of ordered)
    await dst.query(`alter table public.${quoted(table)} enable trigger user`);
  // All administrators must enroll and verify MFA before DB privileges work.
  await dst.query("commit");
  await src.query("rollback");
  console.log(
    `Imported ${users.rowCount} accounts. Next: migrate media, enroll administrators and validate staging. No sessions were copied.`,
  );
} catch (error) {
  await dst.query("rollback");
  await src.query("rollback");
  throw error;
} finally {
  src.release();
  dst.release();
  await source.end();
  await target.end();
}
