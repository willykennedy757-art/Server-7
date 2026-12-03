'use strict';

require('dotenv').config();
const { Pool } = require('pg');

const username = String(process.argv[2] || '').trim().toLowerCase();
if (!/^[a-z0-9_.-]{3,20}$/.test(username)) {
  console.error('Uso: npm run promote:admin -- <nome_de_usuario>');
  process.exit(2);
}
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL não está configurada neste ambiente.');
  process.exit(2);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSLMODE === 'disable' ? false : { rejectUnauthorized: false },
  max: 1,
  connectionTimeoutMillis: 15000,
});

(async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      'SELECT id, username, role FROM mf_users WHERE LOWER(username)=LOWER($1) FOR UPDATE',
      [username]
    );
    if (found.rowCount !== 1) {
      throw new Error(found.rowCount === 0
        ? `Conta "${username}" não encontrada em mf_users. Nenhuma alteração foi feita.`
        : 'Mais de uma conta corresponde ao nome informado; operação cancelada.');
    }

    const account = found.rows[0];
    if (account.role === 'admin') {
      await client.query('COMMIT');
      console.log(`A conta "${account.username}" já possui role=admin. Nenhuma alteração necessária.`);
      return;
    }

    const updated = await client.query(
      `UPDATE mf_users SET role='admin', updated_at=NOW() WHERE id=$1
       RETURNING id, username, role`,
      [account.id]
    );
    await client.query(
      `INSERT INTO mf_admin_audit(actor_id, action, target, details)
       VALUES(NULL, $1, $2, $3)`,
      [
        'account_role_promoted',
        `user:${account.username}`,
        `Promoção operacional autorizada pelo operador do banco; role anterior=${account.role}; role novo=admin; user_id=${account.id}.`,
      ]
    );
    await client.query('COMMIT');
    console.log(`Promoção concluída: ${updated.rows[0].username} agora possui role=${updated.rows[0].role}.`);
    console.log('O ID, senha, perfil, publicações, contatos e mensagens não foram alterados.');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(`Promoção cancelada: ${error.message}`);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
})().catch(async error => {
  console.error(`Falha na operação: ${error.message}`);
  await pool.end().catch(() => {});
  process.exitCode = 1;
});
