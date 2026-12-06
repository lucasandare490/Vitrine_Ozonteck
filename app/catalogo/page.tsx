import type { Metadata } from 'next';
import Link from 'next/link';
import { getCatalogIndex } from '@/lib/server/products';
import { isTestProduct, productPath } from '@/lib/products';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Produtos por categoria',
  description: 'Encontre os produtos da Ozonteck Recife por categoria e consulte a ficha de cada apresentação.',
  alternates: { canonical: '/catalogo' },
};

export default async function CatalogDirectory() {
  const products = (await getCatalogIndex()).filter(product => !isTestProduct(product));
  const categories = new Map<string, typeof products>();
  const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
  products.sort((a, b) => collator.compare(a.category, b.category) || collator.compare(a.name, b.name));
  for (const product of products) {
    if (!categories.has(product.category)) categories.set(product.category, []);
    categories.get(product.category)!.push(product);
  }
  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <Link href="/#catalogo" className="inline-link text-teal-800">Voltar à vitrine</Link>
      <h1 className="my-6 text-3xl font-bold text-slate-900">Produtos por categoria</h1>
      {products.length === 0 && <p>Nenhum produto disponível para consulta.</p>}
      {Array.from(categories, ([category, items]) => (
        <section key={category} className="mb-8">
          <h2 className="mb-2 text-xl font-bold text-slate-900">{category}</h2>
          <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(product => (
              <li key={product.code}>
                <Link prefetch={false} className="inline-flex min-h-11 items-center py-2 text-teal-800 underline underline-offset-4" href={productPath(product.code)}>
                  {product.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
