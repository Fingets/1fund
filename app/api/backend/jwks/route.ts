import { publicKeys } from "@/lib/auth/tokens";
export const runtime = "nodejs";
export async function GET() {
  return Response.json(await publicKeys(), {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
