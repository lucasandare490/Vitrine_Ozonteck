# Estado geral conferido — 03/12/2026

Este registro consolida o repositório atual, as evidências das entregas de 1 a 3/12 e a conferência pública de hoje. Não transforma testes anteriores em novas execuções nem certifica cada combinação de conta, navegador e aparelho.

## Referência para as próximas revisões

**08/12/2026.** A versão pública contém o botão de acessibilidade arrastável e o atalho de Libras no celular. A home usa o título “Ozonteck Recife”. O sitemap respondeu com 114 fichas. O Supremo de 100 ml retornou HTTP 410, e o de 17 ml segue publicado. Os oito testes de SEO passaram com o endereço público, incluindo a identificação da loja, os ícones, o robots.txt e as duas apresentações do Supremo.

O comando `npm run test:integration` agora inclui o teste dos nove tipos de e-mail de pedido e grava o resultado junto aos demais testes de integração. A execução local usa o banco descartável, a fila e o código de envio da loja. Cada evento gerou uma mensagem, e repetir o processamento gerou zero duplicatas. Essa parte volta a ser verificada automaticamente quando a suíte roda. A confirmação de recebimento na caixa de entrada, por tipo de evento, continua separada.

O Mercado Pago já atingiu 100/100 na homologação documentada em 02/12. Reavaliar a nota só é necessário se houver mudança na integração ou se houver uma nova evidência de regressão. Em produção, as evidências ainda abertas são a aprovação e a compensação por modalidade. Também continuam abertas a atualização da exibição e da indexação pelo Google, a meta de desempenho móvel, a verificação em aparelhos físicos e os dados de rótulos listados em [Informações a confirmar por produto](informacoes-a-confirmar-por-produto.md).

**Atualização de 05/12.** A loja confirmou que o Supremo Elixir de 100 ml não é fabricado. O cadastro foi arquivado no banco de produção. A linha sobre esse frasco e o número de oito lançamentos abaixo documentam a situação anterior. Restam sete lançamentos ativos no lote de novembro. O Supremo de 17 ml mantém seu próprio cadastro. As lacunas de preço e rótulo do frasco retirado estão encerradas.

O Search Console consultado em 05/12 exibiu quatro cliques na pesquisa. O relatório de indexação, atualizado pelo Google em 29/11, registrava uma página indexada e 112 detectadas aguardando indexação. O diretório público em `/catalogo` oferece links de navegação por categoria para as fichas ativas.

## Produtos novos: oito cadastros conferidos em produção

A nova execução de `verify-november-products.mts` usou o endereço público. Passaram os oito registros, oito páginas, oito fotos otimizadas e oito entradas no sitemap. Os seis rótulos WO3 também passaram por nova consulta de correspondência das descrições salvas, sem qualquer gravação necessária.

| Produto | Cadastro, página e foto | Informações |
| --- | --- | --- |
| WO3 Shampoo Equilibrium 300 ml | Conferidos | Composição integral legível, pH, uso e precauções incorporados |
| WO3 Shampoo Detox 300 ml | Conferidos | Composição integral legível, pH, uso e precauções incorporados |
| WO3 Máscara Amino Repair 300 ml | Conferidos | Composição integral legível, pH, etapa, uso e precauções incorporados |
| WO3 Máscara Protein Force 300 ml | Conferidos | Composição integral legível, pH, etapa, uso e precauções incorporados |
| WO3 Máscara Lipid Control 300 ml | Conferidos | Composição integral legível, pH, etapa, uso e precauções incorporados |
| WO3 Máscara Hydra Balance 300 ml | Conferidos | Composição integral legível, pH, etapa, uso e precauções incorporados |
| Visaris 60 cápsulas de 590 mg | Conferidos | Ingredientes, informação nutricional, uso, advertências e identificação transcritos das fotos anteriores |
| Supremo Elixir 100 ml | Conferidos | Conteúdo confirmado publicado; faltam ingredientes integrais, pirâmide olfativa, advertências específicas do rótulo e preço próprio de consultor |

