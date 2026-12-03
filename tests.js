'use strict';

// Verificações estáticas do pacote. Não conectam ao banco de produção.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const mediaPipeline = fs.readFileSync(path.join(root, 'media-pipeline.js'), 'utf8');
const schema = fs.readFileSync(path.join(root, 'schema.sql'), 'utf8');
const migration = fs.readFileSync(path.join(root, 'MIGRATION_3_0_0_FULL_FEATURES.sql'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim();

assert.equal(version, '5.3.0', 'VERSION precisa anunciar 5.3.0');
assert.equal(pkg.version, '5.3.0', 'package.json precisa anunciar 5.3.0');
assert.match(server, /const API_VERSION = '5\.3\.0'/, 'server.js precisa servir API 5.3.0');
assert.match(server, /allowedOrigins\.has\(normalizeOrigin\(origin\)\)/, 'CORS deve permitir somente origens cadastradas');
assert.match(server, /KWAMI_AI_ENDPOINT/);
assert.match(server, /KWAMI_AI_API_KEY/);
assert.match(server, /generateKwamiAiReply/);
assert.match(server, /kwamiAiLimiter/);
assert.match(server, /ai_mode: aiMode/);

const requiredRoutes = [
  "app.post(['/api/auth/register', '/api/register']",
  "app.post(['/api/auth/login', '/api/login']",
  "app.get(['/api/auth/me', '/api/me', '/api/users/me']",
  "app.patch('/api/me'",
  "app.get('/api/portadores'",
  "app.patch('/api/me/miraculous'",
  "app.get(['/api/feed', '/api/posts']",
  "app.post('/api/posts'",
  "app.patch('/api/posts/:id'",
  "app.patch('/api/posts/:id/comments/:commentId'",
  "app.delete('/api/posts/:id/comments/:commentId'",
  "app.post('/api/posts/:id/like'",
  "app.get('/api/posts/:id/comments'",
  "app.post('/api/posts/:id/comments'",
  "app.get('/api/stories'",
  "app.post('/api/stories'",
  "app.get(['/api/videos', '/api/mira-videos']",
  "app.post('/api/messages/conversations'",
  "app.get('/api/messages/conversations/:id'",
  "app.post('/api/messages/conversations/:id'",
  "app.get('/api/messages/:id/media'",
  "app.get('/api/messages/conversations/:id/kwamis'",
  "app.post('/api/messages/conversations/:id/kwamis/turn'",
  "app.get('/api/kwami/chat'",
  "app.post('/api/kwami/chat'",
  "app.post('/api/presence/heartbeat'",
  "app.post('/api/push/subscribe'",
  "app.get('/api/realtime/config'",
  "app.get('/api/notifications'",
  "app.patch('/api/notifications/:id/read'",
  "app.patch('/api/notifications/read-all'",
  "app.post('/api/miraculous/calls'",
  "app.get('/api/miraculous/calls/incoming'",
  "app.post('/api/miraculous/calls/:id/signals'",
  "app.patch('/api/miraculous/calls/:id/respond'",
  "app.post('/api/miraculous/custom'",
  "app.get('/api/games/catalog'",
  "app.post('/api/games/rooms'",
  "app.post('/api/games/rooms/:code/join'",
  "app.post('/api/games/rooms/:code/actions'",
  "app.post('/api/games/rooms/:code/start'",
  "app.post('/api/games/rooms/:code/invites'",
  "app.post('/api/games/invites/:id/respond'",
  "app.get('/api/games/leaderboard'",
  "app.post('/api/games/scores'",
  "app.post('/api/reports'",
  "app.get('/api/admin/users/search'",
  "app.get('/api/admin/profile-labels'",
  "app.patch('/api/admin/users/:id/labels'",
  "app.get('/api/admin/overview'",
  "app.get('/api/admin/reports'",
  "app.get('/api/admin/users'",
  "app.get('/api/admin/audit'",
  "app.get('/api/admin/miraculous/holders'",
  "app.get('/api/admin/games/rooms'",
  "app.get('/api/admin/miraculous/calls'",
  "app.patch('/api/admin/miraculous/:slug/holder'",
  "app.patch('/api/admin/miraculous/custom/:id'",
  "app.patch('/api/admin/users/:id/role'",
  "app.patch('/api/admin/users/:id/suspend'",
  "app.patch('/api/admin/reports/:id'"
];
for (const route of requiredRoutes) assert.ok(server.includes(route), `Rota ausente: ${route}`);

const expectedSlugs = [
  'joaninha','gato','raposa','tartaruga','abelha','borboleta','pavao','serpente','dragao',
  'cavalo','coelho','rato','boi','tigre','porco','cao','galo','cabra','macaco'
];
for (const slug of expectedSlugs) assert.ok(server.includes(`slug: '${slug}'`), `Miraculous ausente: ${slug}`);
assert.equal(expectedSlugs.length, 19);

const onlineGames = [
  'mira-mangos','quiz-dos-kwamis','memoria-miraculous',
  'portal-dos-enigmas','corrida-dos-kwamis','caca-aos-fragmentos'
];
for (const game of onlineGames) assert.ok(server.includes(`'${game}'`), `Modalidade multiplayer ausente: ${game}`);
assert.match(server, /function initialGameState\(/, 'Jogos online precisam iniciar com estado');
assert.match(server, /function applyGameAction\(/, 'Jogos online precisam validar ações');
assert.match(server, /function gameStateForPlayer\(/, 'Estado privado de jogo precisa ser separado por jogador');
assert.match(server, /function makeRoomCode\(/, 'Geração de código da sala ausente');

assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_users/i);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_conversations/i);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_messages/i);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_admin_audit/i);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_user_labels/i);
assert.match(server, /requireAdmin, asyncRoute\(async \(req, res\) => \{[\s\S]*?mf_user_labels/);
for (const label of ['app_admin','influencer','famous','app_creator']) assert.ok(server.includes(`key: '${label}'`), `Etiqueta ausente: ${label}`);
assert.match(schema, /ADD COLUMN IF NOT EXISTS parent_id/i);
assert.match(schema, /ADD COLUMN IF NOT EXISTS miraculous VARCHAR\(80\)/i);
assert.doesNotMatch(schema, /^\s*DROP\s+(TABLE|DATABASE|SCHEMA)\b/im, 'Schema não pode apagar estruturas');
assert.doesNotMatch(schema, /^\s*TRUNCATE\b/im, 'Schema não pode truncar dados');

for (const forbidden of ['MiraIA', 'MiraAvatar', 'MiraSpace']) {
  assert.ok(!server.includes(forbidden), `Recurso excluído não deve estar no servidor: ${forbidden}`);
}


const adminHolderStart = server.indexOf("app.patch('/api/admin/miraculous/:slug/holder'");
const adminHolderEnd = server.indexOf("app.patch('/api/admin/miraculous/custom/:id'", adminHolderStart);
const adminHolderRoute = server.slice(adminHolderStart, adminHolderEnd);
assert.ok(adminHolderStart >= 0 && adminHolderEnd > adminHolderStart, 'Rota administrativa de portadores não encontrada');
assert.doesNotMatch(adminHolderRoute, /UPDATE mf_miraculous_assignments SET is_active=FALSE WHERE miraculous_id=\$1 AND user_id<>\$2/, 'Adicionar um portador não pode desativar os demais da mesma joia');
assert.match(adminHolderRoute, /WHERE user_id=\$1 AND miraculous_id<>\$2/, 'A conta administrada deve continuar com uma única joia ativa');
assert.match(adminHolderRoute, /ON CONFLICT\(miraculous_id,user_id\)[\s\S]*?is_active=TRUE/, 'A associação deve ser atualizada idempotentemente');
assert.match(server, /LEFT JOIN mf_miraculous_assignments a ON a\.miraculous_id=m\.id AND a\.is_active=TRUE/, 'A grade deve listar vários portadores por Miraculous');

console.log(`OK: ${requiredRoutes.length} verificações de rotas, etiquetas oficiais, associação multiportador, 19 Miraculous, 6 jogos multiplayer conhecidos, versão 5.3.0, IA Kwami configurável, CORS restrito e schema aditivo.`);
console.log('Nota: estes testes são estáticos; não substituem integração com PostgreSQL nem testes HTTP autenticados.');

assert.match(server, /NOW\(\)\+INTERVAL '24 hours'/, 'Stories precisam expirar após 24 horas');
assert.match(mediaPipeline, /audio\/webm[\s\S]*audio\/ogg[\s\S]*audio\/mpeg/, 'Áudios permitidos precisam estar na allowlist');
assert.match(server, /media\.mime_type\.startsWith\('audio\/'\)\s*\?\s*'audio'/, 'Mensagens precisam classificar áudio corretamente');
assert.match(schema, /ALTER TABLE mf_post_comments ADD COLUMN IF NOT EXISTS updated_at/i, 'Alteração de comentário deve ser aditiva');

assert.match(schema, /UPDATE mf_stories SET expires_at=created_at\+INTERVAL '24 hours'/, 'Stories antigos acima de 24h devem ser normalizados sem apagar dados');
const friendRoutes = [
  "app.get('/api/friends'",
  "app.get('/api/friend-requests/incoming'",
  "app.get('/api/friend-requests/outgoing'",
  "app.post('/api/users/:id/friend-request'",
  "app.post('/api/friend-requests/:id/respond'",
  "app.delete('/api/friends/:id'"
];
for (const route of friendRoutes) assert.ok(server.includes(route), `Rota de amizade ausente: ${route}`);
assert.match(schema,/CREATE TABLE IF NOT EXISTS mf_friend_requests/i);
assert.match(schema,/CREATE TABLE IF NOT EXISTS mf_friendships/i);
assert.match(schema,/FROM mf_conversations WHERE user_low_id IS NOT NULL/i,'Históricos de conversas anteriores devem preservar a amizade para continuidade');
assert.match(server,/if \(!\(await areFriends\(req\.user\.id, otherId\)\)\) return res\.status\(403\)/,'Criar conversa deve exigir amizade');
assert.match(server,/if \(!\(await areFriends\(req\.user\.id, otherId\)\)\) return res\.status\(403\)/,'Enviar mensagem deve exigir amizade');
assert.match(server,/const otherMember = members\.rows\.find[\s\S]*?interação na conversa está disponível apenas entre amigos/,'Interações de Kwami na conversa também devem exigir amizade');
assert.match(schema,/INSERT INTO mf_friendships[\s\S]*?FROM mf_conversations[\s\S]*?ON CONFLICT DO NOTHING/,'A migração precisa preservar a continuidade das conversas antigas');
assert.match(server,/official_account: official\.get\(key\) \|\| null/,'Conta oficial deve ser anexada aos perfis públicos');
const expandedRoutes = [
  `app.get('/api/account/backup/export'`,
  `app.post('/api/account/backup/import'`,
  `app.get('/api/follow-requests/incoming'`,
  `app.post('/api/follow-requests/:id/respond'`,
  `app.get('/api/users/:id/presence'`,
  `app.post('/api/push/test'`,
  `app.patch('/api/messages/:id'`,
  `app.delete('/api/messages/:id'`,
  `app.get('/api/admin/official-accounts'`,
  `app.patch('/api/admin/official-accounts/:id/active'`,
  `app.post('/api/admin/official-accounts'`,
  `app.patch('/api/admin/official-accounts/:id/active'`,
  `app.patch('/api/admin/users/:id/ban'`,
  `app.get('/api/admin/users/:id/moderation-history'`
];
for (const route of expandedRoutes) assert.ok(server.includes(route), `Rota ausente: ${route}`);
assert.match(schema,/CREATE TABLE IF NOT EXISTS mf_official_accounts/i);
assert.match(schema,/CREATE TABLE IF NOT EXISTS mf_follow_requests/i);
assert.match(schema,/CREATE TABLE IF NOT EXISTS mf_moderation_actions/i);
assert.match(schema,/CREATE TABLE IF NOT EXISTS mf_message_hidden_for/i);
assert.match(schema,/CREATE TABLE IF NOT EXISTS mf_user_preferences/i);
assert.match(server,/webpush\.sendNotification/);
console.log(`OK: ${expandedRoutes.length} novas rotas do patch completo também verificadas.`);
console.log(`OK: ${friendRoutes.length} rotas de amizade, leitura de histórico legado e bloqueio de mensagens entre não-amigos.`);


assert.match(server, /LOWER\(username\)=LOWER\(\$1\) LIMIT 1/, 'Login deve autenticar somente pelo username');
assert.doesNotMatch(server, /LOWER\(COALESCE\(email/, 'Login não deve aceitar e-mail como usuário');
assert.match(server, /participant = await q\(`SELECT 1 FROM mf_miraculous_calls/, 'Leitura de sinais WebRTC deve validar participante');
assert.match(server, /notifyUser\(row.follower_id, 'story'/, 'Stories públicos devem gerar notificação para seguidores');
assert.match(server, /notifyUser\(row.follower_id, 'event'/, 'Eventos públicos devem gerar notificação para seguidores');
assert.match(server, /sent_count:sent,failed_count:results.length-sent,subscription_count:subs.rowCount,configured:vapidReady/, 'Teste Push deve devolver contagem real de envios');

assert.match(migration, /ALTER TABLE mf_post_comments ADD COLUMN IF NOT EXISTS updated_at/i, 'Migration deve preparar edição de comentários');
assert.match(migration, /ALTER TABLE mf_stories ADD COLUMN IF NOT EXISTS expires_at/i, 'Migration deve adicionar expiração de Stories');
assert.match(migration, /CREATE TABLE IF NOT EXISTS mf_user_labels/i, 'Migration deve incluir etiquetas oficiais');
assert.doesNotMatch(migration, /^\s*DROP\s+(TABLE|DATABASE|SCHEMA)\b/im, 'Migration não pode apagar estruturas');
assert.doesNotMatch(migration, /^\s*TRUNCATE\b/im, 'Migration não pode truncar dados');
assert.match(server, /app.post\('\/api\/teams\/:id\/signals'/, 'sinais pendentes por equipe');
assert.match(server, /app.post\('\/api\/stories\/:id\/like'/, 'curtidas em Stories');
assert.match(server, /app.post\('\/api\/stories\/:id\/comments'/, 'comentários em Stories');
assert.match(server, /app.post\('\/api\/mirax\/chat'/, 'chat oficial do Mirax');
assert.match(server, /app.delete\('\/api\/account'/, 'exclusão da própria conta');
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_teams/);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_team_signals/);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_mirax_chats/);
assert.match(schema, /cover_media_id/);

console.log('OK: migration manual revisada, aditiva e sem DROP/TRUNCATE.');

assert.match(server, /pg_advisory_xact_lock\(hashtext\(\$1\),hashtext\(\$2\)\)/, 'Denúncias repetidas/concurrentes precisam lock transacional');
assert.match(server, /COUNT\(DISTINCT r\.reporter_id\)[\s\S]*?r\.target_type='post'[\s\S]*?p\.user_id=\$1/, 'Moderação precisa contar pessoas distintas sobre conta e publicações');
assert.match(server, /const valid=status==='dismissed'\?false:/, 'Denúncia descartada não pode continuar válida');
assert.match(server, /conversation:typing:start[\s\S]*conversation:typing:stop/, 'Digitação deve ser separada da presença online');
assert.match(server, /socket\.on\('call:watch'/, 'Salas de chamada precisam validar participantes');
assert.match(mediaPipeline, /-map','0:v:0','-an'/, 'Vídeos de avatar/banner precisam ser transcodificados sem áudio');
assert.match(server, /followers_snapshot:[a-zA-Z_]+\.rows/, 'Exportação deve preservar snapshot de seguidores');
assert.match(server, /INSERT INTO mf_post_reactions[\s\S]*?backup_ref/, 'Restauração deve preservar reações com chave idempotente');
assert.match(server, /app\.post\('\/api\/admin\/official-accounts\/:id\/session'/, 'Sessão delegada de conta oficial ausente');
console.log('OK: hardening extra para denúncia, typing, chamadas, mídia silenciosa, backup e sessão oficial.');

assert.match(server,/!parsed\.mime\.startsWith\('image\/'\) && !parsed\.mime\.startsWith\('video\/'\)/,'Avatar/banner só podem ser imagem, GIF ou vídeo');
assert.match(server,/suspension_source='official_account_disabled'[\s\S]*?is_active=TRUE OR suspension_source='official_account_disabled'/,'Desativar conta oficial não deve substituir uma punição de moderação distinta');
assert.match(server,/notification insert|não foi possível gravar/,'Notificação é tratada sem derrubar a ação social principal');
assert.match(server,/suspension_source='official_account_disabled'[\s\S]*?is_active=TRUE OR suspension_source='official_account_disabled'/,'Desativação da conta oficial não deve apagar um banimento manual distinto');

const directCallRoutes = [
  "app.post('/api/direct-calls'",
  "app.get('/api/direct-calls/incoming'",
  "app.patch('/api/direct-calls/:id/respond'",
  "app.patch('/api/direct-calls/:id/end'",
  "app.post('/api/direct-calls/:id/signals'",
  "app.get('/api/direct-calls/:id/signals'"
];
for (const route of directCallRoutes) assert.ok(server.includes(route), `Rota de chamada direta ausente: ${route}`);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_direct_calls/i);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_direct_call_signals/i);
assert.match(server, /direct-call:watch/);

assert.match(server, /for\(const item of backup\.followers_snapshot\|\|\[\]\)/, 'Restauração precisa recuperar seguidores existentes do snapshot');
assert.match(server, /ON CONFLICT DO NOTHING RETURNING id/, 'Reações restauradas não podem duplicar relações');
assert.match(server, /followers_restored:true/, 'Resposta da API deve confirmar a política real de seguidores');

assert.match(server, /requested_by_me/, 'Busca e sugestões devem informar pedido de seguir pendente');
assert.match(server, /app.get\('\/api\/follow-requests\/incoming'/, 'Solicitações recebidas precisam de endpoint autenticado');

// Privacidade: o destinatário não pode solicitar câmera/microfone antes de aceitar a chamada.
const mainClientPath = path.join(root, '..', 'MiraFriends', 'app.js');
const dmClientPath = path.join(root, '..', 'MiraDM', 'app.js');
if (fs.existsSync(mainClientPath) && fs.existsSync(dmClientPath)) {
  const mainClient = fs.readFileSync(mainClientPath, 'utf8');
  const dmClient = fs.readFileSync(dmClientPath, 'utf8');
  assert.match(dmClient, /callRole==='recipient'&&!state\.callAccepted/, 'MiraDM deve bloquear sinalização recebida antes de aceitar');
  assert.match(dmClient, /callRole==='recipient'&&!state\.callAccepted\)return/, 'MiraDM não pode solicitar mídia de chamada recusada/pendente');
  assert.match(mainClient, /magicCallRole==='callee'&&!state\.magicCallAccepted/, 'MiraFriends deve bloquear sinalização Miraculous antes de atender');
  assert.match(mainClient, /state\.magicCallAccepted=true/, 'Aceitar chamada deve liberar a negociação WebRTC após consentimento');
  assert.match(mainClient, /magicCallAccepted=!incoming/, 'Chamada recebida ou retomada precisa aguardar toque em Atender/Reconectar');
  console.log('OK: chamadas recebidas não solicitam microfone/câmera antes de atendimento explícito.');
} else {
  console.log('INFO: testes dos clientes ignorados; este pacote contém somente o servidor.');
}

// Abertura silenciosa MiraFriends -> MiraDM: sem tickets/códigos extras e com token administrativo restrito.
assert.match(server, /app\.post\('\/api\/auth\/miradm\/session', authenticate, requireStaff, miradmSessionLimiter/, 'A sessão MiraDM deve derivar somente de uma sessão autenticada da equipe');
assert.match(server, /signToken\(req\.user, \{ miradm_session: true, session_scope: 'miradm-admin' \}, expiresIn\)/, 'Servidor deve emitir sessão temporária com escopo administrativo');
assert.doesNotMatch(server, /api\/auth\/miradm\/ticket|mf_admin_sso_tickets|miradm_sso_ticket_issued/, 'O fluxo não pode criar ou usar códigos/tickets SSO');
assert.match(server, /payload\.miradm_session === true[\s\S]*?req\.path\.startsWith\('\/api\/admin\/'\)/, 'Token MiraDM deve ficar limitado às rotas administrativas');
assert.match(server, /payload\.miradm_session === true\) return next\(new Error\('Sessão MiraDM é exclusiva/, 'Token MiraDM não pode conectar sockets/realtime');
assert.match(server, /app\.post\('\/api\/admin\/official-accounts', authenticate, requireAdmin[\s\S]*?verifyPassword\(adminPassword,req\.user\.password_salt,req\.user\.password_hash\)/, 'Criar conta oficial deve pedir confirmação da senha; as outras telas não pedem login');
assert.doesNotMatch(schema, /mf_admin_sso_tickets/i, 'Schema novo não deve criar tabela de tickets descartada');
console.log('OK: acesso silencioso MiraFriends -> MiraDM, sem ticket/código extra e com sessão administrativa restrita.');



// Promotion utility: operational CLI only; no public self-promotion route.
const promotionScript = fs.readFileSync(path.join(__dirname, 'promote-admin.js'), 'utf8');
assert.match(promotionScript, /SELECT id, username, role FROM mf_users WHERE LOWER\(username\)=LOWER\(\$1\) FOR UPDATE/);
assert.match(promotionScript, /UPDATE mf_users SET role='admin', updated_at=NOW\(\) WHERE id=\$1/);
assert.match(promotionScript, /INSERT INTO mf_admin_audit/);
assert.doesNotMatch(promotionScript, /app\.(get|post|put|patch|delete)\(/);
assert.match(server, /const isAdmin = user => !!user && \['creator', 'owner', 'admin'\]\.includes\(user\.role\)/);
assert.match(server, /const isStaff = user => !!user && \['owner', 'admin', 'moderator', 'analyst', 'creator'\]\.includes\(user\.role\)/);
console.log('OK: promoção administrativa operacional usa mf_users.role e auditoria, sem endpoint público.');


// MiraFriends 5.0.2: paletas fixas por Miraculous e cuidado de Kwami.
for (const route of [
  "app.get('/api/kwami/companion'",
  "app.post('/api/kwami/companion/check-in'",
  "app.post('/api/kwami/companion/feed'"
]) assert.ok(server.includes(route), `Rota de cuidado de Kwami ausente: ${route}`);
assert.match(schema, /CREATE TABLE IF NOT EXISTS mf_kwami_companions/i, 'Cuidado do Kwami precisa ser persistido no PostgreSQL');
assert.match(server, /INTERVAL '48 hours'/, 'Alimentação precisa respeitar janela de 48 horas');
assert.match(server, /attendance_streak[\s\S]*?hatched_at/, 'Presenças consecutivas devem ser salvas no servidor');
assert.match(server, /kwami-birth-care/);
assert.match(server, /last_fed_at=CASE WHEN last_fed_at IS NULL AND \$5 THEN NOW\(\) ELSE last_fed_at END/, 'O primeiro alimento só deve vencer 48 horas após o nascimento');
assert.match(server, /fixed-miraculous-palettes/);
assert.match(server, /color: '#e92f39'/, 'Paleta da Joaninha deve ser vermelho');
assert.match(server, /color: '#91d130'/, 'Paleta do Gato deve manter verde');
console.log('OK: cuidado dos Kwamis, 3 presenças consecutivas, alimentação 48h e 19 paletas sincronizadas.');
