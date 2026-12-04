import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice, whatsappLink } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex flex-col border border-[var(--line)] bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-[var(--muted)]">{product.brand}</p>
      <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold leading-snug text-[var(--ink)]">
        <Link href={`/turbo/${product.slug}`}>{product.title}</Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm text-[var(--muted)]">{product.description}</p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <p className="text-xl font-bold text-[var(--ink)]">{formatPrice(product.price)}</p>
        <div className="flex gap-2">
          <Link
            href={`/turbo/${product.slug}`}
            className="border border-[var(--line)] px-3 py-1.5 text-sm font-medium"
          >
            VER
          </Link>
          <a
            href={whatsappLink(product.whatsapp)}
            target="_blank"
            rel="noreferrer"
            className="bg-[var(--wa)] px-3 py-1.5 text-sm font-medium text-white"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
