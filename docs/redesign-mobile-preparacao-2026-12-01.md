# Redesign mobile — preparação e correção técnica

Registro histórico da preparação de 1/12. Em 2/12 o usuário confirmou o encerramento dos vídeos; a execução avançou para o redesign. Estado atual e provas em [revisão de 2/12](redesign-mobile-revisao-2026-12-02.md). As referências a aguardar vídeos abaixo descrevem a etapa histórica, não uma pendência atual.

## Pendências anteriores, verificadas individualmente

| Item anterior | Constatação e ação nesta etapa | Dependência restante |
| --- | --- | --- |
| Publicar cabeçalho/busca | `427c506` já implementado e compilado na prévia. Conservado. | Publicação fica no lote maior pedido pelo usuário, após o redesign. Não é falta de código. |
| Informações dos rótulos | Cadastros existentes e transcrições legíveis preservados. A nova pesquisa não encontrou composição integral verificável da mesma apresentação em fonte do fabricante. Não importar composição de outros shampoos chamados Equilibrium nem preços de outra loja. | Rótulos legíveis dos capilares e Supremo 100 ml ou documento oficial equivalente. |
| Celulares físicos | Iniciada auditoria de navegador e inventário de todas as rotas. Home medida em 320/360/375/390/414/430/768px; busca, carrinho, suporte e parte da conta inspecionados em 390px. Produto e widget abertos visualmente. | A validação digital completa do novo desenho ainda será executada. Teste físico é uma atividade distinta, posterior, não um impedimento de implementação. |
| Pagamentos e e-mails | Reexecutadas as verificações SQL locais, incluindo fila, entrega, prioridades, alteração de compra e pagamento/estoque. Configuração local Orders inspecionada sem imprimir segredos ou criar cobranças. | Aceite real de débito, compensação externa de boleto e documentos dos oito pedidos antigos não podem ser fabricados. Testes locais não equivalem a esses eventos nem a recebimento em caixa. As provas anteriores de atendimento continuam documentadas separadamente. |
| Nome no Google | Metadados implementados e sitemap aceito constam da verificação anterior. Não foi repetida solicitação após a cota diária. | Nova leitura e seleção do nome/posição pelo Google. |

Estoque provisório **9999 não é pendência**. Nenhum preço, estoque, produto, permissão, regra comercial ou documento de pagamento foi alterado nesta preparação. O aplicativo não deve prometer estoque físico com base nesse número.

## Correção técnica realizada antes do visual

O widget lia preferências e agendava salvamento sem vincular cada trabalho atrasado à sessão que o iniciou. Uma leitura antiga podia reaplicar configurações depois do logout; um estado capturado antes da troca podia ser salvo usando a identidade consultada depois. Hidratação e reset também podiam disparar gravações automáticas.

Extraído `lib/accessibility-sync.ts` e conectado ao widget existente. Agora leituras e gravações são vinculadas à identidade e à versão da sessão; troca cancela timers; retorno à mesma conta não aceita a leitura da sessão anterior; carga/reset não agendam escrita. Alterações feitas enquanto a leitura está pendente são preservadas e só podem ser gravadas após uma leitura válida. Erros informam que a sincronização falhou, sem sugerir sucesso. Consultas saem do callback síncrono de autenticação. O desenho e os recursos aprovados do widget foram preservados para a próxima etapa visual.

Sete testes específicos cobrem sessão inicial atrasada, logout durante leitura, troca durante debounce, renovação sem gravação de defaults, retorno à mesma conta, edição durante leitura, falha de rede e desmontagem. Nenhuma sessão real foi encerrada para ensaiá-los.

## Três vídeos recebidos

Análise visual inicial por quadros sequenciais distribuídos ao longo de cada gravação, não por uma única imagem. Fontes originais permanecem nos anexos; folhas de contato em `tmp/mobile-redesign-2026-12-01/`. Não foi feita transcrição de áudio. Tempos abaixo são aproximações da amostragem.

