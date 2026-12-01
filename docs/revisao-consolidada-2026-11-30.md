# Revisão consolidada — 30/11/2026

**Atualização de 01/12/2026:** aplicação **`052a8e8` publicada**, com sinais de atualização entre painel e conta do cliente. Interesse, abertura e resposta de atendimento tiveram recebimento comprovado nas duas caixas. A resposta apareceu no cliente sem recarga em cerca de 1,2 segundo. Relatório e CSV foram confrontados com o banco. Veja o [registro atual da integração](integracao-adm-cliente-2026-12-01.md) e a [prova do ensaio publicado](teste-fluxos-publicados-2026-12-01.json). A [publicação anterior](publicacao-verificacao-final.md) conserva o histórico da etapa `4675252`.

## Concluído nesta continuação

- **Sete vídeos analisados:** seis rótulos individuais e uma visão geral. Os seis capilares já cadastrados receberam pH, finalidade descrita na embalagem, precauções, sequência das máscaras e ingredientes destacados legíveis. Shampoo Equilibrium e Detox: pH 4,5–5,5. Máscaras: pH 3,8–4,8. Sequência numerada: Amino Repair (1), Protein Force (2), Lipid Control (3), Hydra Balance (4). As máscaras mantêm pausa de cinco minutos. A lista de ingredientes é explicitamente parcial: a resolução dos vídeos não permite transcrever com segurança todas as linhas pequenas.
- **Dados salvos no banco real:** somente a descrição desses seis produtos foi atualizada. A comparação integral preservou preços, estoque, fotos, identidade e outros produtos. Resultado: `rotulos-videos-resultado-2026-11-30.json`. As oito novas identidades continuam cadastradas; não houve novo cadastro duplicado.
- **Avisos administrativos:** filtro de não lidas e paginação tornam acessíveis registros além dos vinte recentes. Avisos de interesse, atendimento e pedido abrem e destacam o registro exato, mesmo fora do filtro inicial. A leitura automática só é confirmada depois de carregar o destino correspondente; falhas oferecem nova tentativa. A navegação entre pedidos na mesma tela acompanha a referência atual.
- **E-mails:** conclusão exige os dois destinatários do evento mais recente, conferidos na fila persistida. Há distinção entre aceite completo, parcial, falha definitiva, nova tentativa, configuração ausente e confirmação incerta. Falha de consulta não é apresentada como envio concluído. O registro do formulário permanece salvo independentemente do envio.
- **Proteção da fila:** preservado o teto existente de cem registros enviados/tentados por 24 horas; contatos ocupam até quarenta vagas e até seis por conta, reservando capacidade para transações. Registros limitados ficam pendentes. Pagamentos têm prioridade. Pagamento aprovado com revisão de estoque gera aviso verdadeiro para cliente e loja, além da central administrativa. Versões antigas do despachante não podem consumir esse novo evento.
- **Links dos e-mails:** a loja abre o pedido, interessado ou atendimento específico. O cliente abre seu próprio atendimento, inclusive antigo, com verificação de titularidade; o retorno após login conserva a referência.
- **Sessões da conta:** lista real e paginada das próprias sessões, navegador estimado, indicação da sessão atual e confirmação para encerrar outra sessão individualmente. A sessão atual e as sessões de terceiros não podem ser encerradas por essa ação. Exige autenticação válida e segunda etapa quando configurada. Não expõe IP, senhas ou tokens. O acesso já emitido pode continuar válido até expirar.

As migrações `202611300001_contact_delivery_completion.sql` e `202611300002_account_sessions.sql` foram aplicadas e tiveram checksum, permissões e restrições conferidos no banco real. A aplicação não encerrou sessões nem reenviou histórico. Resultado: `continuidade-verificacao-2026-11-30.json`.

## Pedidos anteriores preservados

