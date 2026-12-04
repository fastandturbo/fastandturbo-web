import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { products, searchProducts } from "@/lib/products";

export const metadata = {
  title: "Catálogo de turbocompresores",
};

async function CatalogResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = searchProducts(q);

  return (
    <>
      <form className="mt-6 flex max-w-xl">
        <input
          name="q"
          defaultValue={q}
          placeholder="Ej. 724930 o BKD"
          className="w-full border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
        />
        <button type="submit" className="bg-[var(--ink)] px-4 text-sm font-medium text-white">
          Buscar
        </button>
      </form>
      <p className="mt-4 text-sm text-[var(--muted)]">{results.length} resultados</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </>
  );
}

export default function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[var(--ink)]">
        Catálogo
      </h1>
      <p className="mt-2 text-[var(--muted)]">
        Busca por referencia, motor o marca. Si no aparece, escríbenos por WhatsApp.
      </p>
      <Suspense
        fallback={
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 6).map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        }
      >
        <CatalogResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
