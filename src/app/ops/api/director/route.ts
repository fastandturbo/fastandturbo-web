import { NextResponse } from "next/server";
import { runDirectorRound } from "@/ops/director";
import { rejectCrossSiteMutation } from "@/ops/security";

export async function POST(request: Request) {
  const blocked = rejectCrossSiteMutation(request);
  if (blocked) return blocked;

  const body = await request.json().catch(() => ({}));
  const goal = body.goal ? String(body.goal).slice(0, 500) : undefined;
  const result = runDirectorRound({ goal });
  return NextResponse.json(result);
}
