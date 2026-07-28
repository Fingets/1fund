/**
 * Live end-to-end check of the 0024 image buckets (campaign-images, avatars):
 * owner-folder upload, public-URL serving, foreign-folder rejection,
 * MIME-allowlist rejection, owner delete, and anon list scoping.
 *
 * Run: node --env-file=.env.local scripts/verify-image-buckets.mjs
 * Uses the seeded founder2@example.com account (password123) — dev/demo DB only.
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anonKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY",
  );
  process.exit(1);
}

// 1x1 transparent PNG.
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

let failures = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
};

const supa = createClient(url, anonKey, { auth: { persistSession: false } });
const { data: auth, error: authErr } = await supa.auth.signInWithPassword({
  email: "founder2@example.com",
  password: "password123",
});
check("sign in as seeded founder", !authErr, authErr?.message);
if (authErr) process.exit(1);
const uid = auth.user.id;

for (const bucket of ["campaign-images", "avatars"]) {
  const path = `${uid}/verify-${Date.now()}.png`;

  const { error: upErr } = await supa.storage
    .from(bucket)
    .upload(path, png, { contentType: "image/png" });
  check(`${bucket}: owner-folder upload`, !upErr, upErr?.message);

  const publicUrl = supa.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  const res = await fetch(publicUrl);
  check(`${bucket}: public URL serves`, res.ok, `HTTP ${res.status}`);

  const { error: foreignErr } = await supa.storage
    .from(bucket)
    .upload(`00000000-0000-0000-0000-000000000000/x.png`, png, {
      contentType: "image/png",
    });
  check(`${bucket}: foreign-folder upload rejected`, Boolean(foreignErr));

  const { error: mimeErr } = await supa.storage
    .from(bucket)
    .upload(`${uid}/x.txt`, Buffer.from("nope"), { contentType: "text/plain" });
  check(`${bucket}: disallowed MIME rejected`, Boolean(mimeErr));

  const { error: delErr } = await supa.storage.from(bucket).remove([path]);
  check(`${bucket}: owner delete`, !delErr, delErr?.message);
}

// Anonymous clients must not be able to enumerate anyone's folder (0016-style
// owner-scoped select; public-URL serving bypasses RLS and needs no select).
const anonClient = createClient(url, anonKey, {
  auth: { persistSession: false },
});
const { data: listed } = await anonClient.storage
  .from("campaign-images")
  .list(uid);
check("anon cannot enumerate owner folders", !listed || listed.length === 0);

console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
