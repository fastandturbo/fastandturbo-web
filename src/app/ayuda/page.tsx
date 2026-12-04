import { whatsappLink } from "@/lib/products";

export const metadata = { title: "Ayuda" };

export default function AyudaPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold">Ayuda</h1>
      <div className="mt-6 space-y-4 text-[var(--muted)]">
        <p>Busca por referencia del turbo, código OEM o motor (por ejemplo BKD). Si no lo encuentras, mándanos foto de la chapa por WhatsApp.</p>
        <p>Intercambio: te enviamos un reconstruido y nos devuelves el tuyo. Sobrecasco: reconstruimos sobre tu carcasa.</p>
        <p>Envío habitual 24–48 h en península. Garantía 1 año en reconstruidos.</p>
        <a href={whatsappLink("Hola, necesito ayuda para identificar mi turbo")} className="inline-block bg-[var(--wa)] px-4 py-2 text-white" target="_blank" rel="noreferrer">
          WhatsApp
        </a>
      </div>
    </div>
  );
}
