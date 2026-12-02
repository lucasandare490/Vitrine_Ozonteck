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

## Navegação mobile conferida no navegador

Na prévia de produção local, com viewport de 390 × 844: a busca por Haydek encontrou um produto; Favoritos sem sessão encaminhou ao login; o botão Voltar retornou ao catálogo com a consulta preservada, sem repetir a página protegida. O login não exibiu busca. Home, busca e login não tiveram largura de conteúdo superior à largura útil do documento.

O painel de acessibilidade abriu dentro da tela; Escape fechou o diálogo e devolveu o foco ao botão de abertura. A configuração temporária de viewport foi restaurada ao final. Evidência: `../tmp/performance-2026-12-02/final-mobile-navigation.json`. Esta verificação foi em navegador emulado, não em aparelho físico.

## Publicação e Google

O envio inicial do lote `49a1a4e` para `main` foi rejeitado pela revisão automática antes da execução. O usuário autorizou expressamente a publicação consolidada, condicionada à conclusão do trabalho tecnicamente executável antes dela. A revisão complementar abaixo foi concluída antes do envio. Entrega externa de notificações no destino HTTPS, reavaliação do Mercado Pago e inspeção da versão pública exigem a publicação e são etapas posteriores, sem uma publicação por ajuste.

O Search Console foi consultado: página inicial indexada, último rastreamento informado de 30/10/2026; relatório de 26/11/2026 com 112 URLs detectadas mas ainda não indexadas e uma indexada. Isso não representa uma leitura da nova versão local. Evidência: `google-rastreamento-2026-12-02.txt`. Nenhuma nova solicitação de indexação foi feita antes da publicação consolidada.

## Revisão complementar antes do envio único

O catálogo ainda tinha um caminho de favoritos que marcava sucesso sem verificar erros de gravação e aceitava respostas de uma sessão anterior. O controle passou a invalidar leituras/gravações antigas ao trocar de conta, bloquear toques repetidos, confirmar o registro no banco antes de marcar o coração e oferecer recuperação em erro. Nenhuma tabela, regra de permissão ou credencial foi alterada.

Seis testes com respostas atrasadas passaram (sessão inicial antiga, leitura de outro titular, erro de gravação, repetição, troca de conta durante gravação e desmontagem), dentro dos 109 testes de componentes aprovados. Build de produção/TypeScript passaram; a verificação HTTP do PWA passou em dez itens. Auditoria npm das dependências de produção retornou zero vulnerabilidades conhecidas. A busca de seis valores privados da configuração local em 92 arquivos estáticos não encontrou correspondências; isso não é uma auditoria universal de segredos.

No navegador de 390 px, o favorito de visitante abriu Acesso Rápido e fechou corretamente, sem erros de console observados ou envio de credenciais. Após a mudança de viewport, uma primeira interação atingiu a página de produto durante a acomodação do layout; a interação refeita com geometria estabilizada abriu o diálogo esperado. Não foi contada a primeira tentativa como prova de sucesso. A configuração temporária foi restaurada.

Evidências complementares em `../tmp/performance-2026-12-02/final-prepublish-components.log`, `final-prepublish-build.log`, `final-pwa.json`, `final-dependency-audit.json` e `final-public-bundle-scan.json`.
