# Correções do vídeo de 2 de dezembro de 2026

Implementadas e verificadas na compilação de produção da prévia local. Não publicadas na Netlify.

## Problemas relatados

- Acessibilidade no desktop: a camada `::backdrop` do painel modal tinha uma cor verde semitransparente. Agora é transparente no desktop; no celular usa escurecimento neutro. O painel continua modal, com controle de foco e fechamento por Escape.
- Favoritos no celular: sem sessão na prévia, a página protegida acrescentava o login ao histórico. Voltar atingia novamente a página protegida, que voltava ao login. Os redirecionamentos automáticos de conta e administração agora substituem essa entrada. O retorno do site também ignora entradas protegidas antigas quando está na autenticação. A exigência de login permanece.

O vídeo foi inspecionado em sequência, por quadros distribuídos e detalhes dos momentos dos dois problemas. Não houve transcrição de áudio. A sessão do domínio público e a sessão de localhost são independentes; estar conectado em um deles não autentica automaticamente o outro.

## Verificação no navegador

- Desktop em 1440 px: painel aberto e modal; fundo calculado `rgba(0, 0, 0, 0)`, sem tonalidade verde; Escape fecha.
- Visitante em 390 px: catálogo → favoritos → login → botão Voltar retorna ao catálogo. O mesmo fluxo com o Voltar do navegador também retorna ao catálogo.
- Conta autenticada: favoritos carregam e abrir um produto e voltar retorna aos favoritos. Nenhum favorito foi removido ou criado.
- Mobile: fundo do painel calculado `rgba(15, 23, 42, 0.28)`.

Capturas: [desktop](evidencias/video-2026-12-02/acessibilidade-desktop-sem-verde.jpg), [retorno mobile](evidencias/video-2026-12-02/favoritos-voltar-mobile.jpg).

## Conferência administrativa concluída nesta rodada

A sessão administrativa normal já estava disponível. Foram conferidas as dez rotas administrativas principais em nove larguras (320, 360, 375, 390, 414, 430, 768, 1024 e 1440 px): 90 medições de largura real, página e área principal, sem transbordamento horizontal. Como o título pode aparecer antes dos dados, foram acrescentadas medições após o carregamento nas dez telas em 320 e 390 px. A rota de benefício de um cadastro existente foi conferida separadamente em 320, 390 e 1440 px, com estado carregado. Não houve criação de sessão, alteração de permissão ou benefício.

Também foram verificados: menu Mais agrupado e navegação para Produtos; busca de Visaris na lista de produtos e tabela de preços; abertura de edição de produto em 390 e 320 px e cancelamento sem salvar; formulário de lembretes; apresentação clara/escura. Não foram enviados contatos, criados lembretes ou gravadas alterações comerciais como parte desta inspeção visual.

A revisão encontrou e corrigiu um problema adicional de contraste no tema escuro mobile: o fundo claro do novo estilo sobrepunha as cores escuras. Fundos, textos, cartões e campos agora possuem cores correspondentes ao tema. Em Lembretes, o formulário passou a fundo `rgb(23, 34, 30)` e texto `rgb(240, 240, 240)`, conferidos por estilo calculado e captura. A preferência clara inicial foi restaurada.

Evidências: [medições](evidencias/video-2026-12-02/admin-layout-checks.json), [produtos](evidencias/video-2026-12-02/admin-produtos-mobile.jpg), [tema escuro](evidencias/video-2026-12-02/admin-tema-escuro-mobile.jpg).

## Verificações de código

- 225 testes unitários aprovados, zero falhas; um teste HTTP condicionado não executado nessa suíte.
- 96 testes de componentes aprovados, zero falhas. Inclui o redirecionamento de visitante sem consulta aos favoritos.
- Seis novos casos de retorno cobrem histórico antigo, substituição do redirecionamento e preservação do retorno de produto aos favoritos, em ambos os mecanismos de histórico.
- Build de produção com TypeScript concluído após o ajuste final de CSS.
- Lint: zero erros e um aviso anterior de limpeza de referência na consulta de CEP.

Os registros de execução ficam em `tmp/video-bugs-2026-12-02/`. Esta revisão não representa teste em aparelho físico, pesquisa com usuários ou nova prova de envio de e-mail. A prova anterior de integração administrativa continua separada em `integracao-adm-cliente-2026-12-01.md`.

Prévia de computador: http://localhost:3017/ . Prévia de celular na mesma rede Wi-Fi: http://192.168.100.8:3018/ . O computador precisa estar ligado. A publicação pública continua na versão anterior até a entrega consolidada.
