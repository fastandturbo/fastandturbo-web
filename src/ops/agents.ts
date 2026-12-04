export type AgentId =
  | "comercial"
  | "asesor"
  | "contenido"
  | "seo"
  | "stock"
  | "analista";

export type AgentDef = {
  id: AgentId;
  name: string;
  role: string;
  mission: string;
  outputs: string[];
  schedule: string;
};

export const AGENTS: AgentDef[] = [
  {
    id: "comercial",
    name: "Agente Comercial",
    role: "Cierre y follow-up",
    mission:
      "Convertir consultas de WhatsApp en pedidos: precios claros, urgencia, intercambio vs sobrecasco, sin inventar stock.",
    outputs: ["Respuestas WhatsApp", "Follow-ups 24h/72h", "Objeciones"],
    schedule: "Continuo · cola de leads",
  },
  {
    id: "asesor",
    name: "Asesor Técnico",
    role: "Compatibilidad y confianza",
    mission:
      "Identificar turbo por referencia/OEM/motor, explicar garantía y opción de reparación.",
    outputs: ["Ficha técnica simple", "Preguntas al cliente", "Riesgos"],
    schedule: "Bajo demanda + cola",
  },
  {
    id: "contenido",
    name: "Agente Contenido / Ads",
    role: "Fábrica de anuncios",
    mission:
      "Crear guiones IG/TikTok/Shorts con voz y briefing CapCut diarios. Misma plantilla de marca.",
    outputs: ["Guion", "Audio voz", "Briefing CapCut"],
    schedule: "1–2 paquetes/día",
  },
  {
    id: "seo",
    name: "Agente SEO / Captación",
    role: "Visibilidad local",
    mission:
      "Keywords España/Portugal, posts Google Business, ideas que atraigan búsqueda de turbos.",
    outputs: ["Calendario semanal", "Títulos SEO", "Posts GMB"],
    schedule: "Semanal + diario corto",
  },
  {
    id: "stock",
    name: "Agente Stock / Ops",
    role: "Qué empujar",
    mission:
      "Priorizar referencias con margen/stock para que Contenido y Comercial empujen lo vendible.",
    outputs: ["Top refs a anunciar", "Alertas mínimo"],
    schedule: "Diario",
  },
  {
    id: "analista",
    name: "Agente Analista",
    role: "No dejar nada a medias",
    mission:
      "Revisar tareas incompletas, medir qué creativo/mensaje funciona, informe simple al dueño.",
    outputs: ["Informe", "Tareas reabiertas", "Qué repetir"],
    schedule: "Diario 08:00 / 20:00",
  },
];

export function getAgent(id: string) {
  return AGENTS.find((a) => a.id === id) ?? null;
}
