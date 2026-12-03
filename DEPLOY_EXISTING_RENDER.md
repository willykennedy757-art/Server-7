# Deploy MiraServer 5.3.0 no Render existente

Esta atualização substitui a versão do backend dentro do serviço MiraFriends já existente. **Não crie outro serviço nem outro pacote de servidor.**

1. Faça backup/snapshot do PostgreSQL e mantenha uma cópia dos arquivos atualmente em produção.
2. Substitua os arquivos do diretório do backend pelo conteúdo deste ZIP, mantendo a estrutura na raiz usada pelo serviço atual.
3. Preserve `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS` e as demais variáveis já válidas. Não crie outro banco e não regenere o segredo de autenticação.
4. Use Node.js 20 ou superior, Build Command `npm install` e Start Command `npm start`.
5. Rode `npm run check` e `npm test` antes do deploy.
6. Publique no mesmo serviço Render e verifique `/health`, `/api/version`, login e acesso ao banco.
7. Quando a API 5.3.0 estiver saudável, publique o MiraFriends Web 5.3.0 na raiz do host do site.

## Banco

Na inicialização, o servidor executa `schema.sql`, que contém alterações aditivas/idempotentes (`CREATE TABLE IF NOT EXISTS` e `ADD COLUMN IF NOT EXISTS`) para esta atualização. Faça backup antes do boot atualizado. Não rode migrações duplicadas manualmente sem verificar a estrutura atual.

## IA (opcional)

O Mirax usa o provedor configurado no backend. Para habilitar respostas generativas, configure `KWAMI_AI_ENDPOINT`, `KWAMI_AI_API_KEY` e `KWAMI_AI_MODEL` como variáveis privadas do serviço. Sem elas, a aplicação usa a resposta de contingência. Nunca exponha a chave no frontend.

## Notificações e mídia

Notificações em segundo plano exigem VAPID, inscrição do dispositivo e permissão do usuário. Sinais de equipe permanecem pendentes e são consultados quando o destinatário volta a usar o aplicativo. A câmera do navegador exige HTTPS. O pipeline de vídeo existente remove áudio.

## Validação não executada aqui

Nenhum deploy Render, acesso à instância PostgreSQL, teste HTTP autenticado com usuários reais, ou teste em aparelho Android/WebView foi executado neste ambiente. Faça esses testes após o deploy e antes de considerar a atualização operacional em produção.
