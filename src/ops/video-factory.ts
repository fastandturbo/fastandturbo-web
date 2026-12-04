import { products } from "@/lib/products";

export type VideoPackage = {
  id: string;
  platform: "instagram" | "tiktok" | "youtube_shorts";
  reference: string;
  hook: string;
  script: string;
  voiceText: string;
  capcutBrief: string[];
  cta: string;
  durationSec: number;
};

const HOOKS = [
  "¿Tu coche pierde potencia al adelantar?",
  "Si el turbo silba o echa humo blanco, mira esto.",
  "Antes de comprar un turbo chino barato…",
  "Referencia real, garantía 1 año, envío 24-48h.",
  "Taller en Madrid. Envío a toda España y Portugal.",
];

export function buildVideoPackage(input?: {
  reference?: string;
  platform?: VideoPackage["platform"];
}): VideoPackage {
  const featured = products.filter((p) => p.featured && p.price != null);
  const pick =
    (input?.reference &&
      products.find(
        (p) =>
          p.reference.toLowerCase() === input.reference!.toLowerCase() ||
          p.slug.toLowerCase() === input.reference!.toLowerCase(),
      )) ||
    featured[Math.floor(Math.random() * Math.max(featured.length, 1))] ||
    products[0];

  const platform = input?.platform ?? "instagram";
  const hook = HOOKS[Math.floor(Math.random() * HOOKS.length)];
  const price =
    pick.price != null
      ? new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(pick.price)
      : "consultar precio";

  const script = [
    hook,
    `${pick.title}.`,
    "En Fast and Turbo lo revisamos, equilibramos y te lo mandamos listo para montar.",
    `Precio orientativo ${price}, IVA incluido. Garantía un año en reconstruidos.`,
    "Escríbenos por WhatsApp con la referencia o una foto de la chapa.",
  ].join(" ");

  const voiceText = script;

  const capcutBrief = [
    "Vertical 9:16, 20–35 segundos.",
    `0–3s: texto grande en pantalla: “${hook}”`,
    "3–12s: plano de turbo en banco / manos / coche (tu vídeo del taller).",
    `12–22s: overlay con referencia ${pick.reference} y precio ${price}.`,
    "22–final: logo Fast and Turbo + WhatsApp 695 65 57 18.",
    "Música baja; priorizar la voz en off generada.",
    "Pegar subtítulos automáticos del audio.",
    "CTA final: “WhatsApp · Fast and Turbo”.",
  ];

  return {
    id: `${Date.now()}`,
    platform,
    reference: pick.reference,
    hook,
    script,
    voiceText,
    capcutBrief,
    cta: "WhatsApp 695 65 57 18 · fastandturbo.net",
    durationSec: 28,
  };
}
