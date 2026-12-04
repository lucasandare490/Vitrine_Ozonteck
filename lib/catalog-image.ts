// Only these exact, content-addressed uploads also ship in public/produtos.
// An image replacement in the admin must immediately use its new URL.
const uploads = new Set([
  '919c0c193a6e7a10-wo3-amino-repair-300ml.webp',
  '539ca0eea9db8585-wo3-detox-300ml.webp',
  'c3f3a9acb261d9fc-wo3-equilibrium-300ml.webp',
  'a331d983b230e7d0-wo3-hydra-balance-300ml.webp',
  '35ee89d70c3f48f9-wo3-lipid-control-300ml.webp',
  'b136f8c149957eb1-wo3-protein-force-300ml.webp',
  'f59cb10be774f96f-visaris-590mg.webp',
  '39bbf52cce8fec22-supremo-elixir-100ml.webp',
]);

export function catalogImage(src: string | null) {
  const prefix = process.env.NEXT_PUBLIC_SUPABASE_URL + '/storage/v1/object/public/produtos/catalogo-2026-11/';
  if (!src?.startsWith(prefix)) return src || '';
  const filename = src.slice(prefix.length);
  return uploads.has(filename) ? '/produtos/' + filename.slice(17) : src;
}
