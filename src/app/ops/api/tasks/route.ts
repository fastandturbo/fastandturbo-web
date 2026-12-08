import { NextResponse } from "next/server";
import type { AgentId } from "@/ops/agents";
import { AGENTS } from "@/ops/agents";
import { rejectCrossSiteMutation } from "@/ops/security";
import { claimNextTask, createTask, listTasks, updateTask } from "@/ops/tasks";

export async function GET() {
  return NextResponse.json({
    tasks: listTasks(),
    agents: AGENTS,
  });
}

export async function POST(request: Request) {
  const blocked = rejectCrossSiteMutation(request);
  if (blocked) return blocked;

  const body = await request.json().catch(() => ({}));
  const action = String(body.action || "create");

  if (action === "create") {
    const agentId = body.agentId as AgentId;
    if (!AGENTS.some((a) => a.id === agentId)) {
      return NextResponse.json({ error: "Agente inválido" }, { status: 400 });
    }
    const task = createTask({
      agentId,
      title: String(body.title || "Nueva tarea").slice(0, 120),
      brief: String(body.brief || "").slice(0, 2000),
    });
    return NextResponse.json({ task });
  }

  if (action === "claim") {
    const task = claimNextTask(body.agentId);
    return NextResponse.json({ task });
  }

  if (action === "complete") {
    const task = updateTask(String(body.id), {
      status: "done",
      result: String(body.result || "Completada"),
    });
    if (!task) return NextResponse.json({ error: "No encontrada" }, { status: 404 });
    return NextResponse.json({ task });
  }

  if (action === "fail") {
    const task = updateTask(String(body.id), {
      status: "blocked",
      result: String(body.result || "Bloqueada — reintentar"),
    });
    if (!task) return NextResponse.json({ error: "No encontrada" }, { status: 404 });
    return NextResponse.json({ task });
  }

  return NextResponse.json({ error: "Acción desconocida" }, { status: 400 });
}
