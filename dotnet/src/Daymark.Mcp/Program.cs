using Daymark.Mcp;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient("todos", client =>
{
    client.BaseAddress = new Uri(builder.Configuration["API_URL"] ?? "http://127.0.0.1:3000");
    client.Timeout = TimeSpan.FromSeconds(5);
});
builder.Services.AddMcpServer()
    .WithHttpTransport(options => options.Stateless = true)
    .WithTools<TodoTools>();

var app = builder.Build();
app.Use(async (context, next) =>
{
    var request = context.Request;
    if (request.Host.Host is not ("localhost" or "127.0.0.1" or "mcp") ||
        (request.Headers.TryGetValue("Origin", out var origin) && origin != $"{request.Scheme}://{request.Host}"))
    {
        context.Response.StatusCode = 403;
        return;
    }
    await next();
});
app.MapGet("/health", () => Results.Ok());
app.MapMcp("/mcp");
app.Run();
