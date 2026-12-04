"use client";

import { useEffect, useState, useTransition } from "react";
import { AGENTS, type AgentId } from "@/ops/agents";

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
};

export function OpsDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [pack, setPack] = useState<VideoPack | null>(null);
  const [audio, setAudio] = useState<string | null>(null);
  const [agentId, setAgentId] = useState<AgentId>("contenido");
  const [title, setTitle] = useState("Preparar anuncio del día");
  const [brief, setBrief] = useState("Turbo en stock con buen margen · WhatsApp CTA");

  async function refresh() {
    const res = await fetch("/ops/api/tasks", { cache: "no-store" });
    const data = await res.json();
    setTasks(data.tasks || []);
  }

  useEffect(() => {
    void refresh();
  }, []);

  function enqueue() {
    startTransition(async () => {
      setMessage(null);
      await fetch("/ops/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", agentId, title, brief }),
      });
      await refresh();
      setMessage("Tarea en cola. El sistema no la deja a medias.");
    });
  }

  function makeVideo() {
    startTransition(async () => {
      setMessage("Generando guion + voz…");
      setPack(null);
      setAudio(null);
      const res = await fetch("/ops/api/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: "instagram" }),
      });
      const data = await res.json();
      if (data.package) setPack(data.package);
      if (data.audio) setAudio(data.audio);
      await refresh();
      setMessage(
        data.warning
          ? `Guion listo. Voz: ${data.warning}`
          : "Paquete listo: guion + voz + briefing CapCut.",
      );
    });
  }

  const open = tasks.filter((t) => t.status !== "done").length;

  return (
    <div className="min-h-screen bg-[#0b1220] text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-300/80">Fast and Turbo · Ops IA · €0</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold">
            Sala de agentes
          </h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Comercial, asesor, contenido, SEO, stock y analista. Cola persistente para que no se quede nada a medias.
            La web pública no se toca desde aquí.
          </p>
          <p className="mt-3 text-sm text-amber-200/90">{open} tareas abiertas</p>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          {AGENTS.map((agent) => (
            <article key={agent.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <h2 className="text-lg font-semibold text-white">{agent.name}</h2>
              <p className="text-xs uppercase tracking-wide text-teal-300/80">{agent.role}</p>
              <p className="mt-2 text-sm text-slate-400">{agent.mission}</p>
              <p className="mt-3 text-xs text-slate-500">{agent.schedule}</p>
            </article>
          ))}
        </div>

        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-xl font-semibold">Encolar trabajo</h2>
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
              disabled={pending}
              onClick={enqueue}
              className="mt-4 rounded-md bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
            >
              Meter en cola
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-xl font-semibold">Fábrica de anuncios (voz incluida)</h2>
            <p className="mt-2 text-sm text-slate-400">
              Genera guion + audio gratis (edge-tts) + pasos CapCut. Tú solo montas el vídeo en el móvil.
            </p>
            <button
              type="button"
              disabled={pending}
              onClick={makeVideo}
              className="mt-4 rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
            >
              Crear anuncio ahora
            </button>
            {message && <p className="mt-3 text-sm text-teal-200">{message}</p>}
            {pack && (
              <div className="mt-4 space-y-3 text-sm">
                <p><span className="text-slate-500">Ref:</span> {pack.reference}</p>
                <p><span className="text-slate-500">Hook:</span> {pack.hook}</p>
                <p className="whitespace-pre-wrap text-slate-300">{pack.script}</p>
                <div>
                  <p className="text-slate-500">CapCut</p>
                  <ul className="mt-1 list-disc pl-5 text-slate-300">
                    {pack.capcutBrief.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
                {audio && (
                  <audio controls className="w-full" src={audio}>
                    <track kind="captions" />
                  </audio>
                )}
                <p className="text-slate-500">CTA: {pack.cta}</p>
              </div>
            )}
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Cola (nada a medias)</h2>
            <button
              type="button"
              className="text-sm text-teal-300"
              onClick={() => startTransition(() => void refresh())}
            >
              Actualizar
            </button>
          </div>
          <ul className="mt-4 space-y-3">
            {tasks.length === 0 && (
              <li className="text-sm text-slate-500">Sin tareas todavía. Encola una o crea un anuncio.</li>
            )}
            {tasks.map((task) => (
              <li key={task.id} className="border border-white/10 rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-white/10 px-2 py-0.5 text-xs uppercase">{task.status}</span>
                  <span className="text-xs text-slate-500">{task.agentId}</span>
                  <span className="font-medium">{task.title}</span>
                </div>
                <p className="mt-1 text-sm text-slate-400">{task.brief}</p>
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
