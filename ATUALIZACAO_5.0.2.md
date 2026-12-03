# MiraServer 5.0.2

- Paletas oficiais sincronizadas com os símbolos dos 19 Miraculous.
- Novas rotas autenticadas de cuidado: `GET /api/kwami/companion`, `POST /api/kwami/companion/check-in` e `POST /api/kwami/companion/feed`.
- Check-in manual diário contado no fuso `America/Fortaleza`; o Kwami nasce ao terceiro dia consecutivo. Repetir no mesmo dia não aumenta o progresso.
- A primeira refeição é agendada para 48 horas após o nascimento; refeições subsequentes respeitam 48 horas. Atraso indica fome sem excluir o companheiro.
- Tabela aditiva `mf_kwami_companions`, criada pelo `schema.sql` no boot. Migração explícita: `Database_Migrations_007_kwami_care.sql`.
- Sessões administrativas integradas continuam exigindo autenticação e função de equipe; o gesto de sete toques só revela atalhos de interface.
- A IA externa permanece opcional. Configure `KWAMI_AI_ENDPOINT`, `KWAMI_AI_API_KEY` e `KWAMI_AI_MODEL` no ambiente do Render. Nunca publique a chave no frontend.
