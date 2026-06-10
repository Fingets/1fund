import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export const runtime = "nodejs";

interface CampaignUpdate {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

interface FounderProject {
  id: string;
  updates?: CampaignUpdate[];
  [key: string]: unknown;
}

const filePath = path.join(process.cwd(), "mock", "founderProjects.json");

function readProjects(): FounderProject[] {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as FounderProject[];
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const project = readProjects().find((p) => p.id === id);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  return NextResponse.json(project.updates ?? []);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { title, body } = await req.json();

    if (
      !title ||
      typeof title !== "string" ||
      !title.trim() ||
      !body ||
      typeof body !== "string" ||
      !body.trim()
    ) {
      return NextResponse.json(
        { error: "Title and body are required" },
        { status: 400 },
      );
    }

    const projects = readProjects();
    const project = projects.find((p) => p.id === id);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const update: CampaignUpdate = {
      id: crypto.randomUUID(),
      title: title.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    };

    // Newest first
    project.updates = [update, ...(project.updates ?? [])];
    fs.writeFileSync(filePath, JSON.stringify(projects, null, 2) + "\n");

    return NextResponse.json(project.updates, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to post update" },
      { status: 500 },
    );
  }
}
