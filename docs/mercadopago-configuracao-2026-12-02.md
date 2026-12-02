# Mercado Pago — configuração e validação em 2 de dezembro de 2026

A correção final foi publicada em produção como `b596514`, no deploy [6b103fb593f7014c8a2d3a8e](https://app.netlify.com/projects/ozonteck-recife/deploys/6b103fb593f7014c8a2d3a8e), confirmado como concluído pela Netlify às 12:57:42 locais. A avaliação **100/100** corresponde ao teste fictício documentado; a correção usa a mesma conversão de dados no checkout publicado, com a data real obtida da autenticação no servidor.

Atualização: após os lotes publicados `5ceaa54` e `6b10373bdb7f0bf8d0bdaafb`, a entrega automática HTTP 200 levou a avaliação a 98. A estrutura correta da data de cadastro foi identificada no exemplo oficial e validada em novo crédito fictício: **100/100, Ideal, todos os 14 requisitos e as 7 recomendações atendidos**. A proteção de produção foi preservada. O boleto teve aprovação simulada no painel oficial, confirmada por consulta independente. Débito não foi aprovado: a API retornou `payment_method_not_allowed_for_collector`.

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
- A primeira tentativa da data de cadastro usou um objeto `payer` aninhado em `additional_info` e foi recusada. O exemplo oficial de Orders usa a chave literal `payer.registration_date` dentro de `additional_info`; essa estrutura foi aceita em homologação e reconhecida pela avaliação. O checkout envia a data de criação obtida por `auth.getUser` no servidor, quando válida e não futura. Dados forjados no corpo do checkout não substituem a data da sessão; visitantes não recebem data inventada.
- Pagamentos antigos mantêm o vínculo ao provedor original; assinatura, autenticação, RLS, reserva, conciliação e proteção contra repetição permanecem.

## Evidência no provedor

1. Boleto emitido, consultado e depois aprovado ficticiamente no painel: `payment-boleto-panel-simulation-2026-12-02.json`.
2. Crédito de teste aprovado com itens/telefone/descrição e captura atualizados: `payment-config-credit-2026-12-02.json`.
3. SDK JS V2 real, campos protegidos do cartão, geração de token e identificador do dispositivo, envio pelo SDK de backend e consulta independente: **approved / accredited**. Evidência: `payment-browser-provider-2026-12-02.json`.

O roteiro de navegador só escuta em loopback, confirma vendedor `test_user` brasileiro e aplicação antes de servir a página, restringe cartão e titular fictícios oficiais, limita a uma criação e encerra após 15 minutos. Não lê `.env` de produção, Supabase ou SMTP. Não houve cobrança real, pedido na loja ou e-mail nessa conferência.

## Avaliação de qualidade

A medição oficial inicial foi **53/100**, usando boleto sem os dados adicionais. Após as correções, o crédito fictício recebeu **81/100**: itens, valores, nome/categoria e responsabilidade 3DS reconhecidos. Transcrições sanitizadas: `mercadopago-quality-initial-2026-12-02.txt` e `mercadopago-quality-updated-2026-12-02.txt`.

Na medição de 81, o token havia sido gerado pelo roteiro de backend, sem o identificador do navegador. Depois da aprovação pelo navegador, a aba anterior ainda autenticada permitiu uma nova medição oficial: **93/100**, reconhecendo o SDK frontend e o identificador do dispositivo. Evidência: `mercadopago-quality-final-2026-12-02.txt`, order `ORDTST01M8V2NCDAPN1QZ96G047HDA6W`.

Na etapa de 93, restaram um requisito (notificações do ambiente de teste) e uma recomendação (data de cadastro). Após a configuração da assinatura específica e a entrega automática HTTP 200, a medição foi repetida na aba autenticada existente com `ORDTST01M8VNNKE72V4ZS78QQPD8A4HH`. O painel confirmou **98/100**, rótulo **Perto do ideal**, **0 de 14 requisitos pendentes** e **1 de 7 recomendações pendente**. A recomendação restante vale dois pontos e pede `additional_info.payer.registration_date`, recusado pela API no teste documentado. Nenhum evento fictício foi enviado ao banco de produção e o campo incompatível não foi reinserido. Evidência final: `evidencias/fechamento-2026-12-02/mercadopago-quality-98.json`.

## Verificações executadas

- 227 testes de lógica passaram; um teste HTTP condicional ficou ignorado. 103 testes de componentes passaram.
- Os 16 testes direcionados de requisição, identidades, recuperação e cabeçalho passaram após a correção do limite. Cobrem total divergente, quantidade inválida, idempotência, controles no cabeçalho e identificador comprido.
- O roteiro de integração real, com vendedor fictício e PostgreSQL descartável, passou por emissão/repetição de boleto, cancelamento, compra substituta, crédito aprovado/recusado, conciliação assinada, estoque e estorno parcial/total. Mensagens para cliente e loja foram capturadas como MIME local, sem entrega a destinatários reais. Log: `tmp/performance-2026-12-02/checkout-config-integration.log`.
- TypeScript e verificações estáticas direcionadas passaram. A compilação e a atualização da prévia local são registradas no log `tmp/performance-2026-12-02/build-payment-config-final.log`.
- Desempenho mobile está documentado separadamente em `desempenho-mobile-2026-12-02.md`: houve melhora, porém o LCP de laboratório ainda supera o ideal. Não há medição nova de desempenho atribuída a estas alterações exclusivas do checkout.

## Limites que permanecem

- O coletor fictício recusou o débito, mas a consulta posterior da conta real retornou **Elo Débito ativo**, sem criar cobrança. O catálogo real não é prova de aprovação de uma transação; não foi identificada uma configuração que o usuário precise alterar. Evidências: `payment-production-methods-2026-12-02.json`, `payment-debit-recheck-2026-12-02.json` e [continuidade](debito-desempenho-continuidade-2026-12-02.md).
- Após autorização do usuário, `MP_ORDERS_TEST_WEBHOOK_SECRET` foi salva como segredo privado na Netlify, no contexto que atende o URL público de teste. A atualização da hospedagem foi concluída sem redefinir a assinatura de produção ou mudar código comercial. O SDK seguro criou `ORDTST01M8VNNKE72V4ZS78QQPD8A4HH` com vendedor e cartão oficiais fictícios; consulta independente confirmou `approved/accredited`. O callback automático chegou às 12:23:51 locais com HTTP 200, em 350 ms, confirmado no observability da Netlify. O receptor não possui dependências de banco, estoque ou e-mail. Evidências: `payment-webhook-delivery-source-2026-12-02.json` e `evidencias/fechamento-2026-12-02/mercadopago-automatic-webhook.json`.
- A nota oficial final observada é **100/100**, com zero requisitos e zero recomendações pendentes. A avaliação de 98 e a rejeição inicial da estrutura aninhada foram preservadas como histórico, superadas pela prova `evidencias/fechamento-2026-12-02/mercadopago-quality-100.json` e pelo crédito `payment-registration-quality-source-2026-12-02.json`. A conclusão inicial de incompatibilidade geral foi corrigida após pesquisa do exemplo oficial. A recusa inicial 401 e a comparação inconclusiva por clipboard também não são o estado final da entrega.
- Não houve pagamento real, teste físico em iPhone/Android ou homologação comercial pelo provedor.

Referências: [melhorar aprovação](https://www.mercadopago.com.br/developers/en/docs/checkout-api-orders/payment-management/improve-payment-approval/recommendations), [migração e dados de Orders](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/resources/migrate-payments-to-orders), [3DS](https://www.mercadopago.com.br/developers/en/docs/checkout-api-orders/payment-management/integrate-3ds).

O endereço de homologação permanece técnico: não é outra loja, não muda o endereço dos clientes e não transforma o checkout em modo de teste. O checkout de produção conserva seu receptor `/api/webhook/orders`, token, identidade do vendedor, conciliação e assinatura próprios. O roteiro temporário em loopback foi encerrado após a prova automática.
