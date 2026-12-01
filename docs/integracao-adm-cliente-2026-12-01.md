# Integração entre administração, cliente e e-mails

## Alteração desta etapa

A versão anterior consultava a maioria das listas a cada trinta segundos; somente produtos estavam habilitados na publicação Realtime. Foi acrescentado um canal compartilhado de sinais de atualização, com recuperação ao voltar à aba e à conexão. As consultas periódicas continuam como recuperação quando o sinal não chega.

O sinal contém somente assunto, público, revisão e identificadores técnicos. Não replica mensagens, endereços, dados de pagamento ou tabelas privadas de preços. Cada tela consulta novamente sua fonte, com as permissões originais. Conta, administrador e visitante recebem apenas seus sinais permitidos; os sinais privados exigem a segunda etapa quando configurada. O código descarta eventos de uma conexão anterior ao trocar de conta.

| Função | Conexão implementada |
| --- | --- |
| Atendimento aberto ou respondido | Atendimento da própria conta, lista administrativa e central de avisos atualizados; rascunho de resposta preservado durante as consultas. E-mail separado para cliente e loja pelo mecanismo existente. |
| Interesse | Registro específico, filtro e contadores administrativos atualizados. Os dois avisos por e-mail continuam pela fila persistida e chamada imediata do formulário. |
| Pedido e pagamento | Visão geral, auditoria, resumo, detalhes abertos, relatório, carteira de clientes, último pedido e lista do cliente recebem a atualização. Consulta do pagamento reconfere o servidor; o sinal não aprova cobranças. |
| Preparação, envio, entrega e retirada | Alteração persistida do pedido invalida os painéis relacionados e a conta do titular; eventos de e-mail existentes continuam condicionados ao estado verdadeiro. |
| Ativação do benefício | Carteira e detalhe administrativo se atualizam; a própria conta reconsulta a tabela e seus preços. Tabelas de preços não foram abertas para leitura direta do navegador. |
| Tabela de consultor | Salvamento na tabela geral atualiza os preços das contas beneficiadas, preservando o preço comum quando não há redução. |
| Catálogo e categorias | Lista administrativa, vitrine e busca reconsultam os registros. Ficha aberta atualiza dados do servidor sem navegação completa, incluindo estoque, preço comum e descrição. |
| Avaliações | Registro e moderação atualizam as listas administrativas e a seção pública de avaliações quando aberta. Sinal público não inclui conteúdo nem identificação do avaliador. |
| Lembretes | Duas telas administrativas podem acompanhar a alteração. Mantido o escopo informado na tela: lembretes internos não enviam mensagens comerciais automaticamente. |
| Perfil | Alterações relevantes atualizam a identificação e a conferência de acesso administrativo. |
| Recuperação de e-mails | Agendamento passou de um registro para um lote pequeno de até quatro, sequenciais e com janela curta de início. Permanecem as travas, prioridades, limites diários, espera de nova tentativa e bloqueio de confirmação SMTP incerta. |

## Evidências antes da publicação

- Migração `202612010001_store_update_signals.sql` instalada no banco real com checksum conferido; quatorze fontes geram sinais. Nenhum cadastro, estoque ou pedido foi modificado para instalar a migração.
- RLS e privilégios reais conferidos: navegador não pode escrever sinais nem executar sua função emissora. Tabelas transacionais privadas continuam fora da publicação.
- Sonda pública real: assinatura registrada no servidor e sinal recebido em **354 ms**, sem mudança em registro de origem. A primeira sonda não recebeu o sinal dentro do prazo; a seguinte, com o registro da assinatura conferido, passou. Não se atribuiu uma causa definitiva ao primeiro atraso.
- Testes principais: **210 passaram**, zero falhas e um teste HTTP condicionado fora da execução local.
- Componentes: **92 passaram**, incluindo preservação do rascunho ao receber atualização de atendimento.
- Compilação de produção e TypeScript passaram. A revisão encontrou uma incompatibilidade da memoização na carteira de clientes; a consulta foi corrigida, e o lint desse código passou. O lint abrangente manteve quatro avisos anteriores de navegação em outros componentes, sem erros novos remanescentes.
- Verificação SQL descartável: isolamento de titular, terceiro, visitante, administrador e segunda etapa; proibição de sinais forjados; manutenção dos dois e-mails de resposta; atualização após exclusão e moderação.
- Arquivo de conferência remota: [verificacao-sincronizacao-2026-12-01.json](verificacao-sincronizacao-2026-12-01.json).

Publicação e ensaio visual da resposta real serão registrados abaixo após sua execução. Os testes locais não representam recebimento em caixa de entrada nem homologação de cobrança.

## Demanda adicional: nome no Google

O usuário pediu que o nome mostrado acima do resultado seja **Ozonteck Recife**, em vez de Netlify, e que a loja seja encontrada pela busca da marca. A versão pública anterior já passou na conferência HTTP de `WebSite.name`, `og:site_name`, título, ícones e permissão de rastreamento com essa identidade. O resultado fotografado conserva o título e o texto antigos indexados pelo Google.

A próxima ação é conferir a propriedade no Search Console e, se disponível, solicitar o novo rastreamento da página inicial. O Google escolhe automaticamente o nome exibido e a posição; marcação correta e pedido de rastreamento não garantem mudança imediata nem primeiro lugar. Nenhum domínio ou anúncio foi comprado.

Referências oficiais: [nome do site](https://developers.google.com/search/docs/appearance/site-names), [pedido de novo rastreamento](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl), [Postgres Changes e autorização](https://supabase.com/docs/guides/realtime/postgres-changes).
