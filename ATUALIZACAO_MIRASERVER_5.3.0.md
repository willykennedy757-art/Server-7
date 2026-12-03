# MiraServer 5.3.0 — Atualização integrada

Atualização incremental do servidor existente MiraServer 5.0.2. O pacote mantém o mesmo serviço/API e não cria um segundo backend.

## Novos sistemas e rotas

- Curtidas e comentários em Storys, com respostas, menções, notificações e resposta do Mirax quando mencionado e habilitado.
- Perfis públicos com listas de publicações, publicações curtidas/salvas, seguidores e seguindo; privacidade e opção do titular para exibir publicações salvas.
- Equipes vinculadas a Miraculous e portadores; a API valida a associação entre o símbolo escolhido e o portador adicionado.
- Sinais de equipe persistentes para entrega posterior; o app confirma/consulta sinais quando o integrante volta a ficar disponível.
- Conversas do Mirax e perfil oficial social; configurações administrativas e publicação em nome do Mirax.
- Respostas do Mirax em comentários de publicações/vídeos e Storys quando mencionado como `@Mirax` e a configuração estiver habilitada.
- Cobertura de mídia para publicações/vídeos.
- Exclusão de conta própria e exclusão administrativa de contas comuns, com limpeza dos dados associados e registro administrativo; banimento/suspensão continuam separados. Contas `owner`, `creator` e `official` são protegidas contra exclusão pela rota administrativa.
- O chat do Kwami pessoal só aceita mensagens após o companheiro chegar ao estágio `born`.
- Finalização de chamadas Miraculous ativas quando o usuário envolvido exclui a conta.

## Banco de dados

O `server.js` executa o `schema.sql` na inicialização. O schema desta versão é aditivo/idempotente e cria as tabelas/colunas necessárias com `IF NOT EXISTS` e `ADD COLUMN IF NOT EXISTS`; não contém `DROP` ou `TRUNCATE`. Ainda assim, faça backup/snapshot do PostgreSQL antes do deploy. Não execute migrações manualmente sem verificar se o boot já aplicou as mesmas estruturas.

## Configuração do provedor de IA (opcional)

Para respostas generativas do Mirax e dos Kwamis, configure no serviço Render existente:

- `KWAMI_AI_ENDPOINT` — URL HTTPS da rota de chat compatível.
- `KWAMI_AI_API_KEY` — chave privada do provedor.
- `KWAMI_AI_MODEL` — nome exato do modelo.
- `KWAMI_AI_TIMEOUT_MS` — opcional, padrão 20000.
- `KWAMI_AI_MAX_TOKENS` — opcional, padrão 400.

Nunca coloque a chave no frontend ou em arquivo público. Sem as três primeiras variáveis, o servidor usa respostas de contingência; isso não significa que uma IA externa esteja conectada.

## Deploy no Render existente

1. Faça snapshot/backup do PostgreSQL e mantenha o deploy anterior disponível para rollback.
2. Atualize os arquivos deste ZIP na raiz do repositório/backend ligado ao mesmo serviço Render atual.
3. Preserve `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS` e as demais variáveis válidas. Não crie outro banco nem gere outro segredo de sessão.
4. Use Node.js 20 ou superior, Build Command `npm install` e Start Command `npm start`.
5. Execute `npm run check` e `npm test` antes de enviar.
6. Faça deploy no mesmo serviço. Após o boot, confira `/health`, `/api/version`, conexão ao banco e autenticação com uma conta de teste.
7. Publique o ZIP MiraFriends Web 5.3.0 somente depois que a API 5.3.0 estiver saudável.

## Limites desta validação

Os testes deste pacote incluem verificação estática de rotas/schema, sintaxe e teste do pipeline de mídia. Eles não substituem testes HTTP autenticados com PostgreSQL real. Não foi feito deploy no Render, não houve acesso às variáveis/DB de produção, nem teste em Android/WebView. Push em segundo plano depende de VAPID e permissão. O pipeline existente remove áudio dos vídeos processados.
