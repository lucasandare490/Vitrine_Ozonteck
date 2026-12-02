# Débito e boleto — verificação de 2 de dezembro de 2026

## Resultado verificável

O fluxo técnico de boleto passou na conta fictícia do provedor e nas rotas atuais da aplicação com banco descartável. A aprovação de débito permanece não comprovada: o provedor recusa a conta de teste com `payment_method_not_allowed_for_collector`. Não houve cobrança real, alteração de credencial, habilitação artificial de pagamento ou gravação de pedido na loja.

### Boleto

- Uma criação nova com o construtor de requisição da aplicação retornou `action_required / waiting_payment`.
- A consulta independente por ID confirmou o estado, o código digitável e o link de boleto; o normalizador da aplicação apresentou `pending`.
- Evidência: `payment-boleto-recheck-2026-12-02.json`.
- A documentação oficial de [teste de boleto](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/boleto) define esse estado pendente como o resultado esperado da homologação e distingue a liquidação efetiva. Não se deve tratar pagamento real de boleto como uma alteração de código obrigatória para concluir esse teste.
- A simulação oficial de aprovação foi executada no painel Teste autenticado. Uma consulta independente confirmou `processed / accredited` para a order e sua transação. Evidência: `payment-boleto-panel-simulation-2026-12-02.json`. Trata-se de aprovação fictícia, sem liquidação bancária real.
- O endpoint público de simulação encontrado para **Point** pertence à integração presencial e não foi usado para forçar estados de uma order do Checkout Transparente.

### Débito

- Conta brasileira com a marca `test_user` e aplicação explicitamente configurada verificadas antes da tentativa. Somente o cartão Elo fictício da [documentação oficial](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/integration-test/cards) foi utilizado.
- A tentativa voltou a retornar `payment_method_not_allowed_for_collector`; evidência em `payment-debit-recheck-2026-12-02.json`.
- Uma consulta somente de leitura pelo SDK oficial confirma `debelo`, tipo `debit_card`, estado `active`, no catálogo dessa conta. Portanto o identificador usado está coerente com o catálogo. Essa disponibilidade não comprova a elegibilidade do coletor para criar a transação; evidência em `payment-debit-capability-2026-12-02.json`.
- O painel autenticado foi inspecionado: aplicação Ozonteck Recife, Checkout Transparente, API de Orders, Brasil e mesma conta configurada. As configurações básicas/avançadas não expuseram um controle de habilitação do débito. A pesquisa do código nos Logs não encontrou registros pelo texto do erro; isso não invalida a resposta direta da API. A elegibilidade do coletor continua dependendo do provedor. Nenhum chamado foi enviado a terceiros.

## Integração das rotas e mensagens

`scripts/check-orders-checkout.mjs` executa o código real das rotas e do worker em memória, com chamadas ao vendedor fictício verificado, PostgreSQL descartável e captura local de MIME. Isso não significa entrega espontânea de webhook do provedor nem recebimento em Gmail nesta rodada.

A primeira execução revelou que o roteiro ainda chamava a função antiga da fila. O adaptador foi atualizado para `claim_customer_email_v2`, com as migrações atuais de contatos/avisos e verificações distintas dos destinatários cliente/loja. Não houve mudança na fila real para fazer o teste passar.

A nova execução passou:

- boleto emitido, consultado somente pelo titular, repetição idempotente e reserva única;
- cancelamento, liberação da reserva e vínculo de compra substituta;
- recusa e aprovação de crédito de teste, com estados e estoque correspondentes;
- verificação de callback assinado, usando consulta independente ao provedor antes da conciliação;
- estorno parcial e total, com proteção contra devolução indevida de estoque e faturamento incorreto;
- fila atual com captura das mensagens para cliente e loja, MIME e identificadores sem duplicação.

O roteiro SQL de pagamento/estoque também passou nos casos de repetição, expiração, estado antigo, aprovação tardia, valor divergente, pagamento de terceiro e estoque insuficiente. Logs ficam em `tmp/performance-2026-12-02/checkout-integration-current.log` e `payment-stock.log`.

## Limite atual

O bloqueio de débito não foi convertido em sucesso nem contornado por alteração de meio, conta ou status no banco. A liquidação real de boleto e a elegibilidade de produção não são comprovadas por compilação, simulação ou alteração manual do banco. A configuração adicional e seus testes estão detalhados em `mercadopago-configuracao-2026-12-02.md`.
