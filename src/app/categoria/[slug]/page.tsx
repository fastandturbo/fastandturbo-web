import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES, whatsappLink } from "@/lib/products";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

async function CategoriaBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);

  return (
    <>
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold">
        {category?.name ?? "Categoría"}
      </h1>
      <p className="mt-4 text-[var(--muted)]">
        Estamos cargando el catálogo completo de esta categoría. Mientras tanto consulta por WhatsApp o revisa el{" "}
        <Link href="/catalogo" className="text-[var(--brand)]">catálogo de turbos</Link>.
      </p>
      <a
        href={whatsappLink(`Hola, busco un recambio de la categoría ${category?.name ?? slug}`)}
        className="mt-6 inline-block bg-[var(--wa)] px-5 py-3 text-white"
        target="_blank"
        rel="noreferrer"
      >
        Consultar por WhatsApp
      </a>
    </>
  );
}

export default function CategoriaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Suspense fallback={<p className="text-[var(--muted)]">Cargando…</p>}>
        <CategoriaBody params={params} />
      </Suspense>
    </div>
  );
}