Na consulta autenticada de 03/12, a ficha do Supremo Elixir 100 ml exibiu R$ 199,90 no campo “Preço”, código 47454, EAN 7898760210660, peso de 330 g e dimensões de 5,50 × 11 × 5,50 cm. O campo de descrição estava vazio. O Escritório indicou os centros de Guarapari e Curitiba. Nas vitrines de pedidos consultadas, a busca pelo frasco de 100 ml não apresentou um segundo valor identificável como preço de consultor. A loja mantém o preço comum de R$ 199,90 até haver confirmação para essa apresentação. [Ficha oficial no Escritório](https://office.grupoozonteck.com/catalog/870/modal).

O estoque provisório de 9999 segue a decisão comercial da loja. A vitrine informa a disponibilidade para solicitação. [Verificação pública dos oito produtos](verificacao-novos-produtos-2026-12-03.json).

O catálogo inteiro não pode ser considerado integralmente documentado só porque estes oito cadastros estão publicados. O registro editorial atual de 115 apresentações ainda contém 108 marcações de informação documental faltante. Parte dessas marcações é genérica/histórica; a contagem não significa 108 páginas quebradas nem demonstra que todas as informações públicas estejam ausentes. Ela impede declarar que todos os rótulos e fórmulas do catálogo foram integralmente confirmados. Nenhuma marcação foi apagada para fabricar conclusão.

### Conferência complementar de preços no Escritório (04/12)

No catálogo oficial, Soft Cleanse (40901) custa R$ 335,40 e Deep Cleanse (40902) custa R$ 375,40. As máscaras AMR (40903), CIF (40905), HMS (40906) e LPC (40907) custam, respectivamente, R$ 595,40, R$ 495,40, R$ 515,40 e R$ 555,40. São as apresentações profissionais de 1 litro. O catálogo informou um preço por apresentação. A loja de pedidos da unidade Ozonteck Recife exibiu a linha de 300 ml, sem oferta individual identificada para essas seis apresentações de 1 litro. Para elas e para o Supremo de 100 ml, a igualdade de preços entre públicos segue sem confirmação oficial.

Visaris (5002901) apareceu por R$ 179,90 no catálogo e R$ 89,95 na loja autenticada de Recife e Curitiba, com 50% de desconto. Os R$ 89,95 para ambos os públicos na Vitrine Recife decorrem da decisão comercial local. Esta conferência foi apenas de leitura. [Catálogo do Escritório](https://office.grupoozonteck.com/catalog) · [Loja de pedidos](https://office.grupoozonteck.com/customer-store/store).

## Funções e publicação: o que está demonstrado

| Área solicitada | Estado e evidência |
| --- | --- |
| Versão atual | Lote `bd8eeae` confirmado publicado em 3/12; documentação posterior `4e53bc4` não disparou nova publicação. As revisões anteriores de interface e integração fazem parte deste histórico, não são aplicações separadas. |
| Mobile da loja | Navegação inferior, busca, categorias/filtros, cards, ficha, carrinho, conta e formulários implementados; revisão digital documentada em várias larguras. |
| Mobile administrativo | Dez telas revisadas em nove larguras; buscas, menu, edição com cancelamento, tabelas, benefício e tema conferidos dentro do escopo documentado. |
| Acessibilidade | Widget mobile reformulado; fundo verde indevido no desktop corrigido; foco, Escape e texto ampliado conferidos. Não é certificação integral de acessibilidade. |
| Preço com benefício | Nome preservado; preço comum riscado, preço reduzido em verde e percentual quando há desconto; consulta e autorização de preço continuam no servidor. |
| Administração, cliente e suporte | Sinais privados conectam listas, pedidos, benefício, catálogo, suporte, avaliações e lembretes; recuperação periódica mantida. Prova entre duas contas em 1/12 mostrou a resposta no cliente em 1.205 ms sem recarregar. |
| E-mails | Abertura e resposta de suporte tiveram entregas reais para cliente e loja, fila conferida, sem duplicar os envios. Outras ramificações têm verificações próprias de código/SQL; não se declara entrega real de todos os eventos por essa única prova. |
| Mercado Pago | Nota oficial registrada em 2/12: 100/100 em homologação, zero requisitos/recomendações pendentes; crédito, boleto, notificações e proteções conferidos nos escopos documentados. Não é prova de liquidação financeira real de todas as modalidades. |
| Débito | Consulta sem cobrança identificou Elo Débito ativo na conta real. A aprovação de uma compra real não foi demonstrada. Não foi identificada uma configuração adicional que o usuário precise alterar. |
| PWA | Manifesto, ícones, atualização, offline e exclusão de dados dinâmicos do cache verificados digitalmente; instalação e interação em aparelhos físicos permanecem distintas. |
| Nome e identidade | Título atual conferido no navegador: Ozonteck Recife. Na home aberta hoje não apareceu o selo Powered by Netlify. O endereço continua sendo ozonteck-recife.netlify.app; nenhum domínio próprio foi contratado. |
| Google | Identidade técnica e sitemap configurados; o aceite do sitemap e as tentativas de rastreamento estão documentados. Nome e posição nos resultados são determinados pelo Google. Não foi feita nova consulta ao Search Console hoje. |

Fontes de implementação e verificações: [integração real](integracao-adm-cliente-2026-12-01.md), [mobile](redesign-mobile-revisao-2026-12-02.md), [fechamento](fechamento-consolidado-2026-12-02.md), [pagamentos](mercadopago-configuracao-2026-12-02.md).

## Por que desempenho não está em 100

A medição pública mais recente, feita na entrega de 3/12, registrou 97 na home e 95 em Equilibrium, com 100 em acessibilidade automatizada, boas práticas e SEO nas duas. O conteúdo principal apareceu em 2,621 s e 2,569 s; o produto registrou 158 ms de bloqueio de execução. Isso ainda permite otimização e não foi chamado de perfeição.

A nota é calculada por métricas de laboratório e varia com as condições; não representa a porcentagem de funcionalidades prontas. Não existe demonstração de que 100 seja impossível, mas ele também não foi atingido. Não se promete uma nota fixa para qualquer rede ou aparelho. [Documentação oficial sobre cálculo e variação](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring/).

A alternativa de embutir todos os estilos foi testada localmente e descartada: aumentava o HTML comprimido do produto de 27.430 para 82.917 bytes, perdia cache separado dos estilos e piorou a medição local. Ela não foi publicada. [Resultados e limites](rotulos-desempenho-2026-12-03.md).

## O que não está declarado 100% concluído

- Meta de desempenho 100 nas duas páginas: não atingida; é otimização técnica, não tarefa transferida ao usuário.
- Informação integral de todos os produtos: não comprovada; há lacunas documentais, incluindo as específicas de Supremo acima.
- Nome/posição no Google: processamento e escolha externos. Um nome correto no código não força primeiro lugar.
- Um domínio próprio sem netlify.app: não contratado/configurado; não é necessário para o site atual funcionar.
- Instalação e uso em iPhone/Android físicos: revisão digital feita; validação física ainda não realizada pelo agente.
- Liquidação real de todas as modalidades: não foi criada cobrança real para fabricar essa prova.
- Histórico sem comprovantes de pagamento e categorias antigas sem backup: não reconstruído por suposição, não excluído nem aprovado artificialmente.
- Pesquisa futura com clientes: posterior ao desenvolvimento, não requisito impeditivo desta entrega.

Assim, é correto reconhecer as funcionalidades implementadas, publicadas e testadas nos escopos acima. Não é correto dizer que absolutamente todas as demandas do histórico e todas as validações do site já terminaram em 100%.

## Conferência de 4 de dezembro

A ficha do Equilibrium consultou os mesmos 26 produtos relacionados com 5.756 bytes de JSON, ante 22.391 bytes na seleção anterior. As oito fotos arquivadas na loja coincidiram com as assinaturas dos arquivos do cadastro. A vitrine usa essas cópias enquanto a URL da foto corresponde ao arquivo original. Ao substituir a foto no administrativo, a nova URL tem precedência.

Na prévia de produção, o Chrome carregou a primeira foto do catálogo, a foto principal, a ampliação e os quatro itens relacionados em 360 e 1366 px. O fechamento com Escape e a largura das páginas passaram nas duas dimensões. A compilação passou. Nos testes, 234 verificações de lógica e 109 de componentes passaram. Um teste HTTP condicional ficou ignorado.

### Publicação e resultados do Google

O lote `a185fb0` entrou em produção em 04/12. A verificação pública confirmou a nova origem das imagens nas oito fichas e resposta HTTP 200 para cada ficha e cada foto otimizada. O teste de identidade do site que exige uma URL também foi executado em produção e passou.

No PageSpeed móvel, a home registrou 91 de desempenho, LCP de 3,3 s, TBT de 110 ms e CLS zero. Equilibrium registrou 93, LCP de 2,6 s, TBT de 200 ms e CLS de 0,001. Acessibilidade automatizada, práticas recomendadas e SEO atingiram 100 nas duas. As notas anteriores de desempenho foram 97 e 95. O volume menor da resposta de produtos relacionados é uma economia confirmada, mas as medições públicas não demonstraram melhora global de velocidade. [Relatório da home](https://pagespeed.web.dev/analysis/https-ozonteck-recife-netlify-app/6znkbaie2xvlfx5rizs6hx?form_factor=mobile) · [Relatório do produto](https://pagespeed.web.dev/analysis/https-ozonteck-recife-netlify-app-produto-CAP-WO3-EQ-300/rxh374japn7yi9dgg7wich?form_factor=mobile).

O Search Console confirmou que a página inicial está indexada. A visão geral mostrava uma página indexada e 112 fora do índice. A tentativa de solicitar novo rastreamento depois da publicação recebeu a resposta “A cota foi excedida”.

Foi experimentada na prévia uma página inicial que já entrega o catálogo no HTML consultando o banco a cada visita. No Lighthouse local, a alternativa obteve 70 nas duas execuções, com LCP de 6,1 e 5,8 s, ante 70 e 6,0 s na versão de referência. O HTML da alternativa chegou a 25.863 bytes em gzip, ante 13.558 no HTML público. A experiência não demonstrou ganho suficiente para justificar a consulta adicional por visita e foi retirada da prévia. Nenhuma nova publicação da loja foi necessária para esse experimento.

### Identificação dos cosméticos e suplementos

O Diário Oficial identifica oito cosméticos de +Briefing, CNPJ 21.566.221/0001-00, em medida de recolhimento e suspensão para todos os lotes das apresentações citadas. São OX3, Revita Tonic, Ozon Fresh, Mind Chai, Sofh, Life Shii, leave-in Kids Ozon Splash e condicionador Kids Ozon Splash. Uma medida relativa à Brazilian Dubai, CNPJ 36.042.664/0001-60, especifica dizeres no rótulo para o Life Shii e o tônico capilar. A loja deve conferir os fabricantes, lotes e rótulos físicos antes de oferecer unidades potencialmente abrangidas. [Diário Oficial, cosméticos de +Briefing](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=06%2F10%2F2025&jornal=515&pagina=235) · [Diário Oficial, apresentações da Brazilian Dubai](https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=12%2F05%2F2025&jornal=515&pagina=204).

O Visaris fotografado identifica a O3TECK, CNPJ 55.172.192/0001-05. O comunicado de agosto relativo a suplementos identifica a Lemavi, CNPJ 38.540.165/0001-29. Existe relato de suspensão judicial posterior para essa segunda empresa. O alcance atual dessa decisão depende da situação do processo. [Comunicado da Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2026/anvisa-determina-apreensao-de-suplementos-alimentares-com-ozonio/) · [Histórico e fontes da conferência](paginas-produto-e-visaris-2026-11-27.md).

## Carregamento e preços na prévia de 5 de dezembro

A primeira consulta de preços agora aguarda a identificação da sessão pelo Supabase. Ao entrar ou sair da conta, a vitrine limpa o preço anterior e descarta respostas atrasadas. Visitantes anônimos reaproveitam a conexão inicial de atualizações. A confirmação da conexão continua acionando uma leitura para recuperar mudanças ocorridas durante a abertura da página.

Em perfis novos do Chrome a 390 px, a home e a ficha do Equilibrium fizeram quatro consultas de preço bem-sucedidas cada no site público e duas cada na prévia. A contagem cobriu a abertura da página até três segundos depois do primeiro preço visível. O primeiro preço da home foi R$ 119,90 e o do Equilibrium foi R$ 109,90 nos dois ambientes. A prévia também passou a 1366 px, com duas consultas por página e sem rolagem horizontal nas larguras testadas.

Os estilos passaram a ser gerados a partir das pastas que compõem o aplicativo. O maior CSS passou de 135.720 para 134.549 bytes, ou de 22.593 para 22.470 bytes com gzip. Na simulação móvel local do Lighthouse 12.8.2, a home marcou 71 e o Equilibrium marcou 69, ante 70 e 66 no teste anterior. O LCP foi de 5,9 e 5,6 segundos, respectivamente. Foi uma medição por página nesta rodada, em computador com antivírus que injeta código no navegador. A pontuação pública permanece a da medição de 4 de dezembro.

A compilação passou, assim como 235 testes de lógica e 110 de componentes. O teste HTTP condicional foi executado separadamente com o endereço público configurado e passou junto com os outros seis testes de identidade da loja. As mudanças desta rodada estão na prévia local e aguardam uma publicação consolidada.

## Conferência de 6 de dezembro

O lote `e5dc695` foi publicado. O catálogo por categoria e o sitemap listaram as mesmas 114 fichas ativas. O endereço do Supremo de 100 ml retornou HTTP 410 e o de 17 ml retornou HTTP 200. As sete fichas novas ativas passaram na conferência pública.

Os 17 grupos de testes de integração passaram. O verificador dos e-mails de pedido foi atualizado para usar a versão atual da fila. A simulação isolada gerou nove notificações de pedido e conferiu que nenhuma se repetia. Na fila de produção, 17 mensagens estavam marcadas como aceitas pelo servidor de e-mail, incluindo boas-vindas, interesse, suporte, pagamento pendente e cancelamento. A recepção na caixa de entrada é uma verificação distinta. O Mercado Pago listou Elo Débito como ativo na conta da loja. O único pedido aprovado encontrado na consulta estava vinculado ao item de teste.

A API do PageSpeed retornou HTTP 429 para as duas URLs. O Lighthouse no Chrome local abriu as páginas públicas em emulação móvel. A home marcou 64 em desempenho, com LCP de 5,9 s, e a ficha do Equilibrium marcou 69, com LCP de 4,1 s. Acessibilidade automatizada, boas práticas e SEO marcaram 100 nas duas. O antivírus local injetou código em ambas as medições. Essas notas registram as condições do Chrome local e não substituem uma rodada remota do PageSpeed. O Search Console continuou mostrando uma página indexada e 112 fora do índice. A solicitação manual para o diretório retornou cota diária esgotada.

A interface web do PageSpeed concluiu uma rodada remota móvel posterior. Ambas as páginas marcaram 94 em desempenho e 100 em acessibilidade automatizada, práticas recomendadas e SEO. A home marcou LCP de 3,1 s e TBT de 50 ms. O Equilibrium marcou LCP de 2,6 s e TBT de 200 ms. No detalhamento de rede do Equilibrium, o servidor entregou o primeiro byte em 180 ms. O diagnóstico apontou 780 ms até iniciar a foto e 530 ms entre o fim da transferência e sua renderização. [Home](https://pagespeed.web.dev/analysis/https-ozonteck-recife-netlify-app/x4ck8ifoj08imyvz1h3d8q?form_factor=mobile) · [Equilibrium](https://pagespeed.web.dev/analysis/https-ozonteck-recife-netlify-app-produto-CAP-WO3-EQ-300/hoytxnc5zuwicosvkx6cv4?form_factor=mobile).

Cinco consultas locais ao site publicado deram tempo até o primeiro byte entre 0,36 e 0,75 s para a home, 0,73 e 1,61 s para o Equilibrium e 0,93 e 1,00 s para o Supremo de 17 ml. Com o Chrome a 390 px, uma visita à home iniciou a consulta do catálogo em 1,94 s e a primeira foto em 2,33 s após a navegação. Na prévia, três visitas por variante deram mediana de início da foto de 719 ms sem conexão antecipada e 740 ms com ela. O experimento foi retirado do código.

## Lote preparado em 8 de dezembro

A vitrine monta os cartões da página do catálogo que está aberta. Com 114 produtos e 12 itens por página, a construção dos cartões e dos controles de favoritos cai de 114 para até 12 por renderização. A primeira foto recebe prioridade também nas páginas seguintes e na página restaurada. A alteração será medida no PageSpeed público depois da publicação.

O endereço nas mensagens de atendimento acompanha a URL pública configurada. Os quatro testes de atividade do cliente passaram. A verificação local da fila gerou os nove e-mails de pedido uma vez por evento, usando o banco descartável e sem conexão com o servidor de e-mail.

O Search Console informou que processou o sitemap em 7 de dezembro. O relatório de páginas, atualizado em 3 de dezembro, mostrava 1 URL indexada e 112 detectadas pelo Google e ainda fora do índice. A tentativa de indexação retornou cota diária excedida. Desde o redesign, o endereço antigo `/catalogo` conduz à seção do catálogo na home, que já está indexada.

A Netlify manteve a loja pública no lote `9d491fa` durante a pausa de publicações do plano gratuito. A correção da bolinha e os ajustes acima aguardam uma publicação consolidada. O ciclo de créditos atual vai até 28 de dezembro.
