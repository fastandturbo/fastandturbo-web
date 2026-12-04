import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { products, whatsappLink } from "@/lib/products";

export default function HomePage() {
  const featured = products.filter((p) => p.featured);

  return (
    <div>
      <section className="border-b border-[var(--line)] bg-[linear-gradient(160deg,#102a43_0%,#243b53_55%,#0f766e_120%)] text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1.2fr_0.8fr] md:items-end">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-teal-100/90">Collado Villalba · Madrid</p>
            <h1 className="mt-3 max-w-xl font-[family-name:var(--font-display)] text-4xl font-bold leading-none md:text-6xl">
              Turbos reconstruidos — Madrid, España y Portugal
            </h1>
            <p className="mt-4 max-w-lg text-base text-white/80 md:text-lg">
              Intercambio en stock, sobrecascos y turbos nuevos. Envío 24–48 h. Garantía 1 año en reconstruidos.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/catalogo" className="bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]">
                Buscar turbo
              </Link>
              <a
                href={whatsappLink("Hola, mi coche pierde potencia y necesito un turbo")}
                target="_blank"
                rel="noreferrer"
                className="bg-[var(--wa)] px-5 py-3 text-sm font-semibold text-white"
              >
                ¿Tu coche sin potencia? ¡Llámanos!
              </a>
            </div>
            <p className="mt-4 text-sm text-white/70">695 65 57 18 · 677 72 98 27</p>
          </div>
          <div className="border border-white/15 bg-white/10 p-5 backdrop-blur">
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold">Encontrar y comprar es sencillo</p>
            <ol className="mt-4 space-y-3 text-sm text-white/85">
              <li><strong>1.</strong> Busca referencia o código de motor (BKD…)</li>
              <li><strong>2.</strong> Elige intercambio, sobrecasco o nuevo</li>
              <li><strong>3.</strong> Pedido o WhatsApp — confirmamos stock y plazo</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--ink)]">
              Turbos más vendidos
            </h2>
            <p className="mt-1 text-[var(--muted)]">
              Referencias habituales. Precio con IVA; portes a consultar.
            </p>
          </div>
          <Link href="/catalogo" className="text-sm font-semibold text-[var(--brand)]">
            Ver catálogo →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-3">
          {[
            ["Intercambio", "Turbo reconstruido en stock. Devuelves tu turbo usado."],
            ["Sobrecasco", "Si no hay intercambio, reconstruimos sobre tu carcasa."],
            ["Envío 24–48 h", "Península España y Portugal. Atención técnica incluida."],
          ].map(([title, copy]) => (
            <div key={title}>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
