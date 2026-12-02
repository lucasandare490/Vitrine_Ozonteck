# Ozonteck Recife — revisão mobile de 2 de dezembro de 2026

Estado atualizado: redesign publicado na Netlify, junto das correções e da integração de pagamentos, com revisão digital das rotas públicas, de conta e administrativas concluída no escopo descrito abaixo. A versão pública atual contém o lote final `b596514`. As provas posteriores à publicação e as limitações reais estão em [fechamento-consolidado-2026-12-02.md](fechamento-consolidado-2026-12-02.md). A rodada complementar do vídeo está em [correcoes-video-2026-12-02.md](correcoes-video-2026-12-02.md).

## Continuidade e regras preservadas

Rodada adicional de 2/12: otimizações e medições em [desempenho-mobile-2026-12-02.md](desempenho-mobile-2026-12-02.md), e revalidação de débito/boleto em [pagamentos-verificacao-2026-12-02.md](pagamentos-verificacao-2026-12-02.md). O débito de teste continua recusado pelo provedor; não foi declarado aprovado. As novas otimizações não equivalem a nota perfeita ou publicação.

As referências foram encerradas pelo usuário. A preparação de 1/12 deixou de aguardar vídeos e evoluiu para implementação. Cabeçalho/busca do lote anterior foram preservados e integrados à nova composição. A correção de isolamento da sincronização das preferências de acessibilidade também foi mantida.

Os cadastros anteriores de WO3, Supremo e Visaris permanecem com as informações verificadas dos rótulos e fontes oficiais. A composição integral ainda ilegível de alguns rótulos não foi inventada. Estoque provisório **9999** permanece uma decisão comercial válida, sem promessa de estoque físico ao cliente. Produtos, preços, permissões, RLS, provedores de pagamento e regras comerciais não foram alterados pelo redesign.

O lote anterior de integração entre administração, cliente, pedidos, suporte, sinais de atualização e fila de e-mails não foi refeito nem gerou novos e-mails de teste ou cobranças. Sua prova separada está em `integracao-adm-cliente-2026-12-01.md`. Uma compilação deste redesign não substitui aquela prova de persistência e recebimento.

## Referências pesquisadas e aplicação concreta

