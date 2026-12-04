#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const text = process.argv[2] || "Hola, soy Fast and Turbo.";
const outRel = process.argv[3] || `public/ops-audio/voice-${Date.now()}.mp3`;
const out = path.resolve(outRel);
mkdirSync(path.dirname(out), { recursive: true });

const voice = process.env.FAT_TTS_VOICE || "es-ES-AlvaroNeural";
const rate = process.env.FAT_TTS_RATE || "-14%";
const pitch = process.env.FAT_TTS_PITCH || "-3Hz";
const edge = process.env.HOME + "/.local/bin/edge-tts";

const softened = String(text)
  .replace(/([.!?])\s+/g, "$1 ... ")
  .replace(/,\s+/g, ", ")
  .trim();

const child = spawn(
  edge,
  [
    "--voice",
    voice,
    `--rate=${rate}`,
    `--pitch=${pitch}`,
    "--text",
    softened,
    "--write-media",
    out,
  ],
  { stdio: ["ignore", "pipe", "pipe"] },
);

let err = "";
child.stderr.on("data", (d) => {
  err += d.toString();
});

child.on("close", (code) => {
  if (code !== 0) {
    console.error(JSON.stringify({ ok: false, error: err || `exit ${code}` }));
    process.exit(1);
  }
  writeFileSync(out.replace(/\.mp3$/, ".txt"), text, "utf8");
  console.log(
    JSON.stringify({
      ok: true,
      file: outRel.replace(/^public/, ""),
      path: outRel,
      voice,
      rate,
      pitch,
    }),
  );
});
