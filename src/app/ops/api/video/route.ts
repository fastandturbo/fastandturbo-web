import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { buildVideoPackage } from "@/ops/video-factory";
import { rejectCrossSiteMutation } from "@/ops/security";
import { createTask, updateTask } from "@/ops/tasks";
import { resolveVoicePreset } from "@/ops/voices";

type RenderResult = {
  ok: boolean;
  id?: string;
  duration?: number;
  voice?: string;
  voiceMode?: string;
  files?: {
    audio: string;
    instagram: string;
    tiktok: string;
    youtube_shorts: string;
  };
  error?: string;
};

function findSavedSample(): string | null {
  const dir = path.join(process.cwd(), "public", "ops-voice");
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir).filter((f) =>
    /\.(webm|mp3|wav|m4a|ogg|mp4)$/i.test(f),
  );
  const preferred = files.find((f) => f.startsWith("sample."));
  if (preferred) return path.join(dir, preferred);
  return files[0] ? path.join(dir, files[0]) : null;
}

function runRender(args: string[]): Promise<RenderResult> {
  return new Promise((resolve) => {
    const script = path.join(process.cwd(), "scripts", "render-ad.mjs");
    const child = spawn(process.execPath, [script, ...args], {
      cwd: process.cwd(),
      env: process.env,
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      resolve({ ok: false, error: "El render tardó demasiado (timeout 120s)" });
    }, 120000);
    child.stdout.on("data", (d) => {
      out += d.toString();
    });
    child.stderr.on("data", (d) => {
      err += d.toString();
    });
    child.on("close", () => {
      clearTimeout(timer);
      try {
        const lines = out.trim().split("\n").filter(Boolean);
        const last = lines[lines.length - 1] || err;
        resolve(JSON.parse(last) as RenderResult);
      } catch {
        resolve({ ok: false, error: err || out || "Render failed" });
      }
    });
  });
}

export async function POST(request: Request) {
  const blocked = rejectCrossSiteMutation(request);
  if (blocked) return blocked;

  const body = await request.json().catch(() => ({}));
  const pack = buildVideoPackage({
    reference: body.reference ? String(body.reference) : undefined,
    platform: body.platform,
  });

  const preset = resolveVoicePreset(
    body.voicePreset ? String(body.voicePreset) : undefined,
  );
  const voiceMode =
    body.voiceMode === "recording" ? "recording" : "neural";
  const sample = findSavedSample();

  if (voiceMode === "recording" && !sample) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Para usar tu voz, primero sube o graba una muestra en Ops (botón de voz).",
      },
      { status: 400 },
    );
  }

  const task = createTask({
    agentId: "contenido",
    title: `Vídeo MP4 · ${pack.reference}`,
    brief: pack.hook,
  });
  updateTask(task.id, { status: "running", attempts: 1 });

  const args = [
    "--id",
    pack.id,
    "--voiceText",
    pack.voiceText,
    "--hook",
    pack.hook,
    "--ref",
    pack.reference,
    "--price",
    pack.priceLabel,
    "--cta",
    pack.cta,
    "--voice",
    preset.edgeVoice,
    "--rate",
    preset.rate,
    "--pitch",
    preset.pitch,
    "--voiceMode",
    voiceMode,
  ];
  if (sample) {
    args.push("--customVoice", sample);
  }
  if (pack.imageUrl) {
    args.push("--productImage", pack.imageUrl);
  }

  const rendered = await runRender(args);

  if (!rendered.ok || !rendered.files) {
    updateTask(task.id, {
      status: "blocked",
      result: `Guion listo. Vídeo pendiente: ${rendered.error || "error render"}`,
    });
    return NextResponse.json({
      ok: true,
      package: pack,
      audio: null,
      videos: null,
      taskId: task.id,
      warning: rendered.error || "No se pudo renderizar el MP4 (guion sí)",
      voicePreset: preset.id,
      voiceMode,
    });
  }

  const result = [
    `Hook: ${pack.hook}`,
    `Script: ${pack.script}`,
    `Voz: ${rendered.voice} (${rendered.voiceMode})`,
    `Audio: ${rendered.files.audio}`,
    `IG/Reels: ${rendered.files.instagram}`,
    `TikTok: ${rendered.files.tiktok}`,
    `YouTube Shorts: ${rendered.files.youtube_shorts}`,
    `Duración: ${rendered.duration?.toFixed?.(1) ?? rendered.duration}s`,
  ].join("\n");

  updateTask(task.id, { status: "done", result });

  return NextResponse.json({
    ok: true,
    package: pack,
    audio: rendered.files.audio,
    videos: rendered.files,
    duration: rendered.duration,
    voice: rendered.voice,
    voiceMode: rendered.voiceMode,
    voicePreset: preset.id,
    taskId: task.id,
  });
}