| Referência | Evidência utilizada | Decisão aplicada à Ozonteck |
| --- | --- | --- |
| Shopee, Amazon e Mercado Livre | Três vídeos do usuário, amostrados em sequência temporal; páginas dos próprios aplicativos. | Destinos estáveis, conta organizada por tarefas, suporte próximo de pedidos e navegação identificada. Não incorporar jogos, empréstimos, publicidade ou serviços de marketplace. |
| [Natura](https://apps.apple.com/br/app/natura-perfumes-e-cosm%C3%A9ticos/id1061637276) | Capturas públicas do fornecedor na App Store: catálogo de duas colunas, filtro/ordenação e categorias. | Cards compactos, fotografia com espaço consistente, categorias próximas dos resultados e filtros em painel. |
| [Sephora](https://apps.apple.com/br/app/sephora-maquiagem-e-perfumes/id1580559166), [página oficial](https://www.sephora.com.br/app-sephora.html) | Capturas promocionais com telas de lista e navegação; descrição oficial de favoritos/avaliações. | Clareza entre catálogo, favoritos e conta. As peças promocionais não foram tratadas como teste de usabilidade. |
| [Nike](https://apps.apple.com/br/app/nike-app-roupas-t%C3%AAnis-e-mais/id6447586622) | Capturas de catálogo, coleções e favoritos; descrição do fornecedor sobre continuidade de conta. | Fotografia e nome como conteúdo principal, ações reconhecíveis e continuidade da mesma conta. Não acrescentar descontos, campanhas ou funcionalidades da Nike. |
| [Apple HIG — botões](https://developer.apple.com/design/human-interface-guidelines/buttons.md) | Orientação oficial de hierarquia e rótulos. | Um sistema de ações principais, secundárias e ícones identificados; não copiar controles nativos de iOS. |
| [Android Developers — navegação Material](https://developer.android.com/develop/ui/compose/components/navigation-bar) | Orientação oficial: três a cinco destinos consistentes em espaços compactos. | Cinco destinos da loja, quatro tarefas e Mais no administrativo. A aplicação continua Web; não foi introduzido Jetpack Compose. A página Material 3 diretamente acessada exigiu JavaScript e não sustentou afirmações não lidas. |
| [Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/) | Inspeção especializada, sem pessoas participantes. | Redução de ações concorrentes, estados e erros preservados, filtros canceláveis e retorno previsível. |
| [WCAG 2.2 — alvos](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), [foco](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) | Critérios Web aplicáveis. | Alvos principais de 44 CSS px como escolha ergonômica; não confundir com o mínimo AA de 24 CSS px e suas exceções. Foco, ampliação e barras foram testados separadamente. |
| [WAI-ARIA — diálogo](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [web.dev — atualização PWA](https://web.dev/learn/pwa/update) | Padrões de foco/modal e atualização. | Painel nativo modal, Escape, ciclo por Tab e devolução de foco; atualização não força recarga de compra ou formulário. |

Foram inspecionadas 18 capturas públicas adicionais dos três aplicativos de cosméticos/esporte, além de 12 quadros distribuídos de cada vídeo. Não houve transcrição de áudio, pesquisa demográfica, entrevistas ou testes com clientes. As decisões de simplicidade/legibilidade são hipóteses fundamentadas para o público descrito pelo usuário.

## Implementação

- Sistema mobile em `app/mobile.css`, limitado principalmente a até 767 px. Componentes e estado comercial continuam compartilhados. Nenhuma nova biblioteca visual ou de animação.
- Cabeçalho compacto com marca, ajuda e acessibilidade; busca em tela própria. Login/cadastro não exibem busca nem barra de destinos. Navegação inferior com nomes e indicação do destino ativo.
- Home com introdução curta, categorias horizontais e catálogo de duas colunas. Filtros em painel inferior com rascunho, cancelar/aplicar, ordenação e limpeza. Corrigida a busca que ignorava categoria/volume quando havia texto.
- Cards com imagem proporcional, título preto, preço comum preto e ação de adicionar identificada. Quando há redução real autorizada, preço comum riscado, novo valor verde e porcentagem. Nenhum desconto fictício em preço igual.
- Produto com título, galeria, zoom, especificações organizadas e ação inferior contextual. A barra apresenta quantidade, subtotal e desconto real. Imagem principal com `loading="eager"` e `fetchPriority="high"`, conforme documentação instalada desta versão Next, substituindo `priority` depreciado.
- Carrinho com controles de quantidade preservados e nova ação móvel de continuar junto do total. A mesma função de avanço atende a ação inferior e a do desktop. Preço unitário usa a apresentação compartilhada de benefício, sem mudar cálculo nem confirmação de preço no servidor. Preço comum e imagens acompanham os sinais de catálogo/preço, com guarda contra respostas antigas, sem recarregar o rascunho de endereço.
- Conta com identidade compacta, tarefas como links reais e explicação do benefício recolhível no celular. Dados, endereços, favoritos, pedidos e segurança usam o ritmo de campos/ações do sistema mobile.
- Login, cadastro, ajuda, instalação, página do consultor e convite da equipe recebem proporções, espaçamentos e controles próprios para celular.
- Administrativo: atalhos de tarefas no dashboard, resumo compacto, menu Mais agrupado por assunto, listagens como cartões com rótulos e formulários com labels legíveis. Busca, preços, edição, confirmação e salvamento existentes continuam ligados às mesmas funções. A inspeção autenticada das onze rotas foi concluída na rodada complementar, sem gravações comerciais de teste. A revisão também corrigiu o contraste dos fundos e campos no tema escuro mobile.
- Acessibilidade: entrada permanente no cabeçalho mobile e gatilho lateral preservado no desktop. Painel inferior modal, seções com retorno, perfis preservados, regiões inativas `inert`, radios por setas/Home/End e controle explícito de foco. O auxiliar de foco exclui campos em regiões inativas.
- Libras: ativado pelo menu de acessibilidade no celular; automático no desktop. Corrigida a integração com o host Shadow DOM criado pelo plugin oficial 7.12.2. Botão mobile de 44 px acima da navegação. Abertura do serviço e avatar verificados; não é uma avaliação da precisão linguística de suas traduções.
- Ampliação de texto: removida a multiplicação adicional das classes em rem, que já seguem a escala da raiz. Classes em pixels mantêm suas condições de breakpoint. Em texto ampliado, catálogo usa uma coluna e ações comerciais fixas retornam ao fluxo para preservar espaço.

## Problemas de uso tratados

| Problema / princípio | Gravidade | Correção e dependência |
| --- | --- | --- |
| Preferências antigas atravessando sessões / prevenção de erros | 4 | Coordenador de sincronização do lote anterior mantido e coberto por testes. |
| Busca ignorando filtro / correspondência e previsibilidade | 3 | Texto, categoria e volume agora se combinam. |
| Botões flutuantes competindo com filtros / foco não encoberto | 3 | WhatsApp permanece nos caminhos de ajuda/produto/rodapé; acessibilidade no cabeçalho; Libras sob ativação e reposicionado. |
| Painel de desktop estreito no celular / consistência | 2 | Painel inferior, grupos e retorno; navegação por teclado e Escape. |
| Saída de foco no limite do painel / controle | 3 | Tab e Shift+Tab mantidos nos controles ativos; foco devolvido ao gatilho. |
| Texto ampliado duas vezes e rompendo largura / reflow | 3 | Escala única, regras responsivas corretas e composição adaptada. |
| Apresentação de benefício incompleta / reconhecimento | 2 | Preço comum, redução e porcentagem em produto, cards e apresentação de preço do carrinho. |
| Elementos clicáveis não semânticos na conta / eficiência | 2 | Cartões de tarefas convertidos em links. |
| Falta de contraste em textos/ações / percepção | 3 | Cores de texto secundário, ações e login corrigidas após auditoria. |
| Densidade/nomes administrativos / reconhecimento | 2 | Atalhos por tarefa e grupos de menu; conferência autenticada concluída. |

Gravidade de inspeção: 1 acabamento, 2 dificuldade, 3 obstrução relevante, 4 risco de dados/isolamento. Não é pontuação de pesquisa com usuários.

## Verificações e limites

Matriz de navegador e resultados estão em `evidencias/mobile-2026-12-02/validacao.json`. As capturas de home, produto com benefício, carrinho e acessibilidade ficam na mesma pasta. A matriz registra dimensões efetivamente medidas, sem contar tentativas que mantiveram a largura da aba errada.

- Home, busca, produto, carrinho, login, suporte, consultor, convite e instalação: nove larguras de 320, 360, 375, 390, 414, 430, 768, 1024 e 1440 px.
- Conta, dados, endereços, favoritos, pedidos e segurança: mesmas nove larguras com sessão de cliente existente. Não foi alterado CPF, endereço, preferência dessa conta ou pedido real.
- Carrinho com item de visitante: conferência adicional das nove larguras, total e abertura da autenticação. Seleção temporária removida ao terminar; nenhuma cobrança criada.
- Painéis: filtros cancelados/aplicados, foco circular em ambos os sentidos, Escape e retorno ao gatilho; zoom da imagem; Libras aberto. Foco de campo esconde barras inferiores. Isso não simula o teclado real de iPhone.
- PWA por HTTP: dez verificações aprovadas, incluindo manifest standalone, ícones, safe area, atualização do worker e offline sem indexação. Testes de comportamento preservam dados dinâmicos fora do cache de páginas e evitam recarga automática durante compra.
- Verificador estático: 101 declarações de formulário, zero associações ausentes, 26 rotas. Não equivale a leitor de tela ou certificação WCAG.
- 219 testes unitários aprovados, zero falhas e um HTTP condicionado fora desta execução; 95 testes de componentes aprovados, zero falhas. Dois testes novos impedem a multiplicação duplicada do texto e a aplicação de classes de desktop fora do breakpoint. Compilação e lint registrados nos logs em `tmp/mobile-redesign-2026-12-01/`. Onze avisos anteriores de lint sobre navegação completa em transições de autenticação/compra e limpeza de referência permanecem; não há erros de lint no código da aplicação. Artefatos `.next-*` e `tmp` foram retirados do escopo de fonte do lint, sem desabilitar regras na aplicação.

Na rodada complementar do vídeo: 225 testes unitários e 96 de componentes aprovados; um HTTP condicionado não executado nessa suíte; build com TypeScript concluído e lint com zero erros e um aviso anterior. Esses números atualizam a rodada inicial acima. Ver `correcoes-video-2026-12-02.md`.

### Desempenho medido

A consulta pública usada no catálogo caiu de **46.388 para 24.018 bytes de JSON, 48%**, ao deixar de buscar descrições que essa tela não utiliza. São bytes de resposta medidos em 119 registros da consulta, não uma alegação de 48% de redução do tempo de página. Os filtros comerciais mantêm 115 itens visíveis no catálogo.

Lighthouse 12.8.2, Chrome headless, perfil de teste sem sessão, compilação local de produção, configuração móvel de laboratório:

| Tela | Desempenho | Acessibilidade | Boas práticas | SEO | LCP simulado | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home, rodada revisada | 74 | 100 | 82 | 100 | 5,3 s | 90 ms | 0,066 |
| Produto, rodada final | 63 | 100 | 82 | 100 | 6,9 s | 290 ms | 0,003 |
| Login, rodada final | 75 | 100 | 82 | 63 | 5,0 s | 150 ms | 0 |

O ambiente injeta um script Kaspersky de aproximadamente 245 KB, apontado como bloqueante e origem das requisições HTTP inseguras pelo relatório. Ele não está no código do site e não foi bloqueado nem desativado para melhorar a nota. Os números acima incluem essa interferência; não isolam sua contribuição. SEO do login é reduzido porque essa rota **intencionalmente não deve ser indexada**, não porque se deva publicar contas nos buscadores. As notas de laboratório não representam INP de campo, percentil de clientes, desempenho em aparelho físico ou conformidade WCAG completa. A alteração de prioridade da imagem não demonstrou melhoria mensurável de nota nessa rodada; não é apresentada como ganho medido.

## Estado final e próximos passos externos

1. A revisão administrativa local foi concluída após a sessão normal de Rogério estar disponível: dez telas em nove larguras, complemento com dados carregados em 320/390 px e tela de benefício em 320/390/1440 px. Busca, menu, edição com cancelamento e tema foram conferidos. Nenhuma sessão foi copiada nem houve contorno de autenticação. Detalhes e limites estão no relatório complementar; essa inspeção não repetiu operações de escrita ou e-mails da integração anterior.
2. Reflow de texto a 200% conferido em nove rotas públicas em 320 px na prévia de desenvolvimento, verificando a escala 2 efetivamente aplicada em cada rota: nenhum transbordamento horizontal. A home foi reconferida na compilação de produção: 305 px de área útil, 305 px de conteúdo e ícones do cabeçalho com 44 px sem sobreposição. Isso não substitui zoom do navegador nem aparelho real.
3. Publicação consolidada concluída após a autorização. A versão pública contém o redesign e as correções posteriores; conferir o registro final de publicação no relatório consolidado.
4. Validação física posterior pelo usuário: Safari/iPhone e Chrome/Android, navegador e PWA instalado, teclado, toque, orientação, retorno e atualização. Pesquisa com pessoas é posterior ao desenvolvimento.
5. Dependências já externas: rótulos completos legíveis ainda ausentes; processamento do nome/indexação pelo Google; eventos reais de provedores e documentos históricos que não podem ser fabricados.

Para conferir a entrega atual no celular, usar https://ozonteck-recife.netlify.app/ . O endereço local `http://192.168.100.8:3018/` citado nas etapas anteriores era uma prévia dependente da mesma rede Wi-Fi e do computador ligado; não substitui a versão pública confirmada.
