import { NextResponse } from "next/server";
import {
  buildAndSaveReports,
  latestReports,
  listReports,
} from "@/ops/reports";
import { rejectCrossSiteMutation } from "@/ops/security";

export async function GET() {
  const { daily, weekly, all } = latestReports();
  return NextResponse.json({
    ok: true,
    daily,
    weekly,
    reports: all.slice(0, 10),
  });
}

export async function POST(request: Request) {
  const blocked = rejectCrossSiteMutation(request);
  if (blocked) return blocked;

  const body = await request.json().catch(() => ({}));
  if (body.action === "refresh") {
    const { daily, weekly } = buildAndSaveReports();
    return NextResponse.json({ ok: true, daily, weekly });
  }
  return NextResponse.json(
    { ok: false, error: "Acción desconocida" },
    { status: 400 },
  );
}
