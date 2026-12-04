import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--ink)] text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xl font-bold">Fast and Turbo</p>
          <p className="mt-2 text-sm text-white/70">
            Reparación y venta de turbocompresores. Collado Villalba (Madrid). Envío 24–48 h a España y Portugal.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Contacto</p>
          <p className="mt-2 text-sm text-white/70">C. Destornillador, 4, 28400 Collado Villalba</p>
          <p className="text-sm text-white/70">695 65 57 18 · 677 72 98 27</p>
          <p className="text-sm text-white/70">fastandturbos@gmail.com</p>
        </div>
        <div>
          <p className="text-sm font-semibold">Legal</p>
          <div className="mt-2 flex flex-col gap-1 text-sm text-white/70">
            <Link href="/aviso-legal">Aviso legal</Link>
            <Link href="/privacidad">Privacidad</Link>
            <Link href="/cookies">Cookies</Link>
            <Link href="/ayuda">Ayuda</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
