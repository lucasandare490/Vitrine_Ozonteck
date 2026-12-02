# Desempenho mobile — 2 de dezembro de 2026

Atualização: lote final `a98ceaa` publicado na Netlify. Medições externas completas do Google PageSpeed após as correções: **home 99 e produto 94** em desempenho mobile; ambas com acessibilidade automatizada, boas práticas e SEO 100. LCP: 0,901 s na home e 2,561 s no produto. As correções, os relatórios e os limites estão em [debito-desempenho-continuidade-2026-12-02.md](debito-desempenho-continuidade-2026-12-02.md). As medições locais históricas abaixo não devem ser comparadas diretamente a outra versão/ambiente da ferramenta nem apresentadas como o estado final público. A meta de 2,5 s foi atingida nessa amostra da home, mas não na do produto.

## Alterações aplicadas

- Home: o leitor de parâmetros da URL passou a uma pequena fronteira de Suspense. O restante da vitrine, incluindo o título, é entregue no HTML inicial, em vez de esperar a hidratação. Busca, categoria e ordenação continuam combinadas; retirado o atraso fixo de 300 ms na sincronização desses parâmetros.
- Login: o formulário público já vem no HTML inicial. As rotas de conta, administração e compra continuam bloqueadas durante a conferência de sessão. A exigência de segunda etapa continua funcionando também nas rotas públicas quando detectada; cinco novos testes verificam esses limites.
- Login rápido: o módulo é carregado quando solicitado. Abertura e fechamento foram conferidos no navegador sem submeter credenciais.
- Mapa: o iframe externo só entra próximo da tela ou por solicitação explícita. O espaço fica reservado; a navegação para Loja Física carrega o mapa. Há botão de carregamento mesmo em navegadores sem IntersectionObserver.
- Produto: a imagem principal possui preload responsivo no início do documento, sem duplicar `loading`/`fetchPriority`. Zoom, proporção e imagem do produto foram preservados.
- Bandeiras: as imagens raster do rodapé usam a otimização responsiva do Next. SVG permanece sujeito ao comportamento seguro padrão do componente.
- Acessibilidade: os controles internos são montados ao abrir o painel. Preferências, efeitos ativos e sincronização continuam montados. O observador global de mídia só acompanha novos elementos quando o silenciamento está ativo; CSS idêntico deixa de ser regravado. Abertura, Escape, retorno de foco e o fundo transparente no desktop foram reconferidos.
- Rodapé: páginas secundárias de instalação, consultor e convite não são baixadas antecipadamente pelos links do rodapé. A navegação principal mantém seu comportamento.

Não foram introduzidas novas bibliotecas, caches de preço/conta, mudanças no banco ou alteração da tipografia. A quantidade provisória e as regras comerciais permanecem.

## Medições reais

Lighthouse **12.8.2**, compilação de produção local, celular simulado, configuração padrão de rede/CPU da ferramenta. Mesmas três URLs e condições gerais antes/depois. Todas as rodadas diagnósticas foram preservadas em `tmp/performance-2026-12-02/`; o resumo sanitizado contém todas elas, sem selecionar apenas a maior nota. `optimized` é a versão final, as demais são etapas intermediárias.

| Tela | Nota inicial → final | LCP inicial → final | TBT final | CLS final |
| --- | ---: | ---: | ---: | ---: |
| Home | 70 → 73 | 6,19 → 5,24 s | 95 ms | 0,066 |
| Produto WO3 Equilibrium | 69 → 69 | 5,78 → 5,43 s | 185 ms | 0 |
| Login | 76 → 76 | 5,05 → 4,79 s | 132 ms | <0,001 |

A medição inicial da home registrou **417.093 bytes de recursos relacionados ao mapa Google**; na rodada final, zero antes de navegar à localização. Isso é economia de transferência nessa etapa, não promessa de redução proporcional do tempo. O JavaScript de primeira parte ficou praticamente igual; o carregamento sob demanda do login não é apresentado como redução total de bundle que a medição não demonstrou.

Nas três telas, o relatório ainda registra um script injetado pelo antivírus local, de **245.818 bytes**, como bloqueante por aproximadamente **2,1 segundos**. Ele não pertence ao repositório e foi mantido ativo em todas as rodadas. Essa interferência não foi isolada experimentalmente: não se atribui todo o LCP ao antivírus nem se calcula uma nota fictícia subtraindo seu tempo.

O LCP ainda não atingiu 2,5 s neste ambiente. As notas variaram durante as rodadas e não demonstram velocidade de clientes reais, INP de campo ou funcionamento em aparelhos físicos. Acessibilidade automatizada permaneceu 100 nas três telas; isso não certifica WCAG integral. A nota SEO 63 do login inclui sua exclusão intencional dos buscadores.

## Verificação funcional

- Compilação final e TypeScript concluídos.
- 225 testes unitários aprovados, zero falhas e um HTTP condicionado fora dessa suíte.
- 103 testes de componentes aprovados; o recorte de mobile/desempenho passou em 28 casos. Inclui proteção de sessão/MFA e carregamento do mapa.
- Verificação HTTP do HTML inicial: home com título, login com formulário/campo de e-mail e produto com preload de imagem. O primeiro acesso foi feito cedo demais durante o início do servidor e falhou por conexão recusada; a repetição com servidor pronto passou, assim como a conferência na compilação definitiva.
- Navegador: filtros combinados por WO3/categoria/ordem; mapa ausente inicialmente e presente ao navegar à localização; login rápido abre e fecha; widget abre, fecha por Escape e devolve foco; desktop mantém fundo transparente.
- Login inspecionado em 320, 390 e 1440 px, sem transbordamento horizontal; sem busca nessa tela e sem envio de formulário. Console observado sem erros nessa navegação.
- Lint abrangente: zero erros e onze avisos anteriores sobre navegação completa de autenticação/compra e limpeza de referência. Lint dos novos arquivos e roteiro de pagamento: zero erros e zero avisos. As transições completas de autenticação não foram trocadas por navegação parcial para perseguir uma nota.

Evidências: [medições e limites](evidencias/desempenho-2026-12-02/measurements.json), [login mobile](evidencias/desempenho-2026-12-02/login-mobile.jpg). Scripts reproduzíveis: `scripts/check-initial-render.mjs`, testes de componentes e roteiro de integração de pagamentos.

## Continuidade

As otimizações desta rodada foram implementadas e verificadas. Uma nota perfeita e a meta de LCP ainda não foram comprovadas. A próxima medição representativa deve ocorrer após a publicação consolidada em HTTPS e em dispositivos reais, sem tratar a interferência deste computador como resultado de todos os clientes. Nenhuma proteção local foi desabilitada e nenhuma publicação foi disparada nesta etapa.

Prévia: http://localhost:3017/ e http://192.168.100.8:3018/ na mesma rede Wi-Fi, com o computador ligado.
