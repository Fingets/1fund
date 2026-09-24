import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { identityPool } from "../lib/auth/options.ts";

// Fresh development databases only. This seed never truncates existing data.
if (
  process.env.NODE_ENV === "production" ||
  process.env.SEED_DEVELOPMENT !== "true"
)
  throw new Error(
    "Set SEED_DEVELOPMENT=true for an empty development database",
  );
const password = process.env.SEED_PASSWORD || "";
if (
  password.length < 8 ||
  !/[A-Z]/.test(password) ||
  !/[a-z]/.test(password) ||
  !/\d/.test(password)
)
  throw new Error("Set SEED_PASSWORD to a password meeting the policy");
const pool = identityPool();
const db = await pool.connect();
try {
  await db.query("begin");
  if (
    (await db.query("select count(*)::int as n from identity.identity_user"))
      .rows[0].n
  )
    throw new Error("Development seed requires an empty database");
  const ids = {};
  for (const role of ["founder", "supporter", "admin"]) {
    const id = randomUUID();
    ids[role] = id;
    await db.query(
      `insert into identity.identity_user(id,name,email,"emailVerified","createdAt","updatedAt","signupRole","twoFactorEnabled") values($1,$2,$3,true,now(),now(),$4,false)`,
      [
        id,
        `Demo ${role}`,
        `${role}@example.test`,
        role === "founder" ? role : "supporter",
      ],
    );
    await db.query(
      `insert into identity.identity_account(id,"accountId","providerId","userId",password,"createdAt","updatedAt") values($1,$2::text,'credential',$2::uuid,$3,now(),now())`,
      [randomUUID(), id, await hashPassword(password)],
    );
    await db.query("update public.profiles set role=$2 where id=$1", [
      id,
      role,
    ]);
  }
  const projects = JSON.parse(
    await readFile(new URL("../mock/projects.json", import.meta.url), "utf8"),
  );
  for (const project of projects) {
    const id = randomUUID();
    await db.query(
      `insert into public.campaigns(id,owner_id,slug,name,short_description,category,funding_goal,deadline,status,tags)
      values($1,$2,$3,$4,$5,$6,$7,now()+interval '30 days','active',$8)`,
      [
        id,
        ids.founder,
        `demo-${project.id}`,
        project.name,
        project.shortDescription,
        project.category,
        project.fundingGoal,
        JSON.stringify(project.tags),
      ],
    );
    await db.query(
      "insert into public.reward_tiers(campaign_id,name,amount_uzs,description,estimated_delivery) values($1,'Early supporter',$2,'Demo reward',current_date+90)",
      [id, project.minimumContribution],
    );
  }
  await db.query("commit");
  console.log(
    `Seeded ${projects.length} campaigns and founder/supporter/admin@example.test. Admin must enroll MFA. No payments or fabricated reservations were inserted.`,
  );
} catch (error) {
  await db.query("rollback");
  throw error;
} finally {
  db.release();
  await pool.end();
}
