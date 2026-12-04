#!/usr/bin/env node
/**
 * Renders animated vertical ads (IG/TikTok/Shorts) with ffmpeg + edge-tts.
 *
 * Voice modes:
 *   neural   — soft Spanish neural TTS (default, less robotic rate/pitch + EQ)
 *   recording — use uploaded full voiceover as the audio track (your real voice)
 *
 * Usage:
 *   node scripts/render-ad.mjs --id ID --voiceText "..." --hook "..." \
 *     --ref "724930" --price "280 €" --cta "WhatsApp..." \
 *     --voice es-ES-AlvaroNeural --voiceMode neural
 *   node scripts/render-ad.mjs ... --voiceMode recording --customVoice public/ops-voice/sample.webm
 */
import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  writeFileSync,
  copyFileSync,
  readdirSync,
  createWriteStream,
} from "node:fs";
import path from "node:path";
import https from "node:https";
import http from "node:http";

function arg(name, fallback = "") {
  const i = process.argv.indexOf(`--${name}`);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

const id = arg("id", String(Date.now()));
const voiceText = arg(
  "voiceText",
  "Fast and Turbo. Turbos reconstruidos en Madrid.",
);
const hook = arg("hook", "¿Tu coche pierde potencia?");
const ref = arg("ref", "TURBO");
const price = arg("price", "Consultar");
const cta = arg("cta", "WhatsApp 695 65 57 18");
const voiceName = arg(
  "voice",
  process.env.FAT_TTS_VOICE || "es-ES-AlvaroNeural",
);
const rate = arg("rate", process.env.FAT_TTS_RATE || "-14%");
const pitch = arg("pitch", process.env.FAT_TTS_PITCH || "-3Hz");
const voiceMode = arg("voiceMode", "neural"); // neural | recording
const customVoice = arg("customVoice", "");
const productImage = arg("productImage", "");
const logo = path.resolve("public/logo.png");
const outDir = path.resolve("public/ops-video", id);
const audioPath = path.join(outDir, "voice.mp3");
const productLocal = path.join(outDir, "product.jpg");
const edge = path.join(process.env.HOME || "", ".local/bin/edge-tts");
const font =
  "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";

mkdirSync(outDir, { recursive: true });
mkdirSync(path.resolve("public/ops-audio"), { recursive: true });

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: ["ignore", "pipe", "pipe"],
      ...opts,
    });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("close", (code) => {
      if (code === 0) resolve({ out, err });
      else reject(new Error(err || out || `${cmd} exit ${code}`));
    });
  });
}

function escapeDrawtext(s) {
  return String(s)
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\u2019")
    .replace(/%/g, "\\%")
    .replace(/\n/g, " ");
}

function wrapLines(text, max = 26) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max) {
      if (cur) lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

function findDefaultSample() {
  const dir = path.resolve("public/ops-voice");
  if (!existsSync(dir)) return "";
  const files = readdirSync(dir).filter((f) =>
    /\.(webm|mp3|wav|m4a|ogg|mp4)$/i.test(f),
  );
  const preferred = files.find((f) => f.startsWith("sample."));
  return preferred
    ? path.join(dir, preferred)
    : files[0]
      ? path.join(dir, files[0])
      : "";
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith("https") ? https : http;
    const file = createWriteStream(dest);
    const req = mod.get(url, { timeout: 20000 }, (res) => {
      if (
        res.statusCode &&
        res.statusCode >= 300 &&
        res.statusCode < 400 &&
        res.headers.location
      ) {
        file.close();
        downloadFile(res.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) {
        file.close();
        reject(new Error(`download ${res.statusCode}`));
        return;
      }
      res.pipe(file);
      file.on("finish", () => file.close(() => resolve(dest)));
    });
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("download timeout"));
    });
  });
}

async function fetchProductImage() {
  if (!productImage) return null;
  try {
    await downloadFile(productImage, productLocal);
    return existsSync(productLocal) ? productLocal : null;
  } catch {
    return null;
  }
}

