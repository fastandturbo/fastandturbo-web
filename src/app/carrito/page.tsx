import { whatsappLink } from "@/lib/products";

export const metadata = { title: "Carrito" };

export default function CarritoPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold">Carrito</h1>
      <p className="mt-4 text-[var(--muted)]">
        El carrito completo se reactivará con el stock. Mientras tanto, confirma tu pedido por WhatsApp con la referencia.
      </p>
      <a
        href={whatsappLink("Hola, quiero hacer un pedido de turbo")}
        className="mt-6 inline-block bg-[var(--wa)] px-5 py-3 text-white"
        target="_blank"
        rel="noreferrer"
      >
        Pedir por WhatsApp
      </a>
    </div>
  );
}
