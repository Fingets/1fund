import users from "@/mock/users.json";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(users);
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "mock", "users.json");
    const raw = fs.readFileSync(filePath, "utf-8");
    const current = JSON.parse(raw) as typeof users;
    const next = current.filter((u) => u.id !== id);
    fs.writeFileSync(filePath, JSON.stringify(next, null, 2));

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
