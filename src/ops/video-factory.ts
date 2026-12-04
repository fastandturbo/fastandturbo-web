import { products } from "@/lib/products";

export type VideoPackage = {
  id: string;
  platform: "instagram" | "tiktok" | "youtube_shorts";
  reference: string;
  title: string;
  priceLabel: string;
  hook: string;
  script: string;
  voiceText: string;
  imageUrl: string | null;
  capcutBrief: string[];
  cta: string;
  durationSec: number;
};

/** Extract direct image URL from Next.js /_next/image?url=... wrappers. */
export function resolveProductImageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (raw.startsWith("http")) return raw;
  try {
    const q = raw.includes("url=") ? raw.split("url=")[1]?.split("&")[0] : null;
    if (!q) return null;
    const decoded = decodeURIComponent(q.replace(/&amp;/g, "&"));
    return decoded.startsWith("http") ? decoded : null;
  } catch {
    return null;
  }
}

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
  const withImage = products.filter((p) => p.price != null && p.image);
  const featured = products.filter((p) => p.featured && p.price != null);
  const pool = withImage.length ? withImage : featured.length ? featured : products;
  const pick =
    (input?.reference &&
      products.find(
        (p) =>
          p.reference.toLowerCase() === input.reference!.toLowerCase() ||
          p.slug.toLowerCase() === input.reference!.toLowerCase(),
      )) ||
    pool[Math.floor(Math.random() * pool.length)] ||
    products[0];

  const platform = input?.platform ?? "instagram";
  const hook = HOOKS[Math.floor(Math.random() * HOOKS.length)];
  const priceLabel =
    pick.price != null
      ? new Intl.NumberFormat("es-ES", {
          style: "currency",
          currency: "EUR",
        }).format(pick.price)
      : "consultar precio";

  const script = [
    hook,
    `${pick.title}.`,
    "En Fast and Turbo lo revisamos, equilibramos y te lo mandamos listo para montar.",
    `Precio orientativo ${priceLabel}, IVA incluido. Garantía un año en reconstruidos.`,
    "Escríbenos por WhatsApp con la referencia o una foto de la chapa.",
  ].join(" ");

  const voiceText = script;

  const capcutBrief = [
    "Ya tienes el MP4 listo en Ops (IG / TikTok / Shorts).",
    "Opcional CapCut: sustituye el fondo por vídeo real del taller.",
    `Overlay: referencia ${pick.reference} y precio ${priceLabel}.`,
    "CTA final: WhatsApp 695 65 57 18.",
    "Si subiste tu grabación, el vídeo ya lleva tu voz real.",
  ];

  return {
    id: `${Date.now()}`,
    platform,
    reference: pick.reference,
    title: pick.title,
    priceLabel,
    hook,
    script,
    voiceText,
    imageUrl: resolveProductImageUrl(pick.image),
    capcutBrief,
    cta: "WhatsApp 695 65 57 18 · fastandturbo.net",
    durationSec: 28,
  };
}
