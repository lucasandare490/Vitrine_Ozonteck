# Mercado Pago — configuração e validação em 2 de dezembro de 2026

Atualização: lote publicado em `main@5ceaa54`, com sondas assinadas aprovadas nos receptores públicos de produção e de teste. O usuário concluiu a validação e o URL de teste foi salvo e reaberto no painel, com apenas Order (Mercado Pago) marcado. A simulação oficial chegou ao servidor, mas foi recusada com 401; nova medição permaneceu 93/100. Falta conferir/configurar a assinatura de teste e validar a entrega. O crédito fictício passou também pelo SDK do navegador e pelo identificador antifraude real do teste. O boleto teve aprovação simulada no painel oficial, confirmada por consulta independente. Débito não foi aprovado: a API retornou `payment_method_not_allowed_for_collector`.

## Painel e ambiente de produção

- Aplicação Ozonteck Recife da Ozonlife, Checkout Transparente via Orders API, site público correto e setor Estética e beleza. Não foram alteradas credenciais, permissões OAuth, contas, taxas ou condições comerciais.
- Notificação de produção já configurada em `https://ozonteck-recife.netlify.app/api/webhook/orders`, evento **Order (Mercado Pago)** e assinatura secreta existente. Não foi redefinida a assinatura nem apontado um evento de teste ao banco real.
- Consulta somente de leitura confirmou que o token de produção corresponde à conta brasileira e à aplicação configuradas e não pertence a vendedor fictício. Evidência: `payment-production-identity-2026-12-02.json`.
- A conferência do endpoint publicado recusou assinatura incorreta com 401 e recusou um evento propositalmente incompatível, apesar de corretamente assinado, com 400. Nenhum pedido foi consultado ou modificado nesse teste. Evidência: `payment-webhook-config-2026-12-02.json`. Isso não prova entrega espontânea de webhook do Mercado Pago.
- Dados de qualidade salvos: uma marca, um país, uma conta, crédito/débito/Pix/boleto implementados e 3DS. Isso registra funcionalidades existentes; não habilita meios recusados nem certifica sua elegibilidade.

## Mudanças no checkout

- Os itens enviados ao provedor vêm dos produtos e dos preços resolvidos no servidor: código, nome, unidades compradas, preço unitário em centavos e categoria. A soma precisa corresponder ao valor cobrado. O estoque provisório 9999 não é enviado como quantidade comprada.
- Categorias `fashion` (saúde/beleza) e `others` consultadas no catálogo público `/item_categories`; nutracêuticos e categorias não reconhecidas usam `others`.
- Telefone normalizado a partir dos dados já informados na compra. Nome na fatura dos cartões: **OZONTECK**. Captura de cartões `automatic_async`, preservando 3DS `on_fraud_risk` e `liability_shift: required`.
- Script oficial de segurança carregado apenas no fluxo de dados/pagamento da lista. O identificador do dispositivo segue pelo cabeçalho do SDK `meliSessionId`, sem ser salvo no pedido, incluído no corpo da order ou registrado nos logs.
- O teste real gerou um identificador de 231 caracteres. O limite inicial de 200 foi corrigido para 2048 caracteres ASCII imprimíveis, com rejeição de controles, quebras de linha e excesso de tamanho. Se o script estiver bloqueado e não gerar identificador, nenhum identificador artificial é criado.
- Uma recomendação genérica do painel para `additional_info.payer.registration_date` foi experimentada somente em homologação: a API recusou com `unsupported_properties`. O campo foi retirado do código final, sem inventar outra estrutura ou dados de cliente.
- Pagamentos antigos mantêm o vínculo ao provedor original; assinatura, autenticação, RLS, reserva, conciliação e proteção contra repetição permanecem.

## Evidência no provedor

1. Boleto emitido, consultado e depois aprovado ficticiamente no painel: `payment-boleto-panel-simulation-2026-12-02.json`.
2. Crédito de teste aprovado com itens/telefone/descrição e captura atualizados: `payment-config-credit-2026-12-02.json`.
3. SDK JS V2 real, campos protegidos do cartão, geração de token e identificador do dispositivo, envio pelo SDK de backend e consulta independente: **approved / accredited**. Evidência: `payment-browser-provider-2026-12-02.json`.

