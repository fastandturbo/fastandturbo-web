import { products } from "@/lib/products";
import type { AgentId } from "./agents";
import { getAgent } from "./agents";
import { buildVideoPackage } from "./video-factory";

/** Ejecuta trabajo de prueba (borrador útil) para un agente. */
export function runWorkerDraft(
  agentId: AgentId,
  goal: string,
): { title: string; brief: string; result: string; status: "done" | "blocked" } {
  const agent = getAgent(agentId);
  const featured = products.filter((p) => p.price != null).slice(0, 5);
  const top = featured[0];
  const price =
    top?.price != null
      ? new Intl.NumberFormat("es-ES", {
          style: "currency",
          currency: "EUR",
        }).format(top.price)
      : "consultar";

  switch (agentId) {
    case "stock": {
      const lines = featured.map(
        (p, i) =>
          `${i + 1}. ${p.reference} · ${p.title.slice(0, 60)} · ${
            p.price != null
              ? new Intl.NumberFormat("es-ES", {
                  style: "currency",
                  currency: "EUR",
                }).format(p.price)
              : "consultar"
          }`,
      );
      return {
        title: "Prioridad de stock (borrador local)",
        brief: goal,
        status: "done",
        result: [
          "MODO PRUEBA — sin Supabase todavía.",
          "Prioridad sugerida desde catálogo local:",
          ...lines,
          "",
          "Siguiente paso real: conectar Supabase solo lectura.",
        ].join("\n"),
      };
    }
    case "contenido": {
      const pack = buildVideoPackage({ platform: "instagram" });
      return {
        title: `Brief anuncio · ${pack.reference}`,
        brief: goal,
        status: "done",
        result: [
          `Hook: ${pack.hook}`,
          `Ref: ${pack.reference} · ${pack.priceLabel}`,
          "",
          pack.script,
          "",
          "CTA: " + pack.cta,
          "",
          "Para el MP4 completo usa el botón «Crear anuncio ahora» en Ops.",
        ].join("\n"),
      };
    }
    case "seo": {
      return {
        title: "Ideas SEO / Google Business (borrador)",
        brief: goal,
        status: "done",
        result: [
          "Títulos / búsquedas a empujar:",
          `- Turbo ${top?.reference ?? "reconstruido"} precio España`,
          "- Turbo diésel Madrid envío 24-48h",
          "- Garantía turbo 1 año Collado Villalba",
          "",
          "Post corto Google Business:",
          `"¿Silbido o pérdida de potencia? En Fast and Turbo reconstruimos y enviamos. Ref. orientativa ${top?.reference ?? "—"} desde ${price}. WhatsApp 695 65 57 18."`,
          "",
          "Pendiente: publicación automática (fase posterior).",
        ].join("\n"),
      };
    }
    case "comercial": {
      return {
        title: "Plantillas WhatsApp (borrador)",
        brief: goal,
        status: "done",
        result: [
          "Respuesta rápida precio:",
          `"Hola, soy de Fast and Turbo. Para la ref. ${top?.reference ?? "XXX"} el reconstruido orientativo es ${price} IVA incl., garantía 1 año, envío 24-48h. ¿Lo quieres con intercambio o sobrecasco?"`,
          "",
          "Follow-up 24h:",
          `"¿Pudiste mirar la chapa / foto del turbo? Con eso te confirmo compatibilidad sin compromiso."`,
          "",
          "Pendiente: WhatsApp Business conectado (fase posterior).",
        ].join("\n"),
      };
    }
    case "asesor": {
      return {
        title: "Guion asesoría técnica (borrador)",
        brief: goal,
        status: "done",
        result: [
          "Preguntas al cliente:",
          "1) ¿Tienes la referencia de la chapa o foto clara?",
          "2) ¿Marca/modelo/año y motor (ej. 1.9 TDI)?",
          "3) ¿Síntoma: silbido, humo, pérdida de potencia?",
          "",
          "Mensaje de confianza:",
          `"Revisamos, equilibramos y garantizamos 1 año en reconstruidos. Si no encaja, te lo decimos antes de cobrar."`,
          "",
          `Ejemplo ficha: ${top?.title ?? "Turbo en catálogo"} · ${price}.`,
        ].join("\n"),
      };
    }
    case "analista": {
      return {
        title: "Cierre de ronda · Analista",
        brief: goal,
        status: "done",
        result: [
          "Checklist Analista (prueba):",
          "- Revisar cola: nada a medias sin dueño.",
          "- Repetir creativos con WhatsApp CTA claro.",
          "- Empujar refs con precio visible del catálogo local.",
          "",
          "Informe formal: pestaña Informes del panel (diario/semanal).",
        ].join("\n"),
      };
    }
    default:
      return {
        title: `Tarea ${agent?.name ?? agentId}`,
        brief: goal,
        status: "blocked",
        result: "Agente sin worker de prueba aún.",
      };
  }
}
