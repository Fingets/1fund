import { getAuth } from "@/lib/auth/options";
export const runtime = "nodejs";
function handle(request: Request) {
  if (!process.env.DATABASE_URL || !process.env.BETTER_AUTH_SECRET)
    return Response.json(
      {
        code: "AUTH_NOT_CONFIGURED",
        message: "Sign in is temporarily unavailable",
      },
      { status: 503 },
    );
  return getAuth().handler(request);
}
export const GET = handle;
export const POST = handle;
