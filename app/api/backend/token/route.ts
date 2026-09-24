import { tokenForHeaders } from "@/lib/auth/tokens";
export const runtime = "nodejs";
export async function GET(request: Request) {
  return Response.json(
    { token: await tokenForHeaders(request.headers) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
