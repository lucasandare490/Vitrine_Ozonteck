# Publicação e conferência final

**Registro histórico da etapa `4675252`.** A aplicação avançou para `052a8e8` em 01/12, e a resposta real, os dois e-mails, a sincronização entre contas, notificações e relatório já foram conferidos. Estado atual: [integração entre administração e cliente](integracao-adm-cliente-2026-12-01.md).

Conferência realizada entre a noite de 30/11 e a madrugada de 01/12/2026, horário de Fortaleza. Este registro complementa a [revisão consolidada](revisao-consolidada-2026-11-30.md), sem substituir os resultados locais anteriores.

## Publicação concluída

- Site público: **https://ozonteck-recife.netlify.app/**.
- Aplicação publicada: **`main@4675252`**. Os cinco commits que estavam somente no computador foram enviados ao repositório.
- Netlify confirmou “Your deploy completed successfully” e “Published deploy”, com duas funções e 87 arquivos novos, em 1min24s.
- [Publicação exata](https://app.netlify.com/projects/ozonteck-recife/deploys/6b0e3726f877847c0048a384): `6b0e3726f877847c0048a384`.
- A restrição anterior por créditos não estava ativa. Foi utilizado o plano existente; não houve contratação, cartão ou alteração de plano.
- SMTP habilitado em produção, remetente da loja configurado e nome da credencial presente. O valor secreto não foi revelado nem copiado. Configuração local desabilitada não representa a configuração pública.

## Conferência da versão pública

| Item | Evidência observada |
| --- | --- |
| Oito novos produtos | Oito registros públicos ativos, oito páginas HTTP 200 com EAN e resumo, oito imagens otimizadas HTTP 200 e oito entradas no sitemap. |
| Seis rótulos dos vídeos | pH e seção de ingredientes destacados presentes no HTML publicado. Oito fichas passaram em `publicacao-verificacao-final.json`. |
| Benefício ativo | Na conta autenticada, WO3 Equilibrium: R$ 109,90 riscado, R$ 54,95 verde e −50%. Nome em cor escura. Indicação de benefício na conta. |
| Sem benefício/visitante | Mesmo produto por R$ 109,90, sem preço riscado e com nome na mesma cor escura. |
| Busca no celular | Busca WO3 com fotos, título escuro e preço correspondente à conta. Amino Repair: R$ 119,90 riscado, R$ 59,95 e −50%. |
| Layout de celular | Janela de 390 × 844; largura útil e largura de conteúdo iguais a 375 px. Sem transbordamento horizontal na ficha observada. |
| Navegação inferior | Removido o selo “Powered by Netlify” pela opção oficial gratuita “Show the badge on this project”. Após recarregar, os cinco atalhos ficaram livres. Sem alteração de CSS ou nova compilação. |
| Sessões | Conta real apresentou doze sessões, indicação da atual e paginação em duas páginas. Nenhuma sessão real foi revogada durante esta conferência. |
| SEO público | Teste HTTP de identidade, metadados, imagens de marca e robots passou. Primeira execução falhou porque o processo de teste esperava localhost; a segunda usou `NEXT_PUBLIC_SITE_URL` público e passou, sem alteração da aplicação. |
| Organização | Duas abas antigas de teste (prévia offline na porta 3108 e login local) fechadas. |

## E-mails realmente recebidos

Não se trata apenas de renderização ou aceite SMTP. As mensagens abaixo foram encontradas dentro das caixas de entrada correspondentes.

### Atendimento

Um único atendimento técnico identificado como `[VERIFICAÇÃO AUTORIZADA] Publicação 4675252` foi registrado pela própria conta do usuário, sem compra nem cobrança. Protocolo: `cfe9cc62-3619-4490-8f2c-9a93449df34e`.

- **Cliente:** “Recebemos sua solicitação — Ozonteck Recife”, mensagem Gmail `1a22f8a5132b2b43`, recebida em 01/12/2026 às 02:58:41 UTC, etiqueta INBOX. Link aponta para o atendimento específico em `/suporte?atendimento=...`.
- **Loja:** “Novo atendimento — Ozonteck Recife”, recebida na caixa de entrada às 23:58 de 30/11, horário local. Link aponta para o mesmo atendimento em `/admin/suporte?atendimento=...`. A cópia da pasta Enviados não foi usada como prova de recebimento do cliente.
- Banco: os dois destinatários estão `sent`, uma tentativa cada, sem erro. Aviso `support_received` criado e ainda não lido. Atendimento permanece `aberto`, aguardando a conferência e resposta pelo administrador.

### Interesse

O interesse já registrado da própria conta foi processado pelo agendamento público, sem duplicar o cadastro ou reenviar registros em massa. Referência: `d893dcdb-a3cf-4004-b02b-18fdf9f586d7`.

- **Cliente:** “Interesse registrado — Ozonteck Recife”, mensagem Gmail `1a22f8bdff9d9934`, recebida em 01/12/2026 às 03:00:23 UTC, etiqueta INBOX. O texto distingue registro de interesse da liberação do benefício de consultor.
- **Loja:** “Novo interesse — Ozonteck Recife”, recebida na caixa de entrada às 00:05 de 01/12, horário local. Corpo e link identificam o interessado exato em `/admin/interessados?interessado=...`.
- Banco: destinatários cliente e loja `sent`, uma tentativa cada, sem erro. Confirmações persistidas às 03:00:24 e 03:05:18 UTC.

## Limites restantes

É necessária uma sessão de administrador existente para conferir o aviso no painel, responder e encerrar o atendimento técnico, verificar os e-mails de resposta e revisar os filtros do relatório publicado. A sessão de cliente não foi promovida e nenhuma autenticação foi contornada.

Continuam dependentes de evidência externa: liberação do débito pelo provedor, compensação real de boleto, documentos dos oito pedidos antigos, teste físico completo em Android/iPhone, composição integral dos trechos ilegíveis e rótulo completo do Supremo 100 ml. Nenhuma dessas pendências impede visualizar os cadastros já ativos. Não foram inventados pagamentos, composição ou aprovações.

Os testes anteriores (202 unitários, 91 de componentes, 16 verificações SQL, build/TypeScript e lint sem erros) não foram repetidos sem mudança de código. Nesta etapa foram acrescentadas as conferências da versão pública, banco e recebimento real descritas acima.
