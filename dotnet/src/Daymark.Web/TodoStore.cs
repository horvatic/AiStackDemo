using Daymark.Shared;
using Npgsql;
using NpgsqlTypes;

namespace Daymark.Web;

public sealed class TodoStore(NpgsqlDataSource db)
{
    public async Task<List<Todo>> ListAsync(CancellationToken ct)
    {
        await using var command = db.CreateCommand("""
            SELECT id, title, category, priority, completed FROM todos ORDER BY completed, id DESC
            """);
        await using var reader = await command.ExecuteReaderAsync(ct);
        var tasks = new List<Todo>();
        while (await reader.ReadAsync(ct)) tasks.Add(ReadTodo(reader));
        return tasks;
    }

    public async Task<Todo> CreateAsync(TodoFields task, CancellationToken ct)
    {
        await using var command = db.CreateCommand("""
            INSERT INTO todos (title, category, priority) VALUES ($1, $2, $3)
            RETURNING id, title, category, priority, completed
            """);
        AddFields(command, task);
        return await ExecuteAsync(command, ct) ?? throw new InvalidOperationException("Insert returned no task.");
    }

    public async Task<Todo?> UpdateAsync(int id, TodoFields changes, CancellationToken ct)
    {
        await using var command = db.CreateCommand("""
            UPDATE todos
               SET title = COALESCE($1, title), category = COALESCE($2, category),
                   priority = COALESCE($3, priority), completed = COALESCE($4, completed)
             WHERE id = $5
             RETURNING id, title, category, priority, completed
            """);
        AddFields(command, changes);
        command.Parameters.AddWithValue(NpgsqlDbType.Boolean, (object?)changes.Completed ?? DBNull.Value);
        command.Parameters.AddWithValue(id);
        return await ExecuteAsync(command, ct);
    }

    public async Task<Todo?> DeleteAsync(int id, CancellationToken ct)
    {
        await using var command = db.CreateCommand("""
            DELETE FROM todos WHERE id = $1 RETURNING id, title, category, priority, completed
            """);
        command.Parameters.AddWithValue(id);
        return await ExecuteAsync(command, ct);
    }

    private static void AddFields(NpgsqlCommand command, TodoFields fields)
    {
        foreach (var field in new[] { fields.Title, fields.Category, fields.Priority })
            command.Parameters.AddWithValue(NpgsqlDbType.Text, (object?)field ?? DBNull.Value);
    }

    private static async Task<Todo?> ExecuteAsync(NpgsqlCommand command, CancellationToken ct)
    {
        await using var reader = await command.ExecuteReaderAsync(ct);
        return await reader.ReadAsync(ct) ? ReadTodo(reader) : null;
    }

    private static Todo ReadTodo(NpgsqlDataReader row) =>
        new(row.GetInt32(0), row.GetString(1), row.GetString(2), row.GetString(3), row.GetBoolean(4));
}
