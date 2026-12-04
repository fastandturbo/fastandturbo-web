import { spawn } from "node:child_process";
import path from "node:path";
import { NextResponse } from "next/server";
import { buildVideoPackage } from "@/ops/video-factory";
import { createTask, updateTask } from "@/ops/tasks";

function runTts(text: string, outRel: string): Promise<{ ok: boolean; file?: string; error?: string }> {
  return new Promise((resolve) => {
    const script = path.join(process.cwd(), "scripts", "tts.mjs");
    const child = spawn(process.execPath, [script, text, outRel], {
      cwd: process.cwd(),
      env: process.env,
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      resolve({ ok: false, error: "La voz tardó demasiado (timeout 45s)" });
    }, 45000);
    child.stdout.on("data", (d) => {
      out += d.toString();
    });
    child.stderr.on("data", (d) => {
      err += d.toString();
    });
    child.on("close", () => {
      clearTimeout(timer);
      try {
        resolve(JSON.parse(out || err));
      } catch {
        resolve({ ok: false, error: err || out || "TTS failed" });
      }
    });
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const pack = buildVideoPackage({
    reference: body.reference ? String(body.reference) : undefined,
    platform: body.platform,
  });

  const task = createTask({
    agentId: "contenido",
    title: `Vídeo ${pack.platform} · ${pack.reference}`,
    brief: pack.hook,
  });
  updateTask(task.id, { status: "running", attempts: 1 });

  const audioRel = `public/ops-audio/${pack.id}.mp3`;
  const tts = await runTts(pack.voiceText, audioRel);

  if (!tts.ok) {
    updateTask(task.id, {
      status: "blocked",
      result: `Guion listo. Voz pendiente: ${tts.error || "error TTS"}`,
    });
    return NextResponse.json({
      ok: true,
      package: pack,
      audio: null,
      taskId: task.id,
      warning: tts.error || "No se pudo generar voz (guion sí)",
    });
  }

  const result = [
    `Hook: ${pack.hook}`,
    `Script: ${pack.script}`,
    `Audio: ${tts.file}`,
    "CapCut:",
    ...pack.capcutBrief.map((l) => `- ${l}`),
  ].join("\n");

  updateTask(task.id, { status: "done", result });

  return NextResponse.json({
    ok: true,
    package: pack,
    audio: tts.file,
    taskId: task.id,
  });
}
