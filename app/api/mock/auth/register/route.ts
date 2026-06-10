import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { name, email, password, role } = await req.json();
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, password required" },
        { status: 400 },
      );
    }
    if (!role || (role !== "founder" && role !== "supporter")) {
      return NextResponse.json(
        { error: "Role must be 'founder' or 'supporter'" },
        { status: 400 },
      );
    }
    const filePath = path.join(process.cwd(), "mock", "users.json");
    const raw = fs.readFileSync(filePath, "utf-8");
    const users = JSON.parse(raw) as any[];
    if (users.some((u) => u.email === email)) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 },
      );
    }
    const id = `u_${Math.random().toString(36).slice(2)}`;
    const user = {
      id,
      name,
      email,
      role: role, // Use the provided role instead of hardcoded "user"
      status: "active",
      createdAt: new Date().toISOString(),
      password,
    };
    const next = [user, ...users];
    fs.writeFileSync(filePath, JSON.stringify(next, null, 2));
    return NextResponse.json({ user });
  } catch (e) {
    return NextResponse.json({ error: "Register failed" }, { status: 500 });
  }
}