| Pedido | Situação no código atual |
| --- | --- |
| Busca com fotos, desktop e celular | Miniaturas e preço compartilhado por conta; correções de layout anteriores preservadas. |
| Benefício comercial | Nome permanece na cor padrão; quando há desconto real, preço comum riscado, novo preço verde e percentual. Valores iguais não recebem percentual fictício. Conta indica benefício ativo. |
| Tabela de consultor | Tabela geral para contas autorizadas e ativação pela carteira; não altera preços automaticamente a partir de outras lojas. |
| Interesse e atendimento | Persistência no banco, titularidade, consentimento, resposta e aviso administrativo; estado de e-mail agora mais preciso. |
| Último pedido | Ordenação determinística, estado coerente com pagamento, entrega/retirada e abertura dos detalhes. |
| Auditoria e relatório de vendas | Regras compartilhadas de venda confirmada, filtros, histórico, erro e recuperação; pedidos antigos sem comprovação não foram artificialmente conciliados. |
| Dispositivos | Controles em conjunto preservados; acrescentadas lista real e revogação individual de outra sessão. |
| Novos produtos | Oito já registrados com fotos oficiais; Visaris mantém informações das fotos anteriores e os seis capilares foram enriquecidos com os vídeos atuais. |
| Computador e celular | Componentes responsivos compartilhados e prévias da mesma compilação; teste físico completo não foi certificado nesta etapa. |
| Entrada em conta mostrando versão antiga | Correção do retorno de login para a mesma prévia preservada. Versão atual publicada no endereço público; conta autenticada conferida com indicação de benefício, preço original riscado e percentual. |

## Verificações

- Testes unitários: **202 passaram, zero falhas**; um teste HTTP condicionado a variável permanece fora dessa execução. A prova HTTP das oito fichas foi executada separadamente.
- Testes de componentes: **91 passaram**, incluindo os links específicos de atendimento e o retorno após login.
- **16 verificações SQL de integração passaram** em banco descartável, incluindo posse de sessões, segunda etapa, revogação individual, permissões, limites de envio, prioridade financeira e proteção contra versões antigas.
- Compilação de produção e TypeScript aprovados após corrigir os erros encontrados. Revisão de código sem erros; dois avisos de navegação já existentes em AccountSecurity permanecem. Diff sem erros de whitespace.
- HTTP: oito fichas, oito imagens otimizadas e oito entradas no sitemap; os dados novos dos seis rótulos foram encontrados nas respostas das páginas. Arquivo: `verificacao-novos-produtos-2026-11-30.json`.
- Evidências locais em `tmp/final-video-review-2026-11-30/` e arquivos `tmp/final-*-followup.log`. O primeiro relatório conserva as falhas iniciais; os registros de seguimento documentam sua resolução, sem apagar esse histórico.

## O que permanece sem comprovação final

1. **Google:** nome `Ozonteck Recife`, metadados e rastreamento conferidos na versão publicada. A indexação ainda utilizava leitura de 30/10; solicitação individual recusada por cota diária. Sitemap atualizado reenviado e aceito em 01/12. Próxima leitura, nome escolhido no resultado e posição continuam dependentes do Google.
2. **Demais transações comerciais:** abertura e resposta do administrador comprovadas nas duas caixas; notificações, protocolo, situação resolvida, atualização da tela do cliente e CSV conferidos. Isso não homologa novas cobranças nem recebimento de todos os tipos de evento de pagamento por e-mail, que continuam condicionados ao provedor e às situações reais abaixo. Não houve reenvio em massa do histórico.
3. **Pagamento e histórico:** continuam sem nova comprovação a liberação de débito pelo provedor, compensação de boleto e os oito pedidos antigos sem documento suficiente. Não houve cobrança real nem criação de aprovações artificiais.
4. **Aparelhos físicos:** busca e ficha de produto foram conferidas no navegador em largura de celular, sem rolagem horizontal; o selo da hospedagem que cobria a navegação foi desativado na configuração oficial. Lista paginada de sessões reais conferida; nenhuma sessão do usuário foi encerrada para testar. Instalação física e desempenho em Android/iPhone continuam sem certificação.
5. **Conteúdo restante:** faltam trechos integralmente legíveis da composição dos capilares e o rótulo completo do Supremo 100 ml. Isso não impede os cadastros já ativos; não foram inventadas informações.

**Endereço público atualizado:** https://ozonteck-recife.netlify.app/ . Publicação `6b0e765010dcdd7aef54df50`, aplicação `main@052a8e8`. Prévias locais reiniciadas com a mesma compilação: computador `http://localhost:3017/`; celular na mesma rede `http://192.168.100.8:3018/`, dependentes deste computador ligado.
