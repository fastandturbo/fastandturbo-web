import { WORKER_AGENT_IDS, type AgentId } from "./agents";
import {
  createTask,
  incompleteCount,
  listTasks,
  updateTask,
  type OpsTask,
} from "./tasks";
import { runWorkerDraft } from "./workers";
import { buildAndSaveReports, type OpsReport } from "./reports";

export type DirectorRunResult = {
  ok: true;
  goal: string;
  directorTask: OpsTask;
  assigned: OpsTask[];
  reports: { daily: OpsReport; weekly: OpsReport };
  openBefore: number;
  openAfter: number;
};

export function runDirectorRound(input?: {
  goal?: string;
}): DirectorRunResult {
  const goal =
    (input?.goal || "").trim() ||
    "Plan del día Fast and Turbo: stock a empujar, 1 anuncio, SEO corto, plantillas WhatsApp y cierre Analista.";

  const openBefore = incompleteCount();

  const directorTask = createTask({
    agentId: "director",
    title: "Ronda del Director (prueba)",
    brief: goal,
  });
  updateTask(directorTask.id, { status: "running", attempts: 1 });

  const assigned: OpsTask[] = [];

  for (const agentId of WORKER_AGENT_IDS) {
    const draft = runWorkerDraft(agentId, goal);
    const task = createTask({
      agentId,
      title: draft.title,
      brief: draft.brief,
    });
    updateTask(task.id, {
      status: draft.status,
      result: draft.result,
      attempts: 1,
    });
    const updated = listTasks().find((t) => t.id === task.id)!;
    assigned.push(updated);
  }

  const summary = [
    `Objetivo: ${goal}`,
    "",
    "Reparto:",
    ...assigned.map(
      (t) => `- ${t.agentId}: ${t.title} → ${t.status.toUpperCase()}`,
    ),
    "",
    `Tareas abiertas antes: ${openBefore}`,
    `Tareas abiertas ahora: ${incompleteCount()}`,
    "",
    "Informes diario y semanal actualizados en el panel.",
  ].join("\n");

  updateTask(directorTask.id, { status: "done", result: summary });
  const directorDone = listTasks().find((t) => t.id === directorTask.id)!;

  const reports = buildAndSaveReports();

  return {
    ok: true,
    goal,
    directorTask: directorDone,
    assigned,
    reports,
    openBefore,
    openAfter: incompleteCount(),
  };
}

export function lastDirectorRuns(limit = 5): OpsTask[] {
  return listTasks()
    .filter((t) => t.agentId === ("director" as AgentId))
    .slice(0, limit);
}
