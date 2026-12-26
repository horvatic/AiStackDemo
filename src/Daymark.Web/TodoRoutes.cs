using System.Text.Json;
using Daymark.Shared;

namespace Daymark.Web;

public static class TodoRoutes
{
    public static void MapTodoRoutes(this RouteGroupBuilder routes)
    {
        routes.AddEndpointFilter(async (context, next) =>
        {
            try { return await next(context); }
            catch (JsonException) { return Results.BadRequest(new { error = "Invalid task data." }); }
        });

        routes.MapGet("/", (TodoStore store, CancellationToken ct) => store.ListAsync(ct));

        routes.MapPost("/", async (JsonElement body, TodoStore store, CancellationToken ct) =>
        {
            var fields = TodoFields.Parse(body, creating: true);
            var task = await store.CreateAsync(fields, ct);
            return Results.Created($"/api/todos/{task.Id}", task);
        });

        routes.MapPatch("/{id}", async (int id, JsonElement body, TodoStore store, CancellationToken ct) =>
        {
            if (id <= 0) return Results.BadRequest(new { error = "Invalid task ID." });
            var changes = TodoFields.Parse(body, creating: false);
            return TaskOrMissing(await store.UpdateAsync(id, changes, ct));
        });

        routes.MapDelete("/{id}", async (int id, TodoStore store, CancellationToken ct) =>
        {
            if (id <= 0) return Results.BadRequest(new { error = "Invalid task ID." });
            return TaskOrMissing(await store.DeleteAsync(id, ct));
        });
    }

    private static IResult TaskOrMissing(Todo? task) => task is null
        ? Results.NotFound(new { error = "Task no longer exists." })
        : Results.Ok(task);
}
