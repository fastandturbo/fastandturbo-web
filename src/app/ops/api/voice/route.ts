import {
  existsSync,
  mkdirSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { rejectCrossSiteMutation } from "@/ops/security";
import { VOICE_PRESETS } from "@/ops/voices";

const VOICE_DIR = path.join(process.cwd(), "public", "ops-voice");

function ensureDir() {
  if (!existsSync(VOICE_DIR)) mkdirSync(VOICE_DIR, { recursive: true });
}

function listSamples() {
  ensureDir();
  return readdirSync(VOICE_DIR)
    .filter((f) => /\.(webm|mp3|wav|m4a|ogg|mp4)$/i.test(f))
    .map((f) => ({
      name: f,
      url: `/ops-voice/${f}`,
      isDefault: f.startsWith("sample."),
    }));
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    presets: VOICE_PRESETS,
    samples: listSamples(),
    tip: "Para oír TU voz en el anuncio: graba el guion completo (o súbelo) y elige modo «Mi grabación».",
  });
}

export async function POST(request: Request) {
  const blocked = rejectCrossSiteMutation(request);
  if (blocked) return blocked;

  ensureDir();
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json(
      { ok: false, error: "Envía un formulario con el archivo de voz" },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Falta el archivo (campo file)" },
      { status: 400 },
    );
  }

  if (file.size > 12 * 1024 * 1024) {
    return NextResponse.json(
      { ok: false, error: "Máximo 12 MB por muestra" },
      { status: 400 },
    );
  }

  const orig = file.name || "sample.webm";
  const ext = path.extname(orig).toLowerCase() || ".webm";
  const allowed = new Set([
    ".webm",
    ".mp3",
    ".wav",
    ".m4a",
    ".ogg",
    ".mp4",
  ]);
  if (!allowed.has(ext)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Formatos: webm, mp3, wav, m4a, ogg, mp4",
      },
      { status: 400 },
    );
  }

  // Keep a single default sample.*
  for (const existing of readdirSync(VOICE_DIR)) {
    if (existing.startsWith("sample.")) {
      unlinkSync(path.join(VOICE_DIR, existing));
    }
  }

  const destName = `sample${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  writeFileSync(path.join(VOICE_DIR, destName), buf);

  return NextResponse.json({
    ok: true,
    sample: { name: destName, url: `/ops-voice/${destName}` },
    samples: listSamples(),
    message:
      "Muestra guardada. Elige modo «Mi grabación» al crear el anuncio para usar tu voz real en el MP4.",
  });
}

export async function DELETE(request: Request) {
  const blocked = rejectCrossSiteMutation(request);
  if (blocked) return blocked;

  ensureDir();
  for (const existing of readdirSync(VOICE_DIR)) {
    if (/\.(webm|mp3|wav|m4a|ogg|mp4)$/i.test(existing)) {
      unlinkSync(path.join(VOICE_DIR, existing));
    }
  }
  return NextResponse.json({ ok: true, samples: [] });
}
