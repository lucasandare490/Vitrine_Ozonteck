// A retired URL must send its status before the dynamic product page streams.
export function GET() {
  return new Response(`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Produto retirado | Ozonteck Recife</title>
<style>body{margin:0;background:#f8fafc;color:#162331;font:1rem/1.6 system-ui,sans-serif}main{max-width:38rem;margin:10vh auto;padding:1.5rem}h1{line-height:1.2}a{color:#075e58;display:inline-block;padding:.6rem 0}</style></head>
<body><main><p>Ozonteck Recife</p><h1>Esta apresentação saiu do catálogo</h1>
<p>O Supremo Elixir de 17 ml continua disponível para consulta.</p>
<p><a href="/produto/PERF-SUPREMO">Ver Supremo Elixir de 17 ml</a></p>
<a href="/#catalogo">Voltar à vitrine</a></main></body></html>`, {
    status: 410,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  });
}