async function probeDuration(file) {
  const probe = await run("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    file,
  ]);
  return Math.max(6, Math.min(60, parseFloat(probe.out.trim()) || 20));
}

async function softenAudio(src, dest) {
  // Mild EQ + compressor + loudnorm → less harsh / less "robot mic"
  await run("ffmpeg", [
    "-y",
    "-i",
    src,
    "-af",
    "highpass=f=70,lowpass=f=11000,acompressor=threshold=-20dB:ratio=2.5:attack=15:release=180:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=11",
    "-ar",
    "44100",
    "-ac",
    "1",
    "-b:a",
    "128k",
    dest,
  ]);
}

async function makeVoice() {
  const samplePath =
    (customVoice && existsSync(customVoice) && customVoice) ||
    findDefaultSample();

  if (samplePath) {
    copyFileSync(
      samplePath,
      path.join(outDir, "voice-sample-ref" + path.extname(samplePath)),
    );
  }

  if (voiceMode === "recording" && samplePath) {
    const raw = path.join(outDir, "voice-raw.mp3");
    await run("ffmpeg", [
      "-y",
      "-i",
      samplePath,
      "-vn",
      "-ar",
      "44100",
      "-ac",
      "1",
      "-b:a",
      "128k",
      raw,
    ]);
    await softenAudio(raw, audioPath);
    return { duration: await probeDuration(audioPath), usedRecording: true };
  }

  // Soften robotic feel: slower rate, lower pitch, short pauses after clauses
  const softened = voiceText
    .replace(/([.!?])\s+/g, "$1 ... ")
    .replace(/;\s+/g, ". ... ")
    .replace(/:\s+/g, ". ")
    .replace(/,\s+/g, ", ")
    .trim();

  const rawTts = path.join(outDir, "voice-tts-raw.mp3");
  // Pass rate/pitch as --flag=value so negative values are not parsed as flags
  await run(edge, [
    "--voice",
    voiceName,
    `--rate=${rate}`,
    `--pitch=${pitch}`,
    "--text",
    softened,
    "--write-media",
    rawTts,
  ]);
  await softenAudio(rawTts, audioPath);
  return { duration: await probeDuration(audioPath), usedRecording: false };
}

