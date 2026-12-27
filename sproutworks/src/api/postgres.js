import pg from 'pg';

const pool = new pg.Pool({ connectionTimeoutMillis: 3000 });
pool.on('error', console.error);

export async function checkDatabase() {
  await pool.query('SELECT id FROM check_runs LIMIT 0');
}

export async function saveReport(report) {
  const { rows } = await pool.query(
    'INSERT INTO check_runs (report) VALUES ($1) RETURNING id, checked_at AS "checkedAt", report',
    [report],
  );
  // Keep a small history even when the developer runs the walkthrough repeatedly.
  await pool.query('DELETE FROM check_runs WHERE id <= $1', [rows[0].id - 30]);
  return rows[0];
}

export async function latestReport() {
  const { rows } = await pool.query(
    'SELECT id, checked_at AS "checkedAt", report FROM check_runs ORDER BY id DESC LIMIT 1',
  );
  return rows[0];
}
