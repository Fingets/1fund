import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

/**
 * Email-link landing endpoint. Serves BOTH signup confirmation and password
 * recovery, and accepts the two shapes a Supabase email link can arrive in:
 *
 *   1. PKCE code  — `?code=<uuid>`, produced by the DEFAULT dashboard template
 *      (`{{ .ConfirmationURL }}`). GoTrue verifies the token itself, then
 *      redirects to `emailRedirectTo` with the code appended. This is the shape
 *      real signups actually use, so it must be handled first.
 *   2. Token hash — `?token_hash={{ .TokenHash }}&type=signup|recovery`, for a
 *      customised template.
 *
 * Both end in a session cookie, then route by `type`:
 *   - recovery  -> /auth/reset (set a new password with the recovery session)
 *   - signup/…  -> /login?confirmed=1 (login shows a success notice; if the
 *                  session is live its redirect effect sends the user onward)
 *
 * `type` rides along because `signUpUser` puts it in `emailRedirectTo`; GoTrue
 * preserves the query string when it appends the code. Absent `type` on a code
 * link means signup — recovery links point at /auth/reset, not here.
 *
 * Invalid, expired, or already-used links land on the same pages with friendly
 * error copy rather than a stack trace.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next");
  // GoTrue reports a refused link by redirecting here with an error, not by
  // omitting the credential — treat that as a failure, not a missing param.
  const gotrueError =
    searchParams.get("error") ?? searchParams.get("error_code");

  const redirectTo = (path: string) =>
    NextResponse.redirect(new URL(path, origin));

  const isRecovery = type === "recovery";
  const failurePath = isRecovery
    ? "/auth/reset?error=invalid_link"
    : "/login?error=confirm_failed";
  const successPath = isRecovery ? "/auth/reset" : "/login?confirmed=1";

  // A token-hash link is only actionable with its `type`; a code link carries
  // its own verification state and does not need one.
  if (gotrueError || !(code || (tokenHash && type))) {
    return redirectTo(failurePath);
  }

  const supabase = await createClient();

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : await supabase.auth.verifyOtp({
        type: type as EmailOtpType,
        token_hash: tokenHash as string,
      });

  if (error) {
    return redirectTo(failurePath);
  }

  // Only follow same-origin relative `next` targets.
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return redirectTo(next);
  }
  return redirectTo(successPath);
}
