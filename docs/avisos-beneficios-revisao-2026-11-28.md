# Avisos, benefícios e administração — 28/11/2026

Continuação do commit `265ce93`. Este registro descreve o incremento atual; não substitui as evidências e os limites das etapas anteriores.

## Resultado implementado

- Busca compartilhada entre desktop e celular com miniaturas, categoria e preço da conta. Seis imagens carregadas foram conferidas no Chrome; na busca mobile foi aberto um produto a partir da sugestão.
- Benefício ativo indicado na conta. Cards, sugestões e produto usam a mesma apresentação: preço comum riscado, preço menor verde e percentual somente quando existe redução real. Valores iguais não recebem desconto fictício. Nenhuma tabela comercial ou autorização de cliente foi alterada para testar a interface.
- Uma tabela geral de consultor para todas as contas autorizadas. O servidor deixa de aplicar exceções individuais e recusa novas gravações desse tipo. Linhas históricas permanecem preservadas. A carteira continua com o controle de ativar/desativar; a tabela geral ganhou cartões responsivos, explicação direta e filtro “Sem preço especial”. Isso não sincroniza preços com o escritório da fabricante.
- Central de avisos administrativa com atividades persistentes, contador de não lidas, marcação de leitura, atalhos para atendimentos/interessados, pedidos pagos recentes, compras alteradas, atualização e recuperação de falhas. Layout fixo no celular e ancorado ao sino no desktop.
- Interesses e atendimentos geram avisos para a loja e para o titular da conta. Recebimento e resposta de atendimento também ficam na central administrativa. O envio imediato usa autenticação, leitura sujeita a RLS/MFA, referência validada e fila limitada ao registro autorizado; não aceita destinatário fornecido pelo navegador. A função agendada conserva tentativas, bloqueios e limite diário. O cliente recebe no e-mail verificado da sua conta.
- Mensagens de formulário distinguem registro salvo, envio aceito pelo SMTP, envio pendente e configuração indisponível. Uma falha de e-mail não faz o usuário repetir um cadastro já salvo. Interesses antigos não foram reenviados em lote. Atualizações do interessado preservam o andamento administrativo, com filtro “Todos os registros” para localizar contatos anteriores.
- Último pedido ordenado de forma determinística. O resumo considera aprovação financeira, retirada e entrega e abre os detalhes daquele pedido no histórico. Um pedido antigo sem aprovação não recebe progresso fictício de entrega.
- Auditoria com título antes dos indicadores, remoção de resumos/históricos duplicados, cartões, estados de erro com nova tentativa, busca e ação “Ver pedido” mais claras, avaliações em seção expansível e proteção contra respostas de consultas antigas. Totais e indicadores usam a regra compartilhada de venda confirmada.
- Controles de sessão distinguem saída local e encerramento das outras sessões, identificam melhor o navegador e impedem gravações duplicadas. O prazo de validade dos tokens já emitidos continua explicitado; não é apresentada uma lista fictícia de dispositivos.
- Corrigida a leitura por voz para não interceptar cliques em campos, botões, links e outros controles interativos.

## Banco e compatibilidade

Aplicadas e registradas por checksum:

1. `202611280001_contact_notifications.sql`: fila para ambos os destinatários, avisos administrativos protegidos, leitura por RPC e reclamação de envio por registro.
2. `202611280002_global_consultor_prices.sql`: preço comum ou tabela global, sem novas exceções pessoais.
3. `202611280003_order_notification_kinds.sql`: permite os tipos de aviso usados por pagamento aprovado e compra alterada. Corrige a incompatibilidade encontrada na revisão; os gatilhos reais desses eventos passaram no teste descartável.

O worker publicado anteriormente continua usando a assinatura sem argumentos, que exclui os novos trabalhos destinados à loja e os interesses. Isso evita que a versão antiga envie mensagens ao destinatário errado enquanto a publicação está pausada. As novas funções de envio são restritas ao serviço; os avisos administrativos exigem administrador e MFA quando aplicável. Não foram apagados pedidos, cadastros ou histórico de preços.

