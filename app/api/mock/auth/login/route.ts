import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password required" },
        { status: 400 },
      );
    }
    const filePath = path.join(process.cwd(), "mock", "users.json");
    const raw = fs.readFileSync(filePath, "utf-8");
    const users = JSON.parse(raw) as any[];
    const user = users.find((u) => u.email === email);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const p = (user as any).password ?? "password";
    if (password !== p) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }
    const token = Buffer.from(`${user.id}:${Date.now()}`).toString("base64");
    return NextResponse.json({ user, token });
  } catch (e) {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