O roteiro de navegador só escuta em loopback, confirma vendedor `test_user` brasileiro e aplicação antes de servir a página, restringe cartão e titular fictícios oficiais, limita a uma criação e encerra após 15 minutos. Não lê `.env` de produção, Supabase ou SMTP. Não houve cobrança real, pedido na loja ou e-mail nessa conferência.

## Avaliação de qualidade

A medição oficial inicial foi **53/100**, usando boleto sem os dados adicionais. Após as correções, o crédito fictício recebeu **81/100**: itens, valores, nome/categoria e responsabilidade 3DS reconhecidos. Transcrições sanitizadas: `mercadopago-quality-initial-2026-12-02.txt` e `mercadopago-quality-updated-2026-12-02.txt`.

Na medição de 81, o token havia sido gerado pelo roteiro de backend, sem o identificador do navegador. Depois da aprovação pelo navegador, a aba anterior ainda autenticada permitiu uma nova medição oficial: **93/100**, reconhecendo o SDK frontend e o identificador do dispositivo. Evidência: `mercadopago-quality-final-2026-12-02.txt`, order `ORDTST01M8V2NCDAPN1QZ96G047HDA6W`.

Restaram um requisito (notificações do ambiente de teste) e uma recomendação (data de cadastro). O destino de produção está configurado e sua proteção foi verificada separadamente. Não foi criada uma notificação de teste para o banco de produção apenas para aumentar a nota, nem reinserido o campo que a API recusou. Uma aba nova pediu código de validação, mas não foi necessário solicitar outro código ao usuário: a medição foi concluída na aba já aberta.

## Verificações executadas

- 227 testes de lógica passaram; um teste HTTP condicional ficou ignorado. 103 testes de componentes passaram.
- Os 16 testes direcionados de requisição, identidades, recuperação e cabeçalho passaram após a correção do limite. Cobrem total divergente, quantidade inválida, idempotência, controles no cabeçalho e identificador comprido.
- O roteiro de integração real, com vendedor fictício e PostgreSQL descartável, passou por emissão/repetição de boleto, cancelamento, compra substituta, crédito aprovado/recusado, conciliação assinada, estoque e estorno parcial/total. Mensagens para cliente e loja foram capturadas como MIME local, sem entrega a destinatários reais. Log: `tmp/performance-2026-12-02/checkout-config-integration.log`.
- TypeScript e verificações estáticas direcionadas passaram. A compilação e a atualização da prévia local são registradas no log `tmp/performance-2026-12-02/build-payment-config-final.log`.
- Desempenho mobile está documentado separadamente em `desempenho-mobile-2026-12-02.md`: houve melhora, porém o LCP de laboratório ainda supera o ideal. Não há medição nova de desempenho atribuída a estas alterações exclusivas do checkout.

## Limites que permanecem

- O Mercado Pago ainda recusa o débito para o coletor de teste; não existe confirmação de habilitação em produção. Diagnóstico: `payment-debit-recheck-2026-12-02.json` e `payment-debit-capability-2026-12-02.json`.
- A nota oficial observada nesta rodada é 93/100. O destino HTTPS isolado `https://ozonteck-recife.netlify.app/api/webhook/orders/test` foi publicado e passou nas sondas próprias assinadas. O URL foi salvo no painel de teste, porém a simulação oficial recebeu 401. A configuração privada `MP_ORDERS_TEST_WEBHOOK_SECRET` ainda não existe na Netlify; está preparado um rascunho marcado como segredo, somente para o contexto da publicação que serve esse receptor. A revisão automática rejeitou copiar a assinatura de teste; foi solicitada autorização específica antes de lê-la/salvá-la. Uma tentativa anterior de comparação por clipboard foi inconclusiva e não foi tratada como prova de igualdade/diferença. O segredo de produção não foi redefinido ou salvo, nem foi enfraquecida a validação. Evidência: `evidencias/fechamento-2026-12-02/mercadopago-test-webhook-attempt.json`.
- Não houve pagamento real, teste físico em iPhone/Android ou homologação comercial pelo provedor.

Referências: [melhorar aprovação](https://www.mercadopago.com.br/developers/en/docs/checkout-api-orders/payment-management/improve-payment-approval/recommendations), [migração e dados de Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/resources/migrate-payments-to-orders), [3DS](https://www.mercadopago.com.br/developers/en/docs/checkout-api-orders/payment-management/integrate-3ds).
