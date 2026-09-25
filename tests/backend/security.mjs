import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createOTP } from "@better-auth/utils/otp";
import { base32 } from "@better-auth/utils/base32";
import { hashPassword } from "better-auth/crypto";
import { getAuth, identityPool } from "../../lib/auth/options.ts";

export async function runBackendChecks() {
  const pool = identityPool();
  const auth = getAuth();
  let checks = 0;
  async function check(name, fn) {
    await fn();
    console.log(`PASS ${name}`);
    checks++;
  }
  await check(
    "Data API authenticator can SET anon without inheriting it or gaining service access",
    async () => {
      const {
        rows: [permissions],
      } = await pool.query(`select
      pg_has_role('authenticator', 'anon', 'SET') as can_set,
      pg_has_role('authenticator', 'anon', 'USAGE') as inherits,
      pg_has_role('authenticator', 'service_role', 'MEMBER') as privileged,
      has_schema_privilege('authenticator', 'identity', 'USAGE') as identity`);
      assert.equal(permissions.can_set, true);
      assert.equal(permissions.inherits, false);
      assert.equal(permissions.privileged, false);
      assert.equal(permissions.identity, false);
    },
  );
  const emailLinks = [];
  process.env.RESEND_API_KEY = "test-placeholder";
  process.env.EMAIL_FROM = "test@example.test";
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    if (input === "https://api.resend.com/emails") {
      const message = JSON.parse(init.body);
      assert.match(message.html, /<a href="/);
      emailLinks.push(message.text.match(/https?:\/\/\S+/)[0]);
      return Response.json({ id: randomUUID() });
    }
    return originalFetch(input, init);
  };
  const jar = new Map();
  async function request(route, body, cookies = jar) {
    const response = await auth.handler(
      new Request(`http://localhost:3000/api/auth${route}`, {
        method: body ? "POST" : "GET",
        headers: {
          origin: "http://localhost:3000",
          "content-type": "application/json",
          "x-vercel-forwarded-for": `192.0.2.${checks + 1}`,
          cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join("; "),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      }),
    );
    for (const cookie of response.headers.getSetCookie()) {
      const [key, ...value] = cookie.split(";")[0].split("=");
      cookies.set(key, value.join("="));
    }
    let data;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    return { response, data };
  }
  async function actor(
    id,
    work,
    { role = "authenticated", aal = "aal1", sessionId } = {},
  ) {
    const db = await pool.connect();
    try {
      await db.query("begin");
      await db.query(
        role === "anon"
          ? "set local role anon"
          : "set local role authenticated",
      );
      await db.query("select set_config('request.jwt.claims',$1,true)", [
        JSON.stringify({ sub: id, role, aal, session_id: sessionId }),
      ]);
      const result = await work(db);
      await db.query("rollback");
      return result;
    } finally {
      await db.query("rollback");
      db.release();
    }
  }
  async function user(role, overrides = {}) {
    const id = randomUUID();
    await pool.query(
      `insert into identity.identity_user(id,name,email,"emailVerified","createdAt","updatedAt","signupRole","twoFactorEnabled") values($1,$2,$3,true,now(),now(),$4,false)`,
      [
        id,
        role,
        `${id}@example.test`,
        role === "founder" ? "founder" : "supporter",
      ],
    );
    await pool.query(
      "update public.profiles set role=$2, status=$3 where id=$1",
      [id, role, overrides.status || "active"],
    );
    return id;
  }
  try {
    await check("registration cannot mint an administrator", async () => {
      const { response } = await request("/sign-up/email", {
        name: "forged",
        email: "forged@example.test",
        password: "TestPassword123",
        signupRole: "admin",
        mfaVerified: true,
      });
      // The DB whitelist maps unsupported signup roles to supporter; accepting
      // registration must never make the submitted role authoritative.
      if (response.ok)
        assert.equal(
          (
            await pool.query(
              "select role from public.profiles where id = (select id::uuid from identity.identity_user where email='forged@example.test')",
            )
          ).rows[0].role,
          "supporter",
        );
      assert.equal(
        (
          await pool.query(
            "select count(*)::int as n from public.profiles where role='admin'",
          )
        ).rows[0].n,
        0,
      );
    });
    await check("server enforces the password policy", async () => {
      assert.equal(
        (
          await request("/sign-up/email", {
            name: "weak",
            email: "weak@example.test",
            password: "password123",
          })
        ).response.ok,
        false,
      );
    });
    await check("email verification is required before login", async () => {
      const signup = await request("/sign-up/email", {
        name: "Founder",
        email: "founder@example.test",
        password: "TestPassword123",
        signupRole: "founder",
        callbackURL: "/login?confirmed=1",
      });
      assert.equal(signup.response.ok, true, JSON.stringify(signup.data));
      const sentBeforeSignIn = emailLinks.length;
      const unverified = await request("/sign-in/email", {
        email: "founder@example.test",
        password: "TestPassword123",
      });
      assert.equal(unverified.response.ok, false);
      assert.equal(unverified.data?.code, "EMAIL_NOT_VERIFIED");
      // A missed/expired signup email is recoverable: the correct password
      // mails a fresh link that returns to the sign-in page.
      assert.equal(emailLinks.length, sentBeforeSignIn + 1);
      assert.equal(
        new URL(emailLinks.at(-1)).searchParams.get("callbackURL"),
        "/login?confirmed=1",
      );
      // A wrong password never triggers a resend.
      await request("/sign-in/email", {
        email: "founder@example.test",
        password: "WrongPassword123",
      });
      assert.equal(emailLinks.length, sentBeforeSignIn + 1);
      const link = new URL(emailLinks.at(-1));
      const verified = await request(
        `/verify-email?token=${encodeURIComponent(link.searchParams.get("token"))}`,
      );
      assert.equal(verified.response.ok, true, JSON.stringify(verified.data));
      assert.equal(
        (
          await request("/sign-in/email", {
            email: "founder@example.test",
            password: "TestPassword123",
          })
        ).response.ok,
        true,
      );
    });
    const founder = (await request("/get-session")).data.user.id;
    const supporter = await user("supporter");
    const otherFounder = await user("founder");
    const suspended = await user("founder", { status: "suspended" });
    const admin = await user("admin");
    const campaign = randomUUID();
    await pool.query(
      "insert into public.campaigns(id,owner_id,slug,name,short_description,category,funding_goal,deadline,status) values($1,$2,$3,'Test','Test description','technology',100000,now()+interval '10 days','draft')",
      [campaign, founder, `test-${campaign}`],
    );

    await check(
      "private profiles and unpublished campaigns are hidden",
      async () => {
        await assert.rejects(
          actor(supporter, (db) => db.query("select * from public.profiles"), {
            role: "anon",
          }),
        );
        assert.equal(
          (
            await actor(supporter, (db) =>
              db.query("select * from public.profiles where id=$1", [founder]),
            )
          ).rowCount,
          0,
        );
        assert.equal(
          (
            await actor(supporter, (db) =>
              db.query("select * from public.campaigns where id=$1", [
                campaign,
              ]),
            )
          ).rowCount,
          0,
        );
        assert.equal(
          (
            await actor(founder, (db) =>
              db.query("select * from public.campaigns where id=$1", [
                campaign,
              ]),
            )
          ).rowCount,
          1,
        );
      },
    );
    await check(
      "role, status and identity verification cannot be edited by users",
      async () => {
        for (const assignment of [
          "role='admin'",
          "status='active'",
          "identity_verified=true",
        ])
          await assert.rejects(
            actor(founder, (db) =>
              db.query(`update public.profiles set ${assignment} where id=$1`, [
                founder,
              ]),
            ),
          );
      },
    );
    await check(
      "storage RLS preserves owner, role, extension and suspension boundaries",
      async () => {
        const insert = (db, uid, bucket, filename = "file.png") =>
          db.query(
            "insert into storage.objects(bucket_id,name,owner) values($1,$2,$3)",
            [bucket, `${uid}/${filename}`, uid],
          );
        await actor(founder, (db) => insert(db, founder, "campaign-images"));
        await actor(supporter, (db) => insert(db, supporter, "avatars"));
        await assert.rejects(
          actor(otherFounder, (db) => insert(db, founder, "campaign-images")),
        );
        await assert.rejects(
          actor(supporter, (db) => insert(db, supporter, "campaign-images")),
        );
        await assert.rejects(
          actor(suspended, (db) => insert(db, suspended, "avatars")),
        );
        await assert.rejects(
          actor(founder, (db) =>
            insert(db, founder, "campaign-images", "file.html"),
          ),
        );
      },
    );
    await check(
      "forged KYC metadata without a verified private object is rejected",
      async () => {
        await assert.rejects(
          actor(founder, (db) =>
            db.query(
              "insert into public.kyc_documents(profile_id, storage_path, document_type, original_name, mime_type, size_bytes) values($1,$2,'passport','passport.pdf','application/pdf',100)",
              [founder, `${founder}/missing`],
            ),
          ),
        );
        await assert.rejects(
          actor(founder, (db) =>
            db.query(
              "insert into storage.verified_kyc_objects(name,owner,document_type,mime_type,size_bytes) values($1,$2,'passport','application/pdf',100)",
              [`${founder}/forged`, founder],
            ),
          ),
        );
        await assert.rejects(
          actor(founder, async (db) => {
            await db.query(
              'insert into storage.objects(bucket_id,name,owner,metadata) values(\'kyc-documents\',$1,$2,\'{"finalized":true,"documentType":"passport","mimeType":"application/pdf","sizeBytes":100,"originalName":"passport.pdf"}\')',
              [`${founder}/forged`, founder],
            );
            await db.query(
              "insert into public.kyc_documents(profile_id,storage_path,document_type,original_name,mime_type,size_bytes) values($1,$2,'passport','passport.pdf','application/pdf',100)",
              [founder, `${founder}/forged`],
            );
          }),
        );
      },
    );
    await check(
      "verified identity uploads remain private and cannot be overwritten",
      async () => {
        const key = `${founder}/${randomUUID()}`;
        await pool.query(
          "insert into storage.objects(bucket_id,name,owner) values('kyc-documents',$1,$2)",
          [key, founder],
        );
        await pool.query(
          "insert into storage.verified_kyc_objects(name,owner,document_type,mime_type,size_bytes,original_name) values($1,$2,'passport','application/pdf',100,'passport.pdf')",
          [key, founder],
        );
        await actor(founder, async (db) => {
          await db.query(
            "insert into public.kyc_documents(profile_id,storage_path,document_type,original_name,mime_type,size_bytes) values($1,$2,'passport','passport.pdf','application/pdf',100)",
            [founder, key],
          );
          assert.equal(
            (
              await db.query(
                "update storage.objects set metadata='{}' where name=$1 returning id",
                [key],
              )
            ).rowCount,
            0,
          );
          assert.equal(
            (
              await db.query(
                "delete from storage.objects where name=$1 returning id",
                [key],
              )
            ).rowCount,
            0,
          );
        });
        assert.equal(
          (
            await actor(supporter, (db) =>
              db.query("select * from storage.objects where name=$1", [key]),
            )
          ).rowCount,
          0,
        );
      },
    );
    await check(
      "supporters can reserve and cancel; founders and suspended users cannot reserve",
      async () => {
        await pool.query(
          "update public.campaigns set status='active' where id=$1",
          [campaign],
        );
        await actor(supporter, async (db) => {
          const result = await db.query(
            "select * from public.create_reservation($1,100000)",
            [campaign],
          );
          assert.ok(result.rows[0].reservation_id);
          const cancelled = await db.query(
            "select * from public.cancel_reservation($1)",
            [result.rows[0].reservation_id],
          );
          assert.equal(cancelled.rows[0].status, "cancelled");
        });
        await assert.rejects(
          actor(founder, (db) =>
            db.query("select * from public.create_reservation($1,100000)", [
              campaign,
            ]),
          ),
        );
        await assert.rejects(
          actor(suspended, (db) =>
            db.query("select * from public.create_reservation($1,100000)", [
              campaign,
            ]),
          ),
        );
      },
    );
    await check("legacy money writes remain unavailable", async () => {
      const { rows } = await pool.query(
        "select has_table_privilege('authenticated','public.pledges','INSERT') as allowed",
      );
      assert.equal(rows[0].allowed, false);
      const functions = await pool.query(
        "select p.oid::regprocedure::text as name, has_function_privilege('authenticated',p.oid,'EXECUTE') as allowed from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('create_pledge','create_pledge_with_tier','xazna_apply_payment')",
      );
      assert.ok(functions.rowCount);
      for (const row of functions.rows)
        assert.equal(row.allowed, false, row.name);
    });
    await check("auth secrets are inaccessible to API roles", async () => {
      await assert.rejects(
        actor(founder, (db) =>
          db.query("select * from identity.identity_account"),
        ),
      );
      await assert.rejects(
        actor(founder, (db) => db.query("select * from identity.legacy_users")),
      );
      assert.equal(
        (
          await actor(founder, (db) =>
            db.query("select public.is_admin() as allowed"),
          )
        ).rows[0].allowed,
        false,
      );
    });
    await check(
      "MFA enrollment and login elevate only verified server sessions",
      async () => {
        // Promote the verified test founder using the trusted migration connection.
        await pool.query(
          "update public.profiles set role='admin' where id=$1",
          [founder],
        );
        const enabled = await request("/two-factor/enable", {
          password: "TestPassword123",
        });
        assert.equal(enabled.response.ok, true, JSON.stringify(enabled.data));
        const secret = new URL(enabled.data.totpURI).searchParams.get("secret");
        assert.equal(
          (await request("/two-factor/verify-totp", { code: "000000" }))
            .response.ok,
          false,
        );
        const code = await createOTP(
          new TextDecoder().decode(base32.decode(secret)),
          { digits: 6, period: 30 },
        ).totp();
        const verified = await request("/two-factor/verify-totp", { code });
        assert.equal(verified.response.ok, true, JSON.stringify(verified.data));
        let session = (await request("/get-session")).data.session;
        assert.equal(session.mfaVerified, true);
        assert.equal(
          (
            await actor(
              founder,
              (db) => db.query("select public.is_admin() as allowed"),
              { aal: "aal2", sessionId: session.id },
            )
          ).rows[0].allowed,
          true,
        );
        assert.equal(
          (
            await actor(
              admin,
              (db) => db.query("select public.is_admin() as allowed"),
              { aal: "aal2", sessionId: session.id },
            )
          ).rows[0].allowed,
          false,
        );
        await request("/sign-out", {});
        assert.equal(
          (
            await actor(
              founder,
              (db) => db.query("select public.is_admin() as allowed"),
              { aal: "aal2", sessionId: session.id },
            )
          ).rows[0].allowed,
          false,
        );
        const login = await request("/sign-in/email", {
          email: "founder@example.test",
          password: "TestPassword123",
          mfaVerified: true,
        });
        assert.equal(login.data.twoFactorRedirect, true);
        assert.equal((await request("/get-session")).data, null);
        assert.equal(
          (
            await request("/two-factor/verify-backup-code", {
              code: enabled.data.backupCodes[0],
            })
          ).response.ok,
          true,
        );
        session = (await request("/get-session")).data.session;
        assert.equal(session.mfaVerified, true);
      },
    );
    await check(
      "password reset does not confer MFA and revokes existing sessions",
      async () => {
        await request("/request-password-reset", {
          email: "founder@example.test",
          redirectTo: "/auth/reset",
        });
        const link = new URL(emailLinks.at(-1));
        const response = await auth.handler(
          new Request(link, {
            headers: { "x-vercel-forwarded-for": "192.0.2.100" },
          }),
        );
        const destination = new URL(response.headers.get("location"));
        assert.equal(
          (
            await request("/reset-password", {
              token: destination.searchParams.get("token"),
              newPassword: "ReplacementPassword123",
            })
          ).response.ok,
          true,
        );
        assert.equal((await request("/get-session")).data, null);
        const login = await request("/sign-in/email", {
          email: "founder@example.test",
          password: "ReplacementPassword123",
        });
        assert.equal(
          login.data.twoFactorRedirect,
          true,
          JSON.stringify(login.data),
        );
      },
    );
    await check(
      "historical bcrypt passwords remain valid after import",
      async () => {
        const bcrypt = await import("bcryptjs");
        const id = await user("supporter");
        await pool.query(
          `insert into identity.identity_account(id,"accountId","providerId","userId",password,"createdAt","updatedAt") values($1,$2::text,'credential',$2::uuid,$3,now(),now())`,
          [randomUUID(), id, await bcrypt.hash("ImportedPassword123", 10)],
        );
        assert.equal(
          (
            await request(
              "/sign-in/email",
              { email: `${id}@example.test`, password: "ImportedPassword123" },
              new Map(),
            )
          ).response.ok,
          true,
        );
        assert.ok(await hashPassword("TestPassword123"));
      },
    );
    console.log(
      `${checks} backend security checks passed against disposable PostgreSQL.`,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
}