| Vídeo | Percurso observado | Aplicação candidata | O que não trazer para Ozonteck |
| --- | --- | --- | --- |
| 1, MP4, 36,84s | Shopee: início → notificações → conta/compras → ajuda, aproximadamente 0–9s / 9–27s / 27–36s. | Agrupar compras por situação, manter atalhos identificados e separar conteúdo da conta de ajuda. | Jogos, moedas, carteira financeira, promoções urgentes e excesso de selos. |
| 2, MOV, 75,71s | Amazon: descoberta → listas/conta → configurações → categorias → atendimento associado a pedidos. | Grupos com títulos curtos, linhas compactas com rótulos e suporte contextualizado. | Assinaturas, cartões financeiros, assistente de IA, ferramentas nativas de câmera/voz sem necessidade local. |
| 3, MOV, 76,44s | Mercado Livre: início → categorias → carrinho → Mais → compras/notificações → perfil. | Hierarquia previsível, miniaturas em listagens, ação contextual por item e organização da área da conta. | Menu extenso de serviços de marketplace, streaming, empréstimos e publicidade concorrente. |

Essas gravações não mostram em detalhe todas as telas de produto, formulário e acessibilidade desejadas. A direção definitiva aguardará as referências restantes. Notificações pessoais e dados de outras contas presentes nos vídeos não foram usados como requisitos nem copiados para o projeto.

## Pesquisa e critérios de aplicação

