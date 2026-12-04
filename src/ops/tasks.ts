import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { AgentId } from "./agents";

export type TaskStatus = "queued" | "running" | "blocked" | "done" | "failed";

export type OpsTask = {
  id: string;
  agentId: AgentId;
  title: string;
  brief: string;
  status: TaskStatus;
  result?: string;
  createdAt: string;
  updatedAt: string;
  attempts: number;
};

const DATA_DIR = path.join(process.cwd(), "data");
const TASKS_FILE = path.join(DATA_DIR, "ops-tasks.json");

function ensure() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(TASKS_FILE)) writeFileSync(TASKS_FILE, "[]", "utf8");
}

function readAll(): OpsTask[] {
  ensure();
  try {
    return JSON.parse(readFileSync(TASKS_FILE, "utf8")) as OpsTask[];
  } catch {
    return [];
  }
}

function writeAll(tasks: OpsTask[]) {
  ensure();
  writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), "utf8");
}

export function listTasks(): OpsTask[] {
  return readAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createTask(input: {
  agentId: AgentId;
  title: string;
  brief: string;
}): OpsTask {
  const now = new Date().toISOString();
  const task: OpsTask = {
    id: randomUUID(),
    agentId: input.agentId,
    title: input.title,
    brief: input.brief,
    status: "queued",
    createdAt: now,
    updatedAt: now,
    attempts: 0,
  };
  const tasks = readAll();
  tasks.push(task);
  writeAll(tasks);
  return task;
}

export function updateTask(
  id: string,
  patch: Partial<Pick<OpsTask, "status" | "result" | "attempts">>,
): OpsTask | null {
  const tasks = readAll();
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx < 0) return null;
  tasks[idx] = {
    ...tasks[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  writeAll(tasks);
  return tasks[idx];
}

/** Pick next unfinished work — never leave half-done tasks idle forever. */
export function claimNextTask(agentId?: AgentId): OpsTask | null {
  const tasks = readAll();
  const candidate =
    tasks.find(
      (t) =>
        (!agentId || t.agentId === agentId) &&
        (t.status === "queued" || t.status === "blocked" || (t.status === "running" && t.attempts < 3)),
    ) ?? null;
  if (!candidate) return null;
  return updateTask(candidate.id, {
    status: "running",
    attempts: candidate.attempts + 1,
  });
}

export function incompleteCount() {
  return readAll().filter((t) => t.status !== "done").length;
}
