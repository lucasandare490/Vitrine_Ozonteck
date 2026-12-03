import { writeFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { novemberLaunchProducts, novemberHairLabels } from '../lib/product-november-launch.ts';
import { productVideoLabels20261202 } from '../lib/product-video-labels-20261202.ts';
const origin = process.argv.find(arg => arg.startsWith('--origin='))?.slice('--origin='.length) || 'http://127.0.0.1:3017';
if (!['http://127.0.0.1:3017', 'https://ozonteck-recife.netlify.app'].includes(origin)) throw new Error('UNEXPECTED_PUBLIC_ORIGIN');
const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
const { data, error } = await client.from('produtos').select('code,name,price,estoque,image_url,is_deleted').in('code', novemberLaunchProducts.map(p => p.code));
if (error || data?.length !== 8) throw new Error('PUBLIC_REGISTRATION_INCOMPLETE');
const sitemap = await fetch(`${origin}/sitemap.xml`).then(r => r.text());
const results = await Promise.all(novemberLaunchProducts.map(async p => {
  const row = data.find(item => item.code === p.code)!;
  const response = await fetch(`${origin}/produto/${p.code}`);
  const html = await response.text();
  const image = await fetch(`${origin}/_next/image?url=${encodeURIComponent(row.image_url)}&w=640&q=75`);
  const reviewedLabel = productVideoLabels20261202[p.code];
  const result = { code: p.code, publicRowVisible: !row.is_deleted && row.estoque === 9999, pageStatus: response.status,
    identityRendered: html.includes(p.ean), descriptionRendered: html.includes(p.summary.slice(0, 40)),
    optimizedImageStatus: image.status, optimizedImageType: image.headers.get('content-type'),
    labelInformationRendered: !novemberHairLabels[p.code] || (html.includes(novemberHairLabels[p.code].ph)
      && (reviewedLabel ? html.includes('Composição (INCI)') && reviewedLabel.ingredients.every(item => html.includes(item)) : html.includes('Ingredientes destacados'))),
    inSitemap: sitemap.includes(`/produto/${p.code}`), documentaryGaps: p.missing };
  if (!result.publicRowVisible || result.pageStatus !== 200 || !result.identityRendered || !result.descriptionRendered || !result.labelInformationRendered || result.optimizedImageStatus !== 200 || !result.optimizedImageType?.startsWith('image/') || !result.inSitemap) throw new Error(`PRODUCT_VERIFICATION_FAILED:${p.code}`);
  return result;
}));
const report = { checkedOn: '2026-12-03', origin, publicRows: data.length, results };
await writeFile('docs/verificacao-novos-produtos-2026-12-03.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ publicRows: 8, productPages: 8, optimizedImages: 8, sitemapEntries: 8, allPassed: true }));
