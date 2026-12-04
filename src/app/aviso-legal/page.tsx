export const metadata = { title: "Aviso legal" };

export default function AvisoLegalPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 prose-like">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold">Aviso legal</h1>
      <div className="mt-6 space-y-3 text-[var(--muted)]">
        <p><strong>Titular:</strong> Fast and Turbo S.C · NIF/CIF J22552392</p>
        <p><strong>Domicilio:</strong> C. Destornillador, 4, 28400 Collado Villalba, Madrid</p>
        <p><strong>Email:</strong> fastandturbos@gmail.com · <strong>Tel:</strong> 695 65 57 18</p>
        <p>Este sitio informa sobre reparación y venta de turbocompresores, consulta de referencias y pedidos.</p>
      </div>
    </div>
  );
}
