import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatPrice, getProduct, products, whatsappLink } from "@/lib/products";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Turbo" };
  return { title: product.title, description: product.description };
}

async function TurboBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <>
      <Link href="/catalogo" className="text-sm text-[var(--brand)]">
        ← Volver al catálogo
      </Link>
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_0.9fr]">
        <div className="border border-[var(--line)] bg-white p-8">
          <div className="flex h-64 items-center justify-center bg-[var(--wash)] text-[var(--muted)]">
            Foto del turbo · {product.reference}
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--muted)]">{product.brand}</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-[var(--ink)]">
            {product.title}
          </h1>
          <p className="mt-4 text-[var(--muted)]">{product.description}</p>
          <p className="mt-6 text-3xl font-bold">{formatPrice(product.price)}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">IVA incluido. Consultar portes. Garantía 1 año en reconstruidos.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={whatsappLink(product.whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="bg-[var(--wa)] px-5 py-3 text-sm font-semibold text-white"
            >
              Consultar por WhatsApp
            </a>
            <Link href="/carrito" className="border border-[var(--line)] bg-white px-5 py-3 text-sm font-semibold">
              Añadir al carrito
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default function TurboPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Suspense fallback={<p className="text-[var(--muted)]">Cargando turbo…</p>}>
        <TurboBody params={params} />
      </Suspense>
    </div>
  );
}
