# Fechamento consolidado — 2 de dezembro de 2026

Esta rodada prepara uma única publicação com o redesign mobile, correções do vídeo, otimizações e dados antifraude dos commits locais anteriores. O resultado da publicação e das verificações públicas será acrescentado depois da confirmação na hospedagem.

## Complementos implementados

- Navegação global (cabeçalho, barra mobile e rodapé): páginas de destino deixam de ser baixadas antes da escolha do cliente. Links, rótulos, estado ativo e histórico permanecem. A navegação por clique foi preservada; a antecipação em viewport/hover foi retirada.
- `/api/webhook/orders/test`: receptor separado para notificações fictícias assinadas, com limite de corpo, validade temporal, identidade URL/corpo e `live_mode:false`. Identificadores reais, assinatura incorreta e eventos de produção são rejeitados. Não importa Supabase, provedor financeiro, estoque ou e-mails; receber um teste não aprova pedidos. Pode usar assinatura específica de teste; na ausência, usa a assinatura existente da mesma aplicação. Não cria credenciais novas.
- A rota produtiva `/api/webhook/orders` permanece separada e mantém suas verificações e conciliação.

## Validação local

- Build e TypeScript passaram. A primeira compilação encontrou uma anotação de tipo ausente no novo teste; ela foi corrigida antes da compilação final.
- 229 testes de lógica aprovados, zero falhas e um HTTP condicionado ignorado; 103 testes de componentes aprovados.
- Dezessete roteiros SQL descartáveis aprovados, incluindo pedidos, reservas, estoque, benefício, suporte, e-mails, sessões e sinais privados de atualização. Evidência em `consolidated-sql-2026-12-02/result.json`.
- O receptor de teste respondeu 401 para assinatura incorreta, 400 para evento de produção e 200 para evento fictício corretamente assinado, sem ações comerciais: `payment-test-webhook-local-2026-12-02.json`.
- Uma requisição fictícia isolada reconfirmou que `additional_info.payer.registration_date` é recusado com `unsupported_properties`: `payment-registration-field-2026-12-02.json`. O campo não foi inserido no checkout. A referência atual de criação de Orders não o lista; a recomendação do painel permanece incompatível com o comportamento observado da API. Não foram inventados dados para pontuar.

## Desempenho mobile

Mesma ferramenta Lighthouse 12.8.2 e condições móveis de laboratório anteriores, com antivírus mantido. Comparação com a rodada `optimized`:

| Tela | JavaScript de primeira parte | Nota | LCP |
| --- | ---: | ---: | ---: |
| Home | 389.173 → 303.883 bytes | 73 → 72 | 5,24 → 5,30 s |
| Produto Equilibrium | 383.771 → 323.336 bytes | 69 → 65 | 5,43 → 5,65 s |

Há redução de aproximadamente 22% e 16% na transferência inicial de JavaScript. Não houve melhora do LCP nessa rodada; as notas não justificam declarar carregamento perfeito. Acessibilidade automatizada e SEO ficaram em 100 nas duas telas válidas; isso não certifica WCAG integral. O resultado de uma tentativa inicial com código de produto incompleto foi descartado e identificado no resumo, sem ser apresentado como medição da ficha real.

Evidência: `evidencias/desempenho-2026-12-02/consolidated-measurements.json`. A medição em HTTPS publicado e a conferência digital após publicação são etapas separadas.
