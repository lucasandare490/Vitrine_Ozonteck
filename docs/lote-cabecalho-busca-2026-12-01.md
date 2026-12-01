# Cabeçalho e busca — lote local de 01/12/2026

## Publicação em lotes

Preferência expressa pelo usuário: acumular uma parte significativa de mudanças, validar a prévia e publicar um lote, evitando uma publicação por ajuste. Este lote **não foi enviado à Netlify**. A publicação pública continua em `052a8e8`; as prévias locais foram recompiladas e reiniciadas.

## Ajustes

- Desktop: busca na mesma linha da marca e da conta, com largura entre 14rem e 32rem. Menu reúne links institucionais abaixo de 1600px; controles da conta mantêm espaço próprio, inclusive com sessão conectada.
- Login/cadastro: cabeçalho simples, com marca, retorno à loja e ajuda; sem busca. As duas etapas usam `/login`.
- Celular: mantém a entrada visível da busca na vitrine e a página `/busca`; oculta a navegação inferior de catálogo durante login/cadastro e remove o espaço reservado para ela.

## Conferência

- Compilação webpack e TypeScript concluíram as etapas, com geração das páginas e tabela de rotas em `tmp/header-batch-build-final.log`.
- ESLint dos dois componentes alterados sem erros; 28 testes de componentes de busca/preços/controles e quatro testes de navegação aprovados.
- Navegador com conta conectada: larguras 768, 1024, 1280, 1600 e 2200px, sem sobreposição entre busca e controles nem rolagem horizontal. Foi encontrado e corrigido um aperto em 768px durante a primeira conferência.
- Sugestão real de Visaris exibida com preço; Escape fecha sugestões; menu abre e fecha.
- Prévia LAN sem sessão: login e cadastro conferidos; cadastro em 390 × 844px, largura de conteúdo 375px e rolagem 375px, sem campo de busca nem navegação inferior. Nenhuma conta foi criada e nenhum usuário foi desconectado para testar.
- Entrada móvel da vitrine e aba Buscar abrem `/busca`.
- Servidores locais atualizados: `http://localhost:3017/` e `http://192.168.100.8:3018/`. A prévia LAN continua com a restrição já existente de login social por origem HTTP; não foi alterada neste lote.

## Selo e nome

Netlify consultada ao vivo: configuração **“The badge is not shown on this project.”**. Nova abertura do site público sem link “Powered by Netlify”. A foto do usuário mostra 00:47 de 01/12, anterior à publicação das 04:25. Uma aba antiga pode conservar o estado previamente carregado; a aba chamada “Integração” não estava no inventário disponível, portanto seu endereço não foi comparado nem sua causa específica confirmada. Não foi aplicado ocultamento por CSS.

A marca pública já é Ozonteck Recife. O acompanhamento no Search Console e o aceite do sitemap estão documentados em [integração](integracao-adm-cliente-2026-12-01.md). Nenhuma nova solicitação individual foi repetida após a cota diária. O Google decide o nome do resultado e o momento do novo rastreamento, sem garantia de data ou posição.
