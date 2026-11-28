# Busca e apresentação do benefício — 28/11/2026

Correção do incremento `1b41ec0`, a partir do print e da gravação enviados por Lucas.

O nome verde com fundo colorido vinha da classe genérica `inline-link` aplicada ao título dos cards; não era uma indicação de aprovação de benefício. Essa classe foi retirada dos títulos, preservando navegação e foco de teclado. Nome do produto e preço comum usam o padrão escuro tanto para visitantes quanto para contas autorizadas. Título da página individual e preços em contextos que herdavam verde também foram normalizados.

Somente um benefício ativo com redução real apresenta preço comum riscado acima do preço menor verde e percentual de economia. Benefício desligado ou tabela com valor igual ao comum não apresentam promoção fictícia. O preço da ação fixa no celular acompanha essa regra de cor. Não foram alterados valores, aprovações ou regras comerciais.

A gravação mostra a versão pública antiga com campo de busca espremido pelos atalhos do cabeçalho. O cabeçalho atual foi reorganizado com busca em linha própria abaixo de 1920 px e espaço mínimo garantido na disposição de uma linha. Sugestões mantêm imagem, nome e preço; no celular, o preço passa para baixo do nome para evitar compressão e quebras excessivas. A busca dedicada mobile foi preservada.

Validação automatizada: 76 testes de componentes/rotas aprovados, incluindo três regressões que exercitam o componente real de preço com benefício desligado, ativo com valor igual e ativo com desconto. Compilação webpack/TypeScript aprovada e lint dirigido sem erros, com um aviso anterior no Navbar. Registros nos arquivos temporários `search-colors-build.log` e `search-colors-lint.log`.

Conferidos no navegador: conta com benefício ativo e visitante sem benefício; título escuro sem fundo nos dois casos; preço comum R$ 119,90 sem desconto fictício; conta aprovada com R$ 119,90 riscado, R$ 59,95 verde e −50%; barra fixa do produto verde somente com redução. Busca desktop inspecionada em 1280 px e cabeçalho amplo em 1920 px; sugestões mobile em 390 e 320 px, sem rolagem horizontal. A prévia já aberta no navegador do aplicativo foi recarregada e o estilo corrigido do título foi confirmado ali. Sem publicação ou alteração de aprovação de contas.

As alterações ficam na prévia local; publicação na Netlify permanece uma etapa separada. Estoque provisório 9999 e todas as funções comerciais anteriores foram preservados.
