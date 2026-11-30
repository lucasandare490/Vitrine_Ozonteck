# Retorno de login e organização das prévias — 29/11/2026

## Resultado desta retomada

O acesso com Google no computador permanece na prévia e volta ao produto escolhido. Conferido com um novo login real da conta de revisão, após encerrar apenas a sessão de teste em 127.0.0.1 pelo controle “Sair deste dispositivo”. Não foram encerradas as demais sessões da conta.

Fluxo confirmado na compilação final: `http://127.0.0.1:3017/login?redirect=%2Fproduto%2FBE-HID-SB` → Google → callback exato `/login` → `http://127.0.0.1:3017/produto/BE-HID-SB`. A página mostrou preço comum de R$ 79,90 riscado, preço de consultor de R$ 39,95 e −50%. Também foi confirmado o produto atualizado em localhost com sessão existente.

## Causas e correções

- A lista externa de retornos tinha somente localhost:3000 e o site público. Com a confirmação do usuário, foram adicionados e conferidos após recarga os três retornos exatos: `http://localhost:3017/login`, `http://127.0.0.1:3017/login` e `http://192.168.100.8:3018/login`. O Site URL público foi preservado; nenhum curinga foi adicionado.
- O callback social agora usa somente a origem atual e `/login`. O produto desejado fica separado do callback, em um registro de navegação validado no sessionStorage, válido por 15 minutos e consumido uma única vez. Não contém tokens nem dados da sessão. URLs externas, rotas não autorizadas e registros vencidos, futuros ou corrompidos são descartados; indisponibilidade do armazenamento não impede o login.
- O efeito de verificação de sessão desativado não pode consumir o retorno nem navegar depois da desmontagem, inclusive na repetição de efeitos em desenvolvimento.
- O serviço de autenticação rejeita IPs literais que não sejam de loopback antes de avaliar sua lista de retornos. Por isso a entrada LAN adicionada ao painel não libera Google no IP 192.168.100.8. O comportamento foi reproduzido e conferido no código oficial do serviço. Não foi alterado o Site URL para contornar essa proteção.
- Na prévia acessada por IP, o site agora explica a limitação e desativa os três botões sociais antes da navegação, impedindo o retorno enganoso ao site público antigo. O formulário de e-mail e senha permanece habilitado. Links de confirmação/recuperação também exigem um endereço autorizado; a orientação informa isso. O envio desses links e a autenticação por senha no IP não foram testados com credenciais reais nesta retomada.

Referências verificadas: [URLs de retorno do Supabase](https://supabase.com/docs/guides/auth/redirect-urls) e [validação oficial de IPs e destinos](https://github.com/supabase/auth/blob/master/internal/utilities/request.go).

## Validação executada

- Compilação de produção webpack e TypeScript concluída, com geração das 33 páginas estáticas.
- Suíte principal: **196 aprovados, zero falhas e um HTTP condicional ignorado**.
- Componentes/rotas: **76 aprovados, zero falhas**.
- Os sete testes de retorno incluem callback limpo, consumo único, expiração, destinos inseguros, armazenamento bloqueado e IPs recusados.
- ESLint nos três arquivos alterados: zero erros; seis avisos existentes de navegação por `window.location.assign` nos fluxos de senha/cadastro.
- Navegador: novo Google no computador, produto com benefício após autenticação, mensagem de limitação e botão Google desativado no IP, formulário de e-mail habilitado. A mensagem também foi inspecionada em viewport de 390 × 844, sem transbordamento horizontal. Isso não equivale a teste físico em um telefone.
- Nenhum pagamento foi iniciado, nenhum pedido foi alterado e nenhuma nova mensagem foi enviada aos clientes.

## Abas e links

Fechadas 23 abas antigas/duplicadas do trabalho e as duas abas temporárias de teste. Restaram três abas na janela de trabalho, no grupo “Vitrine Ozonteck”: prévia atual, configuração de retornos do Supabase e configuração da Netlify. Favoritos e outras janelas/perfis pessoais não foram modificados. Fechamento de abas pode ser desfeito com Ctrl+Shift+T.

- Computador: `http://127.0.0.1:3017/` ou `http://localhost:3017/`.
- Produto conferido: `http://127.0.0.1:3017/produto/BE-HID-SB`.
- Celular na mesma rede: `http://192.168.100.8:3018/`. A visualização está disponível, mas login social por esse IP está indisponível conforme explicado acima.

As prévias foram reiniciadas com a compilação final e dependem deste computador ligado, do processo em execução e, no celular, da rede local. O endereço da rede pode mudar.

## Limites restantes

Este trabalho não publicou uma nova versão. A Netlify estava pausada por créditos e o domínio público continuava com a versão anterior na verificação desta sequência. Login social pelo celular requer uma prévia com nome de site autorizado; não foi criado um túnel público nem ampliada a lista para domínios adicionais. Recebimento dos novos e-mails nas duas caixas e os bloqueios externos de pagamentos documentados anteriormente continuam sem novo aceite. Quantidade 9999 e pesquisa formal de usabilidade futura não são pendências.
