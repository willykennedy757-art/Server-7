# Relatório — promoção administrativa da conta existente

## Resultado da análise do MiraServer 5.0.1

- Autenticação: JWT existente; `authenticate` recupera a conta por `mf_users.id` em cada requisição.
- Tabela de contas: `mf_users`.
- Identificador de login: `mf_users.username` (único).
- Permissão: `mf_users.role` (`VARCHAR(24)`, padrão `user`).
- `isAdmin`: reconhece `creator`, `owner` e `admin`.
- `isStaff`: reconhece `owner`, `admin`, `moderator`, `analyst` e `creator`.
- MiraADM/MiraDM: `/api/auth/miradm/session` exige `requireStaff`; rotas administrativas aplicam `requireStaff`, `requireAdmin` e, em ações especiais, `requireOwner`/`requireCreator`.
- Auditoria: `mf_admin_audit(actor_id, action, target, details, created_at)`.

## Implementação

Foi adicionado `promote-admin.js`, executado somente pela linha de comando do ambiente operacional. Não foi criada rota HTTP de autoelevação nem chave mestra.

Comando:
`npm run promote:admin -- kelygom`

O script:
1. valida o nome de usuário;
2. exige a `DATABASE_URL` do serviço existente;
3. abre transação e bloqueia a linha da conta (`SELECT ... FOR UPDATE`);
4. cancela sem alteração se a conta não for encontrada;
5. altera somente `mf_users.role` para `admin`;
6. registra a operação em `mf_admin_audit`;
7. confirma a transação.

O script não modifica ID, senha, hash/salt, perfil, publicações, contatos ou mensagens. A mudança é persistida no PostgreSQL e sobrevive a reinicializações.

## Permissões após a promoção

`admin` habilita as verificações `isAdmin` e `isStaff`, incluindo as rotas administrativas do MiraFriends e a criação da sessão administrativa restrita do MiraDM. Permissões especiais reservadas a `owner` ou `creator` permanecem reservadas; não foram concedidas implicitamente.

## Testes executados nesta preparação

- `node --check server.js`: passou.
- `node --check promote-admin.js`: passou.
- `node --check tests.js`: passou.
- `npm test`: passou, incluindo as verificações estáticas do novo utilitário e o teste do pipeline de mídia.

## Testes que NÃO foram executados

Não houve acesso à `DATABASE_URL`, ao Neon/PostgreSQL de produção, ao Render, nem à conta `kelygom`. Portanto, a conta ainda **não foi promovida por esta preparação** e não se afirma que o login/MiraADM/MiraDM já estejam liberados em produção. Também não foram executados testes HTTP reais ou reinicialização do serviço.

## Implantação

1. Faça snapshot/backup do banco.
2. Atualize os arquivos do servidor no repositório conectado ao serviço Render existente, sem substituir o banco.
3. Preserve `DATABASE_URL` e `JWT_SECRET`.
4. Use Build Command `npm install` e Start Command `npm start`.
5. No Shell do serviço (ou em ambiente operacional confiável com a mesma `DATABASE_URL` já configurada), execute `npm run promote:admin -- kelygom`.
6. Confirme a mensagem de sucesso. Depois, faça logout/login no MiraFriends e abra o MiraDM pelo fluxo atual para obter uma sessão administrativa nova.
7. Verifique `/health`, `/api/version`, login, acesso ao painel e uma rota administrativa. Teste também com uma conta comum para confirmar resposta `403`.

Nunca compartilhe nem coloque `DATABASE_URL` ou `JWT_SECRET` no frontend, repositório público ou conversa.