- Fontes dos próprios aplicativos: [Mercado Livre na App Store](https://apps.apple.com/br/app/mercado-livre-compras-online/id463624852), [Shopee na App Store](https://apps.apple.com/br/app/shopee-compre-de-tudo-online/id1481812175) e [Amazon Shopping](https://www.aboutamazon.com/news/retail/amazon-shopping-app). São exemplos de oferta/organização; não comprovam usabilidade para nossos clientes. Os vídeos são a evidência visual principal desta comparação.
- [Apple HIG — botões](https://developer.apple.com/design/human-interface-guidelines/buttons.md): hierarquia, rótulos compreensíveis e ações identificáveis. Padrões e unidades nativos de iOS não são uma norma Web; não copiar materiais/gestos de sistema sem equivalente acessível.
- Material 3 e a página de navegação Android foram consultados, mas o extrator não forneceu seu conteúdo. Nenhuma afirmação técnica deste registro depende dessas páginas não lidas. Será feita conferência visual/documental antes de adotá-las como justificativa específica.
- [Nielsen — dez heurísticas](https://www.nngroup.com/articles/ten-usability-heuristics/) orienta a inspeção especializada. [Discussão de mobile UX](https://www.nngroup.com/articles/mobile-usability-update/) é uma referência conceitual de 2015, não uma descrição atual dos aplicativos.
- [WCAG 2.2, alvo mínimo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum): AA usa 24 × 24 CSS px com exceções, inclusive espaçamento. A proposta de alvos principais com pelo menos 44 CSS px é uma decisão de ergonomia do projeto, não uma atribuição incorreta ao mínimo AA. [Foco não encoberto](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum) e [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) orientarão barras e elementos flutuantes.
- [WAI-ARIA — diálogo modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): se o novo painel for modal, precisa efetivamente bloquear o fundo, conter a navegação por Tab, permitir Escape e devolver o foco; não basta acrescentar `aria-modal`.
- [MDN VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport) distingue área visual de layout. Reduzir uma viewport não simula um teclado iOS real; verificação digital e física serão registradas separadamente.
- [web.dev — atualização PWA](https://web.dev/learn/pwa/update) apoia separar dados e assets, evitando atualização destrutiva durante um formulário. [Web Vitals](https://web.dev/articles/vitals) distingue medição de laboratório e de campo; não será inventado INP ou percentil de usuários a partir de uma única abertura local.
- Documentação local desta versão Next.js lida: guias de PWA, `use client` e `useRouter`, antes de modificar componentes. Não foi adicionada biblioteca visual ou de animação.

Hipóteses de projeto: texto legível, poucas ações concorrentes e agrupamentos claros devem ajudar pessoas com familiaridade tecnológica variada. Não foram realizadas entrevistas, pesquisa demográfica ou testes com clientes reais.

## Achados iniciais e gravidade

Escala: 1 acabamento, 2 dificuldade de uso, 3 obstrução relevante, 4 perda de dados/isolamento. Não representa pontuação de pesquisa com usuários.

| Local / heurística | Evidência e impacto | Gravidade | Ação / componentes relacionados |
| --- | --- | --- | --- |
| Widget / prevenção de erros | Trabalho assíncrono não seguia a identidade de origem. | 4 | Corrigido e testado nesta etapa; coordenador de sincronização separado da UI. |
| Home / minimalismo | Em 390px, introdução, texto, duas ações e três elementos flutuantes disputam espaço antes da lista. | 2 | Recompor descoberta e priorizar acesso ao catálogo após fechar referências. |
| Produto / reconhecimento e consistência | Marca/código, título, ações e galeria prolongam o primeiro trecho; barra de compra e navegação inferior precisam de hierarquia conjunta. | 2 | Redesenhar composição móvel sem alterar preço, quantidade ou checkout. |
| Elementos flutuantes / foco e controle | Gatilho lateral, VLibras e WhatsApp se sobrepõem visualmente ao conteúdo; VLibras também fica sobre o painel aberto. | 3 | Definir posição e coordenação de overlays, mantendo recursos acessíveis. |
| Widget / consistência e minimalismo | Painel de desktop em uma caixa estreita com múltiplas camadas de rolagem. | 2 | Novo painel mobile com grupos e retorno claros; preservar perfis e controles. |
| Conta / reconhecimento | Inventário de identidade, endereços, segurança, favoritos e pedidos usa composições distintas. | 2 | Agrupar tarefas e padronizar linhas/ações; verificar estados vazios e carregamento. |
| Admin / reconhecimento e prevenção | Cinco rotas contêm tabelas no código e editor tem vários campos; isso exige representar tarefas no celular, não só reduzir colunas. | 2 provisória | Auditar cada estado autenticado e construir listas/cards mobile sem perder campos. Achado de fonte, não inspeção final da sessão do pai. |
| Atualização / estado do sistema | PWA já protege atualização durante checkout; testes passaram. | Preservar | Manter informação de versão disponível, sem recarga automática. |
| Erros e ajuda / recuperação | Suporte, fila e fluxos comerciais já têm erros e estados próprios; não substituí-los por sucesso fictício. | Preservar | Conferir o novo layout com falha, vazio, pendência e sucesso reais/simulados. |

Controle/liberdade, eficiência e correspondência com o mundo real também serão avaliados em cada jornada: voltar sem perder contexto, editar sem perder rascunho, distinguir item salvo de pedido pago e usar rótulos comerciais simples. Não introduzir atalhos ou mensagens apenas para preencher uma lista de heurísticas.

## Verificação nesta preparação

- Base antes da correção: 210 testes unitários aprovados, um HTTP condicionado fora da execução; 92 testes de componentes aprovados; 17 scripts de integração SQL aprovados em banco local descartável.
- Após a correção: sete testes específicos aprovados; a execução geral intermediária passou em 216 unitários (antes do sétimo teste adicional) e 92 de componentes. TypeScript e compilação de produção aprovados após corrigir os tipos do teste novo.
- ESLint geral: zero erros e onze avisos existentes, principalmente navegação completa em transições de autenticação e uma limpeza de referência. O módulo corrigido e seu teste passaram sem avisos. Não mudar autenticação/pagamento apenas para remover avisos sem avaliar comportamento.
- Verificador estático de formulários: 101 declarações, zero associações ausentes, 26 rotas. Não equivale a auditoria WCAG ou teste de leitor de tela.
- Prévia recompilada aberta no navegador: gatilho do widget, painel identificado e fechamento funcionaram; nenhum erro de console capturado nessa abertura. Não houve alteração de preferência real para testar troca de conta.
- PWA por HTTP local: dez verificações aprovadas — manifest standalone, política de atualização do worker, offline sem indexação, quatro ícones, manifesto/safe area na home, busca e instalação. Respostas reais em `tmp/mobile-redesign-2026-12-01/pwa-http.json`.
- As primeiras chamadas de HTTP no ambiente restrito não conectaram; leitura autorizada fora dessa restrição passou. A primeira invocação SQL usou um argumento de CLI incorreto; foi corrigido e as 17 verificações passaram. Logs iniciais preservados.
- Inventário completo das 26 páginas em `docs/redesign-mobile-rotas-2026-12-01.json`. Valores de tamanho de chunks, se presentes, são tamanho de arquivos em disco/gzip, não medição de transferência, Lighthouse ou Core Web Vitals.

Não foi feita publicação, nova cobrança, envio de e-mail de teste duplicado, alteração em conta de cliente, teste físico ou pesquisa com pessoas nesta preparação. As prévias foram restauradas e recompiladas. A implementação visual final e sua matriz completa de verificações aguardam o encerramento dos vídeos pelo usuário.
