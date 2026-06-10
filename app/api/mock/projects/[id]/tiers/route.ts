import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

interface RewardTier {
  id: string;
  name: string;
  amountUZS: number;
  description: string;
  estimatedDelivery: string;
  quantityLimit?: number;
  slotsLeft?: number;
}

interface FounderProject {
  id: string;
  rewardTiers?: RewardTier[];
  [key: string]: unknown;
}

const filePath = path.join(process.cwd(), "mock", "founderProjects.json");

function readProjects(): FounderProject[] {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as FounderProject[];
}

function isValidTier(value: unknown): value is RewardTier {
  if (typeof value !== "object" || value === null) return false;
  const tier = value as Record<string, unknown>;
  return (
    typeof tier.id === "string" &&
    tier.id.length > 0 &&
    typeof tier.name === "string" &&
    tier.name.trim().length > 0 &&
    typeof tier.amountUZS === "number" &&
    Number.isInteger(tier.amountUZS) &&
    tier.amountUZS > 0 &&
    typeof tier.description === "string" &&
    tier.description.trim().length > 0 &&
    typeof tier.estimatedDelivery === "string" &&
    tier.estimatedDelivery.length > 0 &&
    (tier.quantityLimit === undefined ||
      (typeof tier.quantityLimit === "number" &&
        Number.isInteger(tier.quantityLimit) &&
        tier.quantityLimit > 0)) &&
    (tier.slotsLeft === undefined ||
      (typeof tier.slotsLeft === "number" &&
        Number.isInteger(tier.slotsLeft) &&
        tier.slotsLeft >= 0))
  );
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
  return NextResponse.json(project.rewardTiers ?? []);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (!Array.isArray(body) || !body.every(isValidTier)) {
      return NextResponse.json(
        { error: "Invalid reward tiers payload" },
        { status: 400 },
      );
    }

    const projects = readProjects();
    const project = projects.find((p) => p.id === id);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    project.rewardTiers = body;
    fs.writeFileSync(filePath, JSON.stringify(projects, null, 2) + "\n");

    return NextResponse.json(project.rewardTiers);
  } catch {
    return NextResponse.json(
      { error: "Failed to save reward tiers" },
      { status: 500 },
    );
  }
}