Reversão deve ser feita por nova migração revisada, preservando dados e fila, e por reversão do código. Não editar migrations já registradas nem remover tabelas para reverter. Cópia privada das funções anteriores está no diretório temporário local, fora da entrega versionada.

## Verificações executadas

- Verificação local completa aprovada: **191 testes principais** (um HTTP condicional ignorado), **73 de componentes e rotas**, **13 roteiros de integração SQL**, **101 controles/26 rotas** na auditoria estática de formulários, lint com zero erros/12 avisos e compilação webpack/TypeScript. Evidência final: `tmp/contact-final-verification/result.json` e respectivos logs. O teste SQL novo executa migrações, gatilhos e worker reais com transporte local; cobre destinatários, repetição, tentativas, isolamento, RLS/MFA, compatibilidade do worker antigo e preços uniformes. O componente real da auditoria também foi exercitado com falha de leitura, nova tentativa e recuperação, sem exibir zero vendas como se a consulta tivesse funcionado.
- Os nove cenários de e-mail de pedido anteriores foram repetidos com transporte MIME local. Essa repetição não enviou e-mails reais.
- Leitura remota dos relatórios comparou a regra da aplicação com SQL independente: 16 registros de origem, uma venda aprovada, oito registros sujeitos à conferência financeira; quantidade e total em centavos coincidiram. Registros não aprovados ficaram fora do total. Nenhum pedido foi corrigido ou aprovado automaticamente.
- Chrome desktop e viewport de 390 × 844: imagens na busca, descontos reais, indicação de benefício na conta e abertura do produto. Sessão comum foi corretamente impedida de acessar `/admin`.
- Um interesse foi enviado pela interface com a identificação `[VERIFICAÇÃO AUTORIZADA — NÃO CONTATAR] Lucas`, usando somente o endereço próprio autorizado. Leitura remota posterior confirmou exatamente um registro, uma mensagem pendente para o titular, uma para a loja e um aviso administrativo. O formulário informou que o envio aguarda configuração. Registro de teste mantido identificado; não foi apagado.

## Limites reais e publicação

- Na prévia local, o envio está desativado e as credenciais SMTP não estão configuradas. Na Netlify, foi possível confirmar a presença dos nomes das variáveis de envio, sem consultar senhas ou chaves. A presença do nome não comprova o valor nem o funcionamento. Uma tentativa de leitura ampla foi bloqueada pela revisão automática; não houve exposição de segredos nem contorno.
- A Netlify ainda apresenta produção em `8558a5e`, publicações pausadas por créditos e deploy desabilitado. O incremento atual não está publicado. Portanto, chegada dos novos avisos nas duas caixas e execução agendada em produção continuam sem comprovação. Não foi usado o Gmail para simular envio do site.
- A conta autenticada nesta conferência é cliente; a aparência final do painel atual com sessão administrativa não foi reinspecionada no navegador. Seus componentes, regras e erros passaram nas verificações locais. Encerramento de sessões reais não foi executado, para não desconectar usuários; os testes exercitam o componente com respostas controladas do provedor.
- Instalação PWA em aparelho, Safari/iOS, medições em aparelho e cadeia pública de pagamento/webhook continuam com os limites registrados em `mobile-browser-review-2026-11-28.md` e `pendencias-executadas-2026-11-28.md`. A restrição de débito do provedor, compensação de boleto, confirmações comerciais ainda não recebidas e conferência financeira histórica não são certificadas por esta entrega.
- Quantidade provisória **9999 mantida**, sem alegação de estoque físico ao consumidor. Pesquisa formal com participantes permanece deliberadamente para depois do lançamento.

Prévia no computador: `http://localhost:3017/`. No celular, na mesma rede Wi-Fi: `http://192.168.100.8:3018/`. São servidores locais e dependem deste computador ligado. Não correspondem à versão publicada.
