"use client";

import { useEffect, useRef, useState } from "react";
import { AGENTS, type AgentId } from "@/ops/agents";
import { VOICE_PRESETS } from "@/ops/voices";

type Task = {
  id: string;
  agentId: AgentId;
  title: string;
  brief: string;
  status: string;
  result?: string;
  createdAt: string;
  attempts: number;
};

type VideoPack = {
  reference: string;
  hook: string;
  script: string;
  capcutBrief: string[];
  cta: string;
  platform: string;
  priceLabel?: string;
};

type VideoFiles = {
  audio: string;
  instagram: string;
  tiktok: string;
  youtube_shorts: string;
};

type VoiceSample = { name: string; url: string; isDefault?: boolean };

type OpsReport = {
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

export function OpsDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pack, setPack] = useState<VideoPack | null>(null);
  const [audio, setAudio] = useState<string | null>(null);
  const [videos, setVideos] = useState<VideoFiles | null>(null);
  const [agentId, setAgentId] = useState<AgentId>("contenido");
  const [title, setTitle] = useState("Preparar anuncio del día");
  const [brief, setBrief] = useState(
    "Turbo en stock con buen margen · WhatsApp CTA",
  );
  const [directorGoal, setDirectorGoal] = useState(
    "Plan del día: priorizar stock local, 1 anuncio, SEO corto y plantillas WhatsApp",
  );
  const [ready, setReady] = useState(false);
  const [voicePreset, setVoicePreset] = useState("alvaro-suave");
  const [voiceMode, setVoiceMode] = useState<"neural" | "recording">(
    "neural",
  );
  const [samples, setSamples] = useState<VoiceSample[]>([]);
  const [recording, setRecording] = useState(false);
  const [daily, setDaily] = useState<OpsReport | null>(null);
  const [weekly, setWeekly] = useState<OpsReport | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function refresh() {
    const res = await fetch("/ops/api/tasks", { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo leer la cola");
    const data = await res.json();
    setTasks(data.tasks || []);
  }

  async function refreshVoice() {
    const res = await fetch("/ops/api/voice", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setSamples(data.samples || []);
  }

  async function refreshReports() {
    const res = await fetch("/ops/api/reports", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (data.daily) setDaily(data.daily);
    if (data.weekly) setWeekly(data.weekly);
  }

  useEffect(() => {
    setReady(true);
    void refresh().catch((err: Error) => {
      setMessage(`Error al cargar: ${err.message}`);
    });
    void refreshVoice();
    void refreshReports();
  }, []);

  async function enqueue() {
    setLoading(true);
    setMessage("Guardando tarea…");
    try {
      const res = await fetch("/ops/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", agentId, title, brief }),
      });
      if (!res.ok) throw new Error("No se pudo encolar");
      await refresh();
      setMessage("Tarea en cola. El sistema no la deja a medias.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Error al encolar");
    } finally {
      setLoading(false);
    }
  }

  async function runDirector() {
    setLoading(true);
    setMessage("El Director reparte trabajo a todo el equipo…");
    try {
      const res = await fetch("/ops/api/director", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal: directorGoal }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) {
        throw new Error(data.error || "El Director no pudo completar la ronda");
      }
      await refresh();
      if (data.reports?.daily) setDaily(data.reports.daily);
      if (data.reports?.weekly) setWeekly(data.reports.weekly);
      setMessage(
        `Ronda lista: ${data.assigned?.length ?? 0} tareas repartidas. Mira la cola e Informes abajo.`,
      );
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Error del Director");
    } finally {
      setLoading(false);
    }
  }

  async function rebuildReports() {
    setLoading(true);
    try {
      const res = await fetch("/ops/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refresh" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo refrescar");
      if (data.daily) setDaily(data.daily);
      if (data.weekly) setWeekly(data.weekly);
      setMessage("Informes actualizados en el panel.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Error informes");
    } finally {
      setLoading(false);
    }
  }

  async function uploadVoiceFile(file: File) {
    setLoading(true);
    setMessage("Subiendo tu voz…");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/ops/api/voice", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || data.ok === false) {
        throw new Error(data.error || "No se pudo subir");
      }
      setSamples(data.samples || []);
      setVoiceMode("recording");
      setMessage(
        data.message ||
          "Voz guardada. Elige «Mi grabación» y crea el anuncio.",
      );
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Error al subir voz");
    } finally {
      setLoading(false);
    }
  }

  async function startMic() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mime });
        const file = new File([blob], "sample.webm", { type: mime });
        void uploadVoiceFile(file);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setMessage(
        "Grabando… lee el guion con naturalidad (pausa al final). Pulsa «Parar».",
      );
    } catch {
      setMessage(
        "No se pudo abrir el micrófono. Sube un MP3/WAV de tu voz en su lugar.",
      );
    }
  }

  function stopMic() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }

  async function clearVoice() {
    setLoading(true);
    try {
      await fetch("/ops/api/voice", { method: "DELETE" });
      setSamples([]);
      setVoiceMode("neural");
      setMessage("Muestra de voz borrada. Volvemos a voz neural suave.");
    } finally {
      setLoading(false);
    }
  }

  async function makeVideo() {
    setLoading(true);
    setMessage(
      voiceMode === "recording"
        ? "Montando vídeo con TU voz… (20–40 s)"
        : "Generando guion + voz suave + MP4… (20–40 s)",
    );
    setPack(null);
    setAudio(null);
    setVideos(null);
    try {
      const res = await fetch("/ops/api/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "instagram",
          voicePreset,
          voiceMode,
        }),
      });
      const raw = await res.text();
      let data: {
        ok?: boolean;
        package?: VideoPack;
        audio?: string | null;
        videos?: VideoFiles | null;
        warning?: string;
        error?: string;
        voice?: string;
        duration?: number;
      } = {};
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(raw || `Error del servidor (${res.status})`);
      }
      if (!res.ok || data.ok === false) {
        throw new Error(data.error || `Error ${res.status}`);
      }
      if (data.package) setPack(data.package);
      if (data.audio) setAudio(data.audio);
      if (data.videos) setVideos(data.videos);
      await refresh();
      if (data.warning) {
        setMessage(`Guion listo. Vídeo: ${data.warning}`);
      } else if (data.videos) {
        setMessage(
          `Listo: 3 MP4 (IG · TikTok · Shorts)${data.duration ? ` · ${data.duration.toFixed(1)}s` : ""}${data.voice ? ` · voz ${data.voice}` : ""}. Descarga abajo.`,
        );
      } else {
        setMessage("Paquete listo.");
      }
    } catch (err) {
      setMessage(
        err instanceof Error
          ? `Falló: ${err.message}`
          : "Falló al crear el anuncio",
      );
    } finally {
      setLoading(false);
    }
  }

  const open = tasks.filter((t) => t.status !== "done").length;
  const hasSample = samples.length > 0;

  function ReportCard({ report }: { report: OpsReport }) {
    return (
      <article className="rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-teal-500/20 px-2 py-0.5 text-xs uppercase text-teal-200">
            {report.kind === "daily" ? "Diario" : "Semanal"}
          </span>
          <span className="text-xs text-slate-500">
            {new Date(report.createdAt).toLocaleString("es-ES")}
          </span>
        </div>
        <h3 className="mt-2 font-semibold text-white">{report.title}</h3>
        <p className="mt-1 text-sm text-slate-400">{report.summary}</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
          {report.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500 sm:grid-cols-3">
          {report.byAgent.map((a) => (
            <div key={a.agentId} className="rounded border border-white/5 p-2">
              <p className="text-slate-300">{a.name}</p>
              <p>
                abiertas {a.open} · hechas {a.done}
              </p>
            </div>
          ))}
        </div>
      </article>
    );
  }

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#0b1220] text-slate-100 grid place-items-center">
        <p>Cargando sala de agentes…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1220] text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-300/80">
            Fast and Turbo · Ops IA · Prueba
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold">
            Sala de agentes
          </h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            El Director reparte el trabajo. Los informes salen en este panel.
            Supabase (stock real) lo conectamos después. La web pública no se
            toca.
          </p>
          <p className="mt-3 text-sm text-amber-200/90">
            {open} tareas abiertas
          </p>
        </header>

        <section className="mb-8 rounded-xl border border-teal-400/40 bg-teal-500/5 p-5">
          <h2 className="text-xl font-semibold">Director — ronda de prueba</h2>
          <p className="mt-2 text-sm text-slate-400">
            Un clic: reparte tareas a Stock, Contenido, SEO, Comercial, Asesor y
            Analista (borradores útiles) y actualiza los informes.
          </p>
          <label className="mt-4 block text-sm text-slate-400">
            Objetivo del día
          </label>
          <textarea
            className="mt-1 min-h-20 w-full rounded-md border border-white/10 bg-[#0b1220] px-3 py-2"
            value={directorGoal}
            onChange={(e) => setDirectorGoal(e.target.value)}
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void runDirector()}
            className="mt-4 rounded-md bg-teal-400 px-4 py-3 text-base font-bold text-slate-950 disabled:opacity-60"
          >
            {loading ? "El Director trabaja…" : "Lanzar ronda del Director"}
          </button>
        </section>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map((agent) => (
            <article
              key={agent.id}
              className={`rounded-xl border p-4 ${
                agent.id === "director"
                  ? "border-teal-400/40 bg-teal-500/10"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <h2 className="text-lg font-semibold text-white">{agent.name}</h2>
              <p className="text-xs uppercase tracking-wide text-teal-300/80">
                {agent.role}
              </p>
              <p className="mt-2 text-sm text-slate-400">{agent.mission}</p>
            </article>
          ))}
        </div>

        <section className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Informes (panel)</h2>
              <button
                type="button"
                className="text-sm text-teal-300"
                disabled={loading}
                onClick={() => void rebuildReports()}
              >
                Refrescar
              </button>
            </div>
            {daily ? (
              <ReportCard report={daily} />
            ) : (
              <p className="text-sm text-slate-500">
                Aún no hay informe diario. Lanza una ronda del Director.
              </p>
            )}
          </div>
          <div className="space-y-3">
            <h2 className="text-xl font-semibold opacity-0 max-lg:hidden">
              Semanal
            </h2>
            {weekly ? (
              <ReportCard report={weekly} />
            ) : (
              <p className="text-sm text-slate-500">
                Aún no hay informe semanal.
              </p>
            )}
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-xl font-semibold">Encolar trabajo manual</h2>
            <label className="mt-4 block text-sm text-slate-400">Agente</label>
            <select
              className="mt-1 w-full rounded-md border border-white/10 bg-[#0b1220] px-3 py-2"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value as AgentId)}
            >
              {AGENTS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <label className="mt-3 block text-sm text-slate-400">Título</label>
            <input
              className="mt-1 w-full rounded-md border border-white/10 bg-[#0b1220] px-3 py-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <label className="mt-3 block text-sm text-slate-400">Brief</label>
            <textarea
              className="mt-1 min-h-24 w-full rounded-md border border-white/10 bg-[#0b1220] px-3 py-2"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => void enqueue()}
              className="mt-4 rounded-md bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
            >
              Meter en cola
            </button>
          </div>

          <div className="rounded-xl border border-amber-400/40 bg-white/5 p-5">
            <h2 className="text-xl font-semibold">Fábrica de anuncios MP4</h2>
            <p className="mt-2 text-sm text-slate-400">
              Independiente del Director: guion + voz + 3 vídeos verticales.
            </p>

            <label className="mt-4 block text-sm text-slate-400">
              Voz neural (menos robótica)
            </label>
            <select
              className="mt-1 w-full rounded-md border border-white/10 bg-[#0b1220] px-3 py-2"
              value={voicePreset}
              onChange={(e) => setVoicePreset(e.target.value)}
              disabled={voiceMode === "recording"}
            >
              {VOICE_PRESETS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              {VOICE_PRESETS.find((v) => v.id === voicePreset)?.note}
            </p>

            <fieldset className="mt-4 space-y-2">
              <legend className="text-sm text-slate-400">Modo de voz</legend>
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="radio"
                  name="voiceMode"
                  checked={voiceMode === "neural"}
                  onChange={() => setVoiceMode("neural")}
                />
                <span>
                  Neural suave — gratis, más natural (ritmo lento + EQ)
                </span>
              </label>
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="radio"
                  name="voiceMode"
                  checked={voiceMode === "recording"}
                  onChange={() => setVoiceMode("recording")}
                  disabled={!hasSample}
                />
                <span>
                  Mi grabación — tu voz real en el vídeo
                  {!hasSample ? " (primero graba o sube)" : ""}
                </span>
              </label>
            </fieldset>

            <div className="mt-4 flex flex-wrap gap-2">
              {!recording ? (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void startMic()}
                  className="rounded-md border border-teal-400/50 px-3 py-2 text-sm text-teal-200 disabled:opacity-60"
                >
                  Grabar mi voz
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopMic}
                  className="rounded-md bg-rose-500 px-3 py-2 text-sm font-semibold text-white"
                >
                  Parar grabación
                </button>
              )}
              <label className="cursor-pointer rounded-md border border-white/20 px-3 py-2 text-sm text-slate-200">
                Subir audio
                <input
                  type="file"
                  accept="audio/*,video/webm,video/mp4,.mp3,.wav,.m4a,.ogg,.webm"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void uploadVoiceFile(f);
                    e.target.value = "";
                  }}
                />
              </label>
              {hasSample && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void clearVoice()}
                  className="rounded-md border border-white/10 px-3 py-2 text-sm text-slate-400"
                >
                  Borrar muestra
                </button>
              )}
            </div>
            {hasSample && (
              <div className="mt-3">
                <p className="mb-1 text-xs text-slate-500">
                  Muestra guardada · úsala como voz del anuncio
                </p>
                <audio controls className="w-full" src={samples[0]?.url} />
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={() => void makeVideo()}
              className="mt-5 w-full rounded-md bg-amber-400 px-4 py-3 text-base font-bold text-slate-950 disabled:opacity-60"
            >
              {loading ? "Generando… espera" : "Crear anuncio ahora"}
            </button>

            {message && (
              <p className="mt-3 rounded-md border border-white/10 bg-black/30 p-3 text-sm text-teal-200">
                {message}
              </p>
            )}

            {pack && (
              <div className="mt-4 space-y-3 text-sm">
                <p>
                  <span className="text-slate-500">Ref:</span> {pack.reference}
                </p>
                <p>
                  <span className="text-slate-500">Hook:</span> {pack.hook}
                </p>
                <p className="whitespace-pre-wrap text-slate-300">
                  {pack.script}
                </p>
                {audio && (
                  <div>
                    <p className="mb-1 text-slate-500">Audio del anuncio</p>
                    <audio controls className="w-full" src={audio} />
                  </div>
                )}
                {videos && (
                  <div className="space-y-2 rounded-lg border border-amber-400/30 bg-black/20 p-3">
                    <p className="font-medium text-amber-200">
                      Descargar vídeos
                    </p>
                    <a
                      className="block text-teal-300 underline"
                      href={videos.instagram}
                      download
                    >
                      Instagram / Reels (MP4)
                    </a>
                    <a
                      className="block text-teal-300 underline"
                      href={videos.tiktok}
                      download
                    >
                      TikTok (MP4)
                    </a>
                    <a
                      className="block text-teal-300 underline"
                      href={videos.youtube_shorts}
                      download
                    >
                      YouTube Shorts (MP4)
                    </a>
                    <video
                      className="mt-2 max-h-80 w-full rounded-md bg-black"
                      controls
                      src={videos.instagram}
                      playsInline
                    />
                  </div>
                )}
                <p className="text-slate-500">CTA: {pack.cta}</p>
              </div>
            )}
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Cola</h2>
            <button
              type="button"
              className="text-sm text-teal-300"
              disabled={loading}
              onClick={() => void refresh()}
            >
              Actualizar
            </button>
          </div>
          <ul className="mt-4 space-y-3">
            {tasks.length === 0 && (
              <li className="text-sm text-slate-500">Sin tareas todavía.</li>
            )}
            {tasks.map((task) => (
              <li
                key={task.id}
                className="rounded-lg border border-white/10 p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-white/10 px-2 py-0.5 text-xs uppercase">
                    {task.status}
                  </span>
                  <span className="text-xs text-slate-500">{task.agentId}</span>
                  <span className="font-medium">{task.title}</span>
                </div>
                {task.result && (
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded bg-black/30 p-2 text-xs text-slate-300">
                    {task.result}
                  </pre>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
