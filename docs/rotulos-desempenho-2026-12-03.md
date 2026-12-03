# Rótulos e estabilidade do carregamento — 03/12/2026

O ZIP enviado em 02/12 contém seis frascos já cadastrados da linha WO3 de 300 ml: Detox, Equilibrium, Hydra Balance, Protein Force, Lipid Control e Amino Repair. Foram analisadas sequências de seis quadros por vídeo e recortes dos rótulos na resolução original. As fórmulas foram transcritas individualmente, preservando diferenças entre os produtos e sem inferir concentrações. O ZIP original e os vídeos não foram modificados nem publicados.

As listas completas legíveis substituem as antigas listas parciais. As instruções, pH, apresentação, EAN e identidade anteriores foram preservados; precauções legíveis foram incorporadas. Supremo Elixir e Visaris não aparecem neste ZIP e mantêm seu conteúdo próprio. A fórmula e a pirâmide olfativa de Supremo não foram inventadas.

As descrições dos seis registros reais foram salvas em transação e conferidas por leitura. Um hash de todo o catálogo, excluindo apenas as seis descrições autorizadas, permaneceu igual. Preços, estoque, fotos, regras de benefício e demais registros não foram alterados. Uma segunda consulta apresentou zero alterações necessárias. [Resultado](rotulos-videos-resultado-2026-12-03.json). [Arquivos, hashes e instantes dos rótulos](rotulos-videos-fontes-2026-12-03.json).

## Carregamento

O relatório público anterior apontou deslocamento do rodapé ao substituir o carregamento pelo conteúdo e do subtotal ao consultar o preço. Os estados de carregamento da rota agora reservam ao menos uma tela. O catálogo mostra doze espaços de cards correspondentes à paginação; o texto de consulta de preço tem tamanho adequado e o subtotal mantém largura mínima. O preço continua vindo da consulta autenticada; não foi adicionado cache de preços ou exposição antecipada de benefício.

A imagem principal usa qualidade 50 no otimizador já configurado; o zoom continua com a qualidade padrão. No arquivo de Equilibrium com largura 750, a resposta passou de 6.382 para 5.144 bytes. A imagem foi inspecionada visualmente e a ampliação foi aberta e fechada com Escape.

## Verificações realizadas

- Build de produção e TypeScript aprovados.
- 233 testes de lógica aprovados, sem falhas; uma verificação HTTP condicional não executada nesta modalidade.
- 41 testes dos controles mobile, favoritos e benefício aprovados.
- Lint dos arquivos alterados aprovado.
- HTML da home, login e produto conferido; composição entregue no HTML dos seis produtos.
- Página de produto inspecionada em 320, 390 e 1440 px sem rolagem horizontal. Foto, preço e zoom conferidos no navegador.
- Diagnóstico local Lighthouse 12.8.2: desempenho 65, CLS 0,000218. A máquina e a versão diferem do PageSpeed público; não se apresenta esse resultado como nota de produção ou comparação causal. [Métricas completas](desempenho-local-2026-12-03.json).

A medição pública anterior permanece 99 na home e 94 no produto. Esses valores não são substituídos por promessa de 100: a nova publicação e sua medição externa devem ser registradas abaixo quando concluídas. Não houve teste em aparelho físico, pagamento real ou novo envio de e-mail nesta revisão.

## Publicação e medição concluídas

O lote `bd8eeae` foi confirmado como publicado na Netlify. Os 247 ingredientes das seis listas foram conferidos no HTML público dos seis produtos, todos com resposta HTTP 200. [Verificação pública](rotulos-publicados-2026-12-03.json).

| Página | Desempenho | Acessibilidade automática | Boas práticas | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 97 | 100 | 100 | 100 | 2,621 s | 20 ms | 0 |
| Produto Equilibrium | 95 | 100 | 100 | 100 | 2,569 s | 158 ms | 0,001 |

[Medições públicas completas e links dos relatórios](pagespeed-publicado-2026-12-03.json). A meta de desempenho 100 nas duas páginas não foi atingida. Na amostra anterior eram 99/94; nesta, 97/95. O deslocamento caiu de 0,066/0,075 para 0/0,001. Não se apresenta isso como aumento geral das duas notas, nem se escolhe somente o maior resultado. As medições são amostras variáveis, não certificações. O LCP continua acima de 2,5 s por 121 ms e 69 ms nas respectivas amostras.

Também foi avaliada, somente na prévia, a opção documentada `experimental.inlineCss`. Ela retirou duas requisições de CSS, mas elevou o HTML comprimido do produto de 27.430 para 82.917 bytes, eliminou o cache separado dos estilos e piorou a medição local de 65 para 54. Foi descartada e não publicada; a configuração original foi restaurada. A meta 100 permanece uma otimização não atingida, não uma tarefa que foi transferida ao usuário.
