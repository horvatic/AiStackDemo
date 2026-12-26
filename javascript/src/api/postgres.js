import pg from 'pg';

// The web container supplies PGHOST, PGDATABASE, PGUSER and PGPASSWORD.
const pool = new pg.Pool({ connectionTimeoutMillis: 3000 });
pool.on('error', console.error);

export async function checkDatabase() {
  await pool.query('SELECT id FROM todos LIMIT 0');
}

export async function listTodos() {
  const { rows } = await pool.query('SELECT * FROM todos ORDER BY completed, id DESC');
  return rows;
}

export async function createTodo({ title, category, priority }) {
  const { rows } = await pool.query(
    'INSERT INTO todos (title, category, priority) VALUES ($1, $2, $3) RETURNING *',
    [title, category, priority],
  );
  return rows[0];
}

export async function updateTodo(id, { title, category, priority, completed }) {
  // pg sends omitted fields as NULL, so COALESCE keeps the existing values.
  const { rows } = await pool.query(
    `UPDATE todos
        SET title = COALESCE($2, title),
            category = COALESCE($3, category),
            priority = COALESCE($4, priority),
            completed = COALESCE($5, completed)
      WHERE id = $1
      RETURNING *`,
    [id, title, category, priority, completed],
  );
  return rows[0];
}

export async function deleteTodo(id) {
  const { rows } = await pool.query('DELETE FROM todos WHERE id = $1 RETURNING *', [id]);
  return rows[0];
}
