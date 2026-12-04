import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, whatsappLink } from "@/lib/products";

export function SiteHeader() {
  return (
    <header className="border-b border-[var(--line)] bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <Image src="/logo.png" alt="Fast and Turbo" width={44} height={44} />
          <div className="leading-tight">
            <p className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[var(--ink)]">
              Fast and Turbo
            </p>
            <p className="text-xs text-[var(--muted)]">Especialistas en turbo</p>
          </div>
        </Link>

        <form action="/catalogo" className="ml-auto hidden flex-1 max-w-md md:flex">
          <input
            name="q"
            placeholder="Referencia o motor (BKD)…"
            className="w-full rounded-l-md border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
          />
          <button
            type="submit"
            className="rounded-r-md bg-[var(--ink)] px-4 text-sm font-medium text-white"
          >
            Buscar
          </button>
        </form>

        <nav className="flex items-center gap-3 text-sm">
          <Link href="/catalogo" className="hidden sm:inline text-[var(--muted)] hover:text-[var(--ink)]">
            Catálogo
          </Link>
          <Link href="/carrito" className="text-[var(--muted)] hover:text-[var(--ink)]">
            Carrito
          </Link>
          <a
            href={whatsappLink("Hola, necesito información sobre un turbo")}
            className="rounded-md bg-[var(--wa)] px-3 py-2 font-medium text-white"
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
        </nav>
      </div>
      <div className="border-t border-[var(--line)] bg-[var(--wash)]">
        <div className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-4 py-2 text-sm">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={c.href} className="whitespace-nowrap text-[var(--muted)] hover:text-[var(--ink)]">
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
