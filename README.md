# MiraFriends Server 5.0.2

Backend compartilhado do MiraFriends e MiraDM. Node.js 20+, Express, Socket.IO e PostgreSQL. Todos os arquivos operacionais ficam na raiz do ZIP.

## Implantação no Render existente

- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Root Directory:** raiz do repositório do serviço (deixe vazio se os arquivos do ZIP forem enviados diretamente para a raiz).
- Use o mesmo serviço Render e a mesma instância PostgreSQL da versão anterior.

### Variáveis

Obrigatórias e já existentes no serviço: `DATABASE_URL` e `JWT_SECRET`. **Preserve os valores atuais** para manter a conexão com os dados e a validade das sessões existentes. O Render fornece `PORT`. `NODE_ENV=production` é recomendado.

Opcionais: `CORS_ORIGINS`, `PG_POOL_MAX`, `TRUST_PROXY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `TURN_SERVERS_JSON`, `PUBLIC_BASE_URL`, `FFMPEG_PATH`. Não há Firebase nem OneSignal obrigatório.

## Atualizações 5.0.2

- Temas fixos dos 19 Miraculous sincronizados no catálogo PostgreSQL; paletas não são escolhidas livremente pelo usuário.
- Cuidado de Kwami com presença diária consecutiva, nascimento após três dias e alimentação a cada 48 horas. O estado é salvo no PostgreSQL.
- Migração aditiva `Database_Migrations_007_kwami_care.sql`; `schema.sql` cria a tabela automaticamente no boot sem apagar dados existentes.
- Rotas novas: `GET /api/kwami/companion`, `POST /api/kwami/companion/check-in` e `POST /api/kwami/companion/feed`.
- `GET /health` anuncia `kwami-birth-care`, `fixed-miraculous-palettes` e `kwami_ai_configured`.
- A IA externa continua opcional. Para ativá-la, configure `KWAMI_AI_ENDPOINT`, `KWAMI_AI_API_KEY` e `KWAMI_AI_MODEL` nos Environment Variables do serviço; nenhuma chave é incluída no ZIP.
- Nenhuma tabela é apagada, nenhuma conta/conversa/publicação é truncada e o banco existente é preservado.

## Atualizações 5.0.1

- CORS agora usa lista explícita e nega origens de navegador quando a lista está vazia.
- Kwamis podem usar API compatível com Chat Completions por variáveis privadas do Render.
- Resposta local permanece disponível como fallback, com limite de uso por conta.
- API anuncia `5.0.1`; não exige migração nova de banco.

## Atualizações 5.0.0

- API anuncia `5.0.0`.
- Solicitações de amizade com aceite/recusa, listagem de amigos e remoção de amizade.
- Novas conversas, mensagens e interações de Kwami em conversa exigem amizade aceita; o backend aplica a regra, não apenas a interface.
- Na inicialização, conversas antigas e follows mútuos são convertidos em amizades iniciais, mantendo o histórico de mensagens. A associação é aditiva e idempotente.
- Perfis, busca, sugestões, publicações e MiraDM recebem estado de amizade para apresentar o botão correto.
- Contas oficiais continuam controladas pelas rotas administrativas e são marcadas com `✦ Conta oficial` nos cartões e perfis.
- Notificações são sempre persistidas em `mf_notifications` e emitidas por Socket.IO. Web Push funciona quando VAPID e inscrição/permissão do dispositivo estão configurados.

## Migração e preservação de dados

1. Faça snapshot/backup do PostgreSQL antes de publicar.
2. Atualize os arquivos do serviço sem alterar `DATABASE_URL`, `JWT_SECRET` nem trocar o banco.
3. O `schema.sql` cria `mf_friend_requests` e `mf_friendships` com `IF NOT EXISTS` e preenche amizades iniciais com base em conversas existentes e follows mútuos. Não contém `DROP`, `TRUNCATE` ou exclusão de mensagens.
4. A migration independente está em `Database_Migrations_006_friendships.sql`; normalmente o servidor aplica o schema na inicialização, então não é necessário executá-la à parte. Não execute a mesma migração manualmente sem conferir o estado do banco.
5. Após o deploy, confira `GET /health` e `GET /api/version`; a resposta esperada informa `5.0.2` e conexão com o banco.

## Notificações sem OnePush/OneSignal

Não há dependência de OnePush/OneSignal: notificações sociais ficam salvas no PostgreSQL, chegam em tempo real por Socket.IO e têm consulta periódica no cliente. Para notificação do sistema operacional com o app em segundo plano/fechado, navegador/WebView precisa oferecer Web Push, o usuário precisa conceder permissão e o servidor precisa de `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `VAPID_SUBJECT`, além de uma inscrição válida. Nenhum site pode contornar a permissão do sistema ou garantir push com o aparelho offline. Sem VAPID, a notificação continua disponível na caixa do app e enquanto a conexão do cliente estiver ativa.

## Testes

`npm run check` verifica sintaxe JavaScript. `npm test` executa as verificações estáticas e testes do pipeline de mídia. Eles não substituem testes HTTP com PostgreSQL de homologação, nem testam a instância de produção. Nenhum deploy ou alteração no banco de produção foi feito durante esta preparação.

## Recursos ainda não implementados nesta entrega

MiraGroups, MiraPages, MiraArchive, MiraProfile Studio completo, MiraWiki, MiraBoard, transmissão broadcast com mídia de servidor e reformulação funcional completa dos minijogos não foram construídos nesta revisão. O MiraLive existente ainda é sinalização para chamadas WebRTC diretas (não é uma plataforma de transmissão de um para muitos) e o MiraGames existente foi preservado, não substituído por um sistema de progressão 2.0. Esses itens exigem módulos, interface e/ou infraestrutura adicional; não são apresentados como concluídos.


## Promover uma conta existente a administradora (operação única)

O servidor usa `mf_users.username` para localizar a conta e `mf_users.role` para autorização. O cargo `admin` é reconhecido por `isAdmin` e `isStaff`, cobrindo as rotas administrativas do MiraFriends e a emissão da sessão restrita do MiraDM. A promoção não é exposta por endpoint HTTP.

Depois de fazer backup do PostgreSQL, execute **no Shell do serviço Render existente** (ou em ambiente operacional confiável que tenha a mesma `DATABASE_URL`):

```bash
npm run promote:admin -- kelygom
```

O script usa a `DATABASE_URL` já configurada, abre transação, bloqueia a linha encontrada, altera somente `mf_users.role` para `admin` e grava auditoria em `mf_admin_audit`. Não cria usuário, não altera senha/ID nem toca em publicações, contatos ou mensagens. Se a conta não existir, a transação é cancelada. Se já for `admin`, a operação é idempotente.

Não coloque `DATABASE_URL` em código, frontend, chat ou repositório. Não envie credenciais ao assistente. Se o Shell do plano/serviço não estiver disponível, execute o script localmente em ambiente confiável com `DATABASE_URL` definida como variável de ambiente; não cole a URL em mensagens.

Após a execução, faça novo login no MiraFriends para obter os dados de cargo atualizados. A sessão MiraDM é temporária e deve ser solicitada novamente pelo fluxo existente. A função `creator`/`owner` continua exclusiva; `admin` não é promovido implicitamente a Criador/Proprietário.
