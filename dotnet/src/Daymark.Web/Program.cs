using Daymark.Web;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 8192);
builder.Services.AddSingleton(_ => NpgsqlDataSource.Create(new NpgsqlConnectionStringBuilder
{
    Host = builder.Configuration["PGHOST"] ?? "localhost",
    Database = builder.Configuration["PGDATABASE"] ?? "daymark",
    Username = builder.Configuration["PGUSER"] ?? "daymark",
    Password = builder.Configuration["PGPASSWORD"],
    Timeout = 3
}.ConnectionString));
builder.Services.AddSingleton<TodoStore>();

var app = builder.Build();
app.Use(async (context, next) =>
{
    var request = context.Request;
    if (request.Host.Host is not ("localhost" or "127.0.0.1" or "web") ||
        (request.Headers.TryGetValue("Origin", out var origin) && origin != $"{request.Scheme}://{request.Host}"))
    {
        context.Response.StatusCode = 403;
        return;
    }

    context.Response.Headers.ContentSecurityPolicy = "default-src 'self'; frame-ancestors 'none'; base-uri 'none'";
    await next();
});

app.UseDefaultFiles();
app.UseStaticFiles();
app.UseExceptionHandler(handler => handler.Run(async context =>
{
    context.Response.StatusCode = 500;
    await context.Response.WriteAsJsonAsync(new { error = "Cannot access tasks right now." });
}));
app.UseStatusCodePages(async status =>
    await status.HttpContext.Response.WriteAsJsonAsync(new { error = "Invalid request." }));

app.MapGet("/health", async (NpgsqlDataSource db, CancellationToken ct) =>
{
    await using var command = db.CreateCommand("SELECT id FROM todos LIMIT 0");
    await command.ExecuteNonQueryAsync(ct);
    return Results.Ok();
});
app.MapGroup("/api/todos").MapTodoRoutes();
app.Run();
