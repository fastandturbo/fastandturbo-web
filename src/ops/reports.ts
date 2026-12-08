import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { AGENTS, getAgent } from "./agents";
import { listTasks, type OpsTask } from "./tasks";

export type OpsReport = {
  id: string;
  kind: "daily" | "weekly";
  createdAt: string;
  title: string;
  summary: string;
  bullets: string[];
  openTasks: number;
  doneLast24h: number;
  byAgent: { agentId: string; name: string; open: number; done: number }[];
};

const DATA_DIR = path.join(process.cwd(), "data");
const REPORTS_FILE = path.join(DATA_DIR, "ops-reports.json");

function ensure() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(REPORTS_FILE)) writeFileSync(REPORTS_FILE, "[]", "utf8");
}

function readAll(): OpsReport[] {
  ensure();
  try {
    return JSON.parse(readFileSync(REPORTS_FILE, "utf8")) as OpsReport[];
  } catch {
    return [];
  }
}

function writeAll(reports: OpsReport[]) {
  ensure();
  writeFileSync(REPORTS_FILE, JSON.stringify(reports, null, 2), "utf8");
}

function hoursAgo(iso: string, hours: number) {
  return Date.now() - new Date(iso).getTime() <= hours * 3600 * 1000;
}

function agentStats(tasks: OpsTask[]) {
  return AGENTS.filter((a) => a.id !== "director").map((a) => {
    const mine = tasks.filter((t) => t.agentId === a.id);
    return {
      agentId: a.id,
      name: a.name,
      open: mine.filter((t) => t.status !== "done").length,
      done: mine.filter((t) => t.status === "done").length,
    };
  });
}

export function buildDailyReport(tasks = listTasks()): OpsReport {
  const open = tasks.filter((t) => t.status !== "done");
  const done24 = tasks.filter(
    (t) => t.status === "done" && hoursAgo(t.updatedAt || t.createdAt, 24),
  );
  const blocked = tasks.filter((t) => t.status === "blocked");
  const contenido = done24.find((t) => t.agentId === "contenido");
  const stock = done24.find((t) => t.agentId === "stock");

  const bullets = [
    `${done24.length} tareas cerradas en las últimas 24 h`,
    `${open.length} tareas abiertas ahora`,
    blocked.length
      ? `${blocked.length} bloqueadas (revisar)`
      : "Sin tareas bloqueadas",
    stock
      ? `Stock (borrador): ${stock.title}`
      : "Stock: aún sin ronda hoy — pulsa Director",
    contenido
      ? `Contenido: ${contenido.title}`
      : "Contenido: puedes generar MP4 con el botón amarillo",
    "Supabase: pendiente (solo lectura en fase siguiente)",
  ];

  return {
    id: `daily-${Date.now()}`,
    kind: "daily",
    createdAt: new Date().toISOString(),
    title: "Informe diario · Fast and Turbo Ops",
    summary:
      "Resumen corto de la sala: qué se hizo, qué falta y alertas. Modo prueba — solo panel.",
    bullets,
    openTasks: open.length,
    doneLast24h: done24.length,
    byAgent: agentStats(tasks),
  };
}

export function buildWeeklyReport(tasks = listTasks()): OpsReport {
  const week = tasks.filter((t) => hoursAgo(t.createdAt, 24 * 7));
  const done = week.filter((t) => t.status === "done");
  const open = tasks.filter((t) => t.status !== "done");
  const topAgents = agentStats(tasks)
    .filter((a) => a.done > 0)
    .sort((a, b) => b.done - a.done)
    .slice(0, 3);

  const bullets = [
    `${week.length} tareas creadas esta semana · ${done.length} cerradas`,
    `${open.length} abiertas a día de hoy`,
    topAgents.length
      ? `Más activos: ${topAgents.map((a) => `${a.name} (${a.done})`).join(", ")}`
      : "Aún poca actividad — lanza una ronda del Director",
    "Repetir: anuncios con WhatsApp 695 65 57 18 y ref + precio visibles",
    "Próximo paso recomendado: conectar Stock a Supabase (solo lectura)",
    "WhatsApp automático y panel oficina: después de validar esta prueba",
  ];

  return {
    id: `weekly-${Date.now()}`,
    kind: "weekly",
    createdAt: new Date().toISOString(),
    title: "Informe semanal · Fast and Turbo Ops",
    summary:
      "Vista de la semana: volumen, agentes que más aportan y recomendaciones. Solo panel (prueba).",
    bullets,
    openTasks: open.length,
    doneLast24h: done.length,
    byAgent: agentStats(tasks),
  };
}

export function buildAndSaveReports() {
  const daily = buildDailyReport();
  const weekly = buildWeeklyReport();
  const all = readAll();
  // Keep last ~30 reports
  const next = [daily, weekly, ...all].slice(0, 30);
  writeAll(next);
  return { daily, weekly };
}

export function listReports() {
  return readAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function latestReports() {
  const all = listReports();
  const daily = all.find((r) => r.kind === "daily") ?? buildDailyReport();
  const weekly = all.find((r) => r.kind === "weekly") ?? buildWeeklyReport();
  return { daily, weekly, all };
}

export function describeTaskAgent(task: OpsTask) {
  return getAgent(task.agentId)?.name ?? task.agentId;
}
