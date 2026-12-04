import productsData from "@/data/products.json";

export type Product = {
  slug: string;
  reference: string;
  title: string;
  description: string;
  price: number | null;
  brand: string;
  image: string | null;
  whatsapp: string;
  featured?: boolean;
};

export const products = productsData as Product[];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug) ?? null;
}

export function searchProducts(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter(
    (p) =>
      p.slug.toLowerCase().includes(q) ||
      p.reference.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q),
  );
}

export function formatPrice(price: number | null) {
  if (price == null) return "Consultar";
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export const WHATSAPP_NUMBERS = ["34695655718", "34677729827"] as const;

export function whatsappLink(message: string, phone = WHATSAPP_NUMBERS[0]) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const CATEGORIES = [
  { slug: "turbos", name: "Turbos", href: "/catalogo" },
  { slug: "filtros-particulas", name: "FAPs", href: "/categoria/filtros-particulas" },
  { slug: "inyectores-diesel", name: "Inyectores", href: "/categoria/inyectores-diesel" },
  { slug: "compresores-aa", name: "Compresores A/A", href: "/categoria/compresores-aa" },
  { slug: "alternadores", name: "Alternadores", href: "/categoria/alternadores" },
  { slug: "motores-arranque", name: "Motores de arranque", href: "/categoria/motores-arranque" },
] as const;
