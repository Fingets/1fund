import {
  requireSameOrigin,
  StorageError,
  withStorageActor,
} from "@/lib/storage/database";

export const runtime = "nodejs";

async function save(request: Request, operation: "create" | "update") {
  try {
    requireSameOrigin(request);
    const text = await request.text();
    if (new TextEncoder().encode(text).length > 1_000_000)
      throw new StorageError("Project details are too large", 413);
    const payload = JSON.parse(text)?.payload;
    if (!payload || typeof payload !== "object" || Array.isArray(payload))
      throw new StorageError("validation: project details are required");

    // Reuse the upload path's verified-session transaction. It initializes
    // Neon's native JWT helper before binding identity on every connection.
    // The existing guarded RPCs still enforce founder role, ownership,
    // review gates, validation and optimistic concurrency in PostgreSQL.
    const data = await withStorageActor(request, async (db) => {
      const { rows } = await db.query(
        operation === "create"
          ? "select campaign_id, slug, status from public.create_campaign_v1($1::jsonb)"
          : "select campaign_id, slug, updated_at::text as updated_at from public.update_campaign_v1($1::jsonb)",
        [JSON.stringify(payload)],
      );
      // Keep the database's microsecond timestamp. pg's Date conversion would
      // otherwise make a subsequent save falsely look like a stale edit.
      return rows;
    });
    return Response.json(
      { data },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    let status = 500;
    let message = "Project could not be saved";
    if (error instanceof StorageError) {
      status = error.status;
      message = error.message;
    } else if (error instanceof SyntaxError) {
      status = 400;
      message = "validation: invalid project details";
    } else if (error instanceof Error && "code" in error) {
      if (error.code === "P0001" && error.message.startsWith("validation:")) {
        status = 400;
        message = error.message;
      } else if (
        error.code === "P0001" &&
        error.message.startsWith("conflict:")
      ) {
        status = 409;
        message = error.message;
      } else if (
        error.code === "42501" ||
        (error.code === "P0001" && error.message.startsWith("forbidden"))
      ) {
        status = 403;
        message = "You cannot save this project";
      }
    }
    return Response.json(
      { error: { message } },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export function POST(request: Request) {
  return save(request, "create");
}

export function PATCH(request: Request) {
  return save(request, "update");
}