async function renderVertical(duration, productPath) {
  const mp4 = path.join(outDir, "instagram-tiktok.mp4");
  const hookLines = wrapLines(hook, 24);
  const brand = escapeDrawtext("Fast and Turbo");
  const info = escapeDrawtext(`Ref ${ref} · ${price}`);
  const ctaText = escapeDrawtext(cta);
  const line1 = escapeDrawtext(hookLines[0] || hook);
  const line2 = escapeDrawtext(hookLines[1] || "");
  const line3 = escapeDrawtext(hookLines[2] || "");
  const ctaStart = Math.max(5, duration - 6);

  const draw = [
    `drawtext=fontfile=${font}:text='${brand}':fontcolor=white:fontsize=58:x=(w-text_w)/2:y=120:alpha='if(lt(t,0.25),0,min(1,(t-0.25)/0.4))'`,
    `drawtext=fontfile=${font}:text='${line1}':fontcolor=white:fontsize=44:x=(w-text_w)/2:y=980:alpha='if(lt(t,0.8),0,min(1,(t-0.8)/0.35))'`,
  ];
  if (line2) {
    draw.push(
      `drawtext=fontfile=${font}:text='${line2}':fontcolor=white:fontsize=44:x=(w-text_w)/2:y=1045:alpha='if(lt(t,1.3),0,min(1,(t-1.3)/0.35))'`,
    );
  }
  if (line3) {
    draw.push(
      `drawtext=fontfile=${font}:text='${line3}':fontcolor=white:fontsize=44:x=(w-text_w)/2:y=1110:alpha='if(lt(t,1.8),0,min(1,(t-1.8)/0.35))'`,
    );
  }
  draw.push(
    `drawtext=fontfile=${font}:text='${info}':fontcolor=0x00E6D2:fontsize=40:x=(w-text_w)/2:y=1220:alpha='if(lt(t,3.5),0,min(1,(t-3.5)/0.4))'`,
  );
  draw.push(
    `drawtext=fontfile=${font}:text='${ctaText}':fontcolor=0xFFD24A:fontsize=40:x=(w-text_w)/2:y=h-220:alpha='if(lt(t,${ctaStart}),0,min(1,(t-${ctaStart})/0.35))'`,
  );

  const bgFilter = `geq=r='16+10*sin(2*PI*X/1080+T)':g='48+16*sin(2*PI*Y/1920+T*0.75)':b='68+20*cos(T+X/160)',${draw.join(",")}`;

  const args = [
    "-y",
    "-f",
    "lavfi",
    "-i",
    `color=c=0x0B1220:s=1080x1920:d=${duration}`,
  ];

  const hasLogo = existsSync(logo);
  const hasProduct = Boolean(productPath && existsSync(productPath));
  let nextIdx = 1;
  const parts = [`[0:v]${bgFilter}[base]`];
  let current = "base";

  if (hasProduct) {
    args.push("-i", productPath);
    const pIdx = nextIdx++;
    parts.push(
      `[${pIdx}:v]scale=720:-1:force_original_aspect_ratio=decrease,format=rgba[prod]`,
    );
    parts.push(
      `[${current}][prod]overlay=(W-w)/2:220+8*sin(2*PI*t/5)[withprod]`,
    );
    current = "withprod";
  }

  if (hasLogo) {
    args.push("-i", logo);
    const lIdx = nextIdx++;
    parts.push(`[${lIdx}:v]scale=180:-1[logo]`);
    parts.push(
      `[${current}][logo]overlay=W-w-48:48[v]`,
    );
    current = "v";
  } else {
    parts.push(`[${current}]null[v]`);
  }

  args.push("-i", audioPath);
  const audioMap = `${nextIdx}:a`;

  args.push(
    "-filter_complex",
    parts.join(";"),
    "-map",
    "[v]",
    "-map",
    audioMap,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-preset",
    "veryfast",
    "-crf",
    "23",
    "-r",
    "30",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-shortest",
    "-movflags",
    "+faststart",
    mp4,
  );

  await run("ffmpeg", args);
  return mp4;
}

async function copyPlatforms() {
  const src = path.join(outDir, "instagram-tiktok.mp4");
  const yt = path.join(outDir, "youtube-shorts.mp4");
  const tt = path.join(outDir, "tiktok.mp4");
  copyFileSync(src, yt);
  copyFileSync(src, tt);
  return { yt, tt };
}

async function main() {
  try {
    const productPath = await fetchProductImage();
    const { duration, usedRecording } = await makeVoice();
    const vertical = await renderVertical(duration, productPath);
    const copies = await copyPlatforms();
    const publicAudio = path.resolve("public/ops-audio", `${id}.mp3`);
    copyFileSync(audioPath, publicAudio);

    const result = {
      ok: true,
      id,
      duration,
      voice: usedRecording ? "recording" : voiceName,
      voiceMode: usedRecording ? "recording" : "neural",
      rate,
      pitch,
      customVoiceUsed: Boolean(
        (customVoice && existsSync(customVoice)) || findDefaultSample(),
      ),
      files: {
        audio: `/ops-audio/${id}.mp3`,
        instagram: `/ops-video/${id}/instagram-tiktok.mp4`,
        tiktok: `/ops-video/${id}/tiktok.mp4`,
        youtube_shorts: `/ops-video/${id}/youtube-shorts.mp4`,
      },
      absolute: {
        vertical,
        ...copies,
        audio: audioPath,
      },
    };
    writeFileSync(
      path.join(outDir, "manifest.json"),
      JSON.stringify(result, null, 2),
    );
    console.log(JSON.stringify(result));
  } catch (error) {
    console.log(
      JSON.stringify({
        ok: false,
        error:
          error instanceof Error
            ? error.message.split("\n").slice(-10).join(" | ")
            : String(error),
      }),
    );
    process.exit(1);
  }
}

main();
