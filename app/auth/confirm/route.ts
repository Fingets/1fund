import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

/**
 * Email-link landing endpoint (Supabase SSR PKCE convention). Serves BOTH
 * signup confirmation and password recovery: the dashboard email templates
 * should link to
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup|recovery
 * verifyOtp() exchanges the token hash for a session cookie, then we route:
 *   - recovery  -> /auth/reset (set a new password with the recovery session)
 *   - signup/…  -> /login?confirmed=1 (login shows a success notice; if the
 *                  session is live its redirect effect sends the user onward)
 * Invalid/expired links land on the same pages with friendly error copy.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next");

  const redirectTo = (path: string) =>
    NextResponse.redirect(new URL(path, origin));

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      // Only follow same-origin relative `next` targets.
      if (next && next.startsWith("/") && !next.startsWith("//")) {
        return redirectTo(next);
      }
      return redirectTo(
        type === "recovery" ? "/auth/reset" : "/login?confirmed=1",
      );
    }
    return redirectTo(
      type === "recovery"
        ? "/auth/reset?error=invalid_link"
        : "/login?error=confirm_failed",
    );
  }

  return redirectTo("/login?error=confirm_failed");
}
