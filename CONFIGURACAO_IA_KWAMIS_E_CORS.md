# MiraFriends 5.0.1 — CORS e IA dos Kwamis

## Endereços

- Site informado: `https://mirasite.onrender.com` (origem web; entra em `CORS_ORIGINS`).
- API já configurada no site: `https://mirafriends-big-update.onrender.com` (base da API; permanece no `mf-cloud-config.js`).
- Não troque `apiBase` para `mirasite.onrender.com`: esse endereço entrega a interface web, não foi identificado como a API.

## Render — Environment

Configure no serviço **do MiraServer**:

```env
CORS_ORIGINS=https://mirasite.onrender.com,https://appassets.androidplatform.net,capacitor://localhost,http://localhost
TRUST_PROXY=1
KWAMI_AI_ENDPOINT=
KWAMI_AI_API_KEY=
KWAMI_AI_MODEL=
KWAMI_AI_TIMEOUT_MS=20000
KWAMI_AI_MAX_TOKENS=400
```

`CORS_ORIGINS` é uma lista separada por vírgulas, somente com origens exatas (esquema + host + porta, se houver), sem caminhos e sem barra final. Remova origens de plataforma que o app não utiliza. Se o MiraDM estiver hospedado em outro domínio, acrescente a origem dele à lista. A lista vazia agora bloqueia origens de navegador por padrão. Clientes sem cabeçalho `Origin` (por exemplo, curl e health checks) continuam permitidos.

## IA dos Kwamis

A rota `/api/kwami/chat` usa um endpoint **compatível com o formato Chat Completions**. Preencha os três valores abaixo usando os dados do provedor de IA escolhido:

- `KWAMI_AI_ENDPOINT`: URL HTTPS completa da rota de chat do provedor.
- `KWAMI_AI_API_KEY`: chave privada do provedor. Nunca coloque no site, ZIP público, GitHub ou variável `VITE_`/`PUBLIC_`.
- `KWAMI_AI_MODEL`: identificador exato do modelo disponibilizado pelo provedor.

Sem os três valores, os Kwamis continuam no modo local. Se o provedor falhar ou exceder o tempo limite, o servidor usa uma resposta local de reserva. O servidor aplica limite por conta, usa até 12 mensagens recentes como contexto e mantém o histórico em PostgreSQL. A chave é usada somente no backend. O uso do provedor pode gerar custos conforme o contrato desse serviço.

Não existe uma chave universal que possa ser preenchida sem escolher um provedor e um modelo. Não invente o endpoint nem o modelo.

## Deploy

- Build Command: `npm install`
- Start Command: `npm start`
- Node: `20` ou superior
- `DATABASE_URL` e `JWT_SECRET` existentes: manter sem alterar.
- Nenhuma migração nova de banco é necessária nesta atualização.

Depois do deploy, confira `/health`: esperado `version: 5.0.1`, `kwami_ai_configured: true` somente quando as três variáveis da IA forem válidas. Para CORS, abra o site e confira no navegador a requisição OPTIONS/POST; o domínio da API precisa responder com `Access-Control-Allow-Origin: https://mirasite.onrender.com`.

## Limitações verificadas

Não foi possível testar uma requisição real contra a instância privada do Render nesta execução. O site público em `mirasite.onrender.com` foi aberto e identificado como a interface MiraFriends. A API configurada no pacote é outro host e deve continuar separada. A configuração no painel do Render e o teste em aparelhos reais continuam necessários.
