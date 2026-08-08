/**
 * One shared answer to "can the public anon client actually reach Supabase?"
 *
 * Public server reads (landing, catalogue, campaign detail, sitemap) render
 * statically/ISR since the Phase 3 caching change, which means they also run
 * at BUILD time. CI builds with a documented dummy env
 * (`https://example.supabase.co` / anon key `dummy` — see
 * .github/workflows/ci.yml and playwright.config.ts), where a real fetch can
 * only fail. Those builds must degrade to empty data, while a real
 * runtime/build with usable env must surface failures loudly (the data
 * functions throw instead of rendering an empty marketplace).
 */
export function hasUsableSupabaseEnv(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  // The CI/e2e dummy contract: placeholder key or example host.
  if (key === "dummy") return false;
  if (url.includes("example.supabase.co") || url.includes("dummy.supabase.co"))
    return false;
  return true;
}
