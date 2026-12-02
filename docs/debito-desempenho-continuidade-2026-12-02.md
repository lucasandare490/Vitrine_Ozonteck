# Débito e desempenho — conferência de 2 de dezembro de 2026

Lote **`a98ceaa` publicado**, confirmado pela Netlify às 19:31:55 locais: [publicação](https://app.netlify.com/projects/ozonteck-recife/deploys/6b109c18da3ea826116cede8). Home, login e produto públicos passaram na conferência do HTML após a publicação. As prévias 3017/3018 foram reiniciadas com a mesma compilação e conferidas; a prévia temporária 3021 foi encerrada.

## Débito sem criar cobrança

Foi consultada a API oficial com a credencial existente da conta real. Identidade, aplicação e país foram conferidos; vendedor fictício foi explicitamente rejeitado pelo roteiro. Apenas `GET /users/me` e `GET /v1/payment_methods` foram usados.

A resposta contém **Elo Débito (`debelo`), ativo, modo aggregator**. A loja consulta as modalidades e condições pelo SDK oficial a partir do cartão informado, preservando o débito em uma parcela quando o provedor o oferece. Não existe fundamento para afirmar que o débito real esteja bloqueado só porque o vendedor fictício recebeu `payment_method_not_allowed_for_collector`.

Isso encerra a consulta de catálogo da conta real, sem inventar aprovação de uma compra. A disponibilidade por cartão/valor e a decisão de autorização de cada transação continuam sendo do provedor. Nenhum token, pedido, cobrança, estorno, mensagem ou alteração de taxa foi criado nessa conferência. O painel voltou a exigir validação de titular ao navegar; não foi solicitado código nem contornado esse controle. Não foi identificada uma ação de configuração que o usuário precise executar agora.

Evidência: [consulta sanitizada](payment-production-methods-2026-12-02.json). Referência: [API oficial de meios de pagamento](https://www.mercadopago.com.br/developers/en/reference/online-payments/checkout-api/payment-methods/get).

## Medição externa completa obtida

As tentativas anteriores da API pública PageSpeed retornavam cota excedida e o Lighthouse deste computador sofreu interferência local. A interface oficial do PageSpeed conseguiu executar análises externas completas da versão publicada, sem alterar as proteções do computador.

| Página | Desempenho mobile | Acessibilidade automatizada | Boas práticas | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 95 | 100 | 100 | 100 | 2,556 s |
| Produto WO3 Equilibrium 300 ml | 90 | 100 | 100 | 100 | 3,001 s |

Lighthouse 13.6.0, Moto G Power emulado, 4G lento. Não há dados de campo disponíveis. São medições de laboratório anteriores às duas correções abaixo, não teste físico, certificação WCAG ou garantia de posição no Google. Não se compara sua nota diretamente à ferramenta local 12.8.2 como se fosse um ganho controlado. [Evidências e links dos relatórios](evidencias/desempenho-2026-12-02/pagespeed-external-baseline.json).

## Correções implementadas nesta continuidade

- A introdução da home não fica mais com opacidade zero esperando hidratação, temporizador e animação para aparecer. O título, texto e botões vêm visíveis no HTML inicial; layout e ações continuam iguais.
- A imagem principal do produto carrega imediatamente com prioridade alta. A compilação atual do Next/React emite também o preload responsivo com `fetchpriority=high`, verificado no HTML e no navegador. A opção segue a orientação da documentação instalada de usar `loading="eager"`/`fetchPriority="high"` sem combinar a propriedade `preload` do componente.
- Nenhuma mudança em preços, estoque, benefício, autenticação, pagamentos, permissões ou banco.

Build e TypeScript passaram, 230 testes de lógica passaram (um HTTP condicional ignorado), lint dos dois componentes passou. Verificação do HTML da home, login e produto passou. Home em 320, 390 e 1440 px, imagem em 390/1440 px e abertura/fechamento do zoom passaram, sem transbordamento horizontal. As imagens do catálogo foram conferidas carregadas; os tamanhos temporários foram restaurados.

O diagnóstico local posterior à primeira correção ainda teve LCP 5,367 s, sem demonstrar a meta de 2,5 s nesse computador. Uma comparação com o endereço público é de origens diferentes; o resultado não foi apresentado como ganho quantitativo. [Registro local com avisos e limites](evidencias/desempenho-2026-12-02/hero-visible-local.json).

## Resultado depois da publicação

| Página | Desempenho mobile | Acessibilidade automatizada | Boas práticas | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | **99** | 100 | 100 | 100 | **0,901 s** | 63 ms | 0,066 |
| Produto Equilibrium | **94** | 100 | 100 | 100 | **2,561 s** | 149 ms | 0,075 |

Relatórios completos do mesmo serviço externo e versão 13.6.0, após a publicação: [home](https://pagespeed.web.dev/analysis/https-ozonteck-recife-netlify-app/151w1gwriskgkkyy2bwx32?form_factor=mobile) e [produto](https://pagespeed.web.dev/analysis/https-ozonteck-recife-netlify-app-produto-CAP-WO3-EQ-300/078znr5s2f60oyavnql807?form_factor=mobile). [Evidência sanitizada](evidencias/desempenho-2026-12-02/pagespeed-external-final.json).

As notas passaram de 95/90 para 99/94 nas amostras observadas, sem tratar duas execuções como experimento causal controlado. A home atingiu a meta de LCP nessa medição; o produto ficou 61 ms acima de 2,5 s, portanto a meta não é declarada atingida nele. CLS do produto variou de 0,003 para 0,075, ainda abaixo de 0,1; não foi ocultado em favor da melhora de nota. Nenhuma proteção do computador foi desabilitada e não houve cache de dados privados ou preços.

## Google — leitura de consulta

Nova leitura somente de consulta no Search Console confirmou home indexada e HTTPS, mas o último rastreamento continua em 30/10/2026 às 07:06:28. Não foi repetida a solicitação já recusada por cota nesta data. Nome e indexação continuam sujeitos à próxima leitura do Google; nenhuma configuração adicional foi inventada para garantir primeira posição.

## Verificações externas que não foram fabricadas

Não houve compra real com débito, teste físico de iPhone/Android ou pesquisa com pessoas. Fotos/rótulos completos ainda ausentes não foram completados por suposição.
