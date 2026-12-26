using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Daymark.Shared;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;
using Xunit;

namespace Daymark.Tests;

public class DaymarkIntegrationTests
{
    private static readonly HttpClient Web = new()
    {
        BaseAddress = new Uri(Environment.GetEnvironmentVariable("API_URL") ?? "http://127.0.0.1:3000")
    };
    private static readonly Uri Endpoint = new(Environment.GetEnvironmentVariable("MCP_URL") ?? "http://127.0.0.1:3001/mcp");

    [Fact]
    public async Task McpAndBrowserShareTheSameTasks()
    {
        await using var client = await McpClient.CreateAsync(new HttpClientTransport(new() { Endpoint = Endpoint }));
        var tools = await client.ListToolsAsync();
        Assert.Equal(["create_todo", "delete_todo", "list_todos", "update_todo"], tools.Select(t => t.Name).Order());

        async Task<T> Call<T>(string name, Dictionary<string, object?> args)
        {
            var result = await client.CallToolAsync(name, args);
            var text = Assert.IsType<TextContentBlock>(Assert.Single(result.Content)).Text;
            Assert.False(result.IsError == true, text);
            return JsonSerializer.Deserialize<T>(text, JsonSerializerOptions.Web)!;
        }

        var task = await Call<Todo>("create_todo", new()
        {
            ["title"] = "Test run", ["priority"] = "High", ["category"] = "Work"
        });
        var path = $"/api/todos/{task.Id}";
        try
        {
            Assert.Contains(task, (await Web.GetFromJsonAsync<Todo[]>("/api/todos"))!);
            var done = await Call<Todo>("update_todo", new() { ["id"] = task.Id, ["completed"] = true });
            Assert.Equal(task with { Completed = true }, done);

            using var edit = await Web.PatchAsJsonAsync(path, new { title = "  Revised  ", completed = false });
            edit.EnsureSuccessStatusCode();
            Assert.Contains(task with { Title = "Revised" }, await Call<Todo[]>("list_todos", new()));

            await Call<Todo>("delete_todo", new() { ["id"] = task.Id });
            Assert.DoesNotContain((await Web.GetFromJsonAsync<Todo[]>("/api/todos"))!, t => t.Id == task.Id);
            var missing = await client.CallToolAsync("update_todo",
                new Dictionary<string, object?> { ["id"] = task.Id, ["completed"] = true });
            Assert.True(missing.IsError);
        }
        finally
        {
            using var cleanup = await Web.DeleteAsync(path);
        }
    }

    [Fact]
    public async Task ApiRejectsInvalidNewTasks()
    {
        object[] invalid = [new { title = "  " }, new { title = new string('x', 181) },
            new { title = "Task", extra = 1 }, new { title = "Task", completed = true }];
        foreach (var body in invalid)
        {
            using var response = await Web.PostAsJsonAsync("/api/todos", body);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            Assert.True((await response.Content.ReadFromJsonAsync<JsonElement>()).TryGetProperty("error", out _));
        }
    }

    [Fact]
    public async Task BrowserAssetsAreServedLocally()
    {
        string[] paths = ["/", "/app.js", "/dialogs.js", "/task-list.js", "/style.css",
            "/icons.svg", "/inter.woff2", "/logo.svg", "/valley.svg"];
        foreach (var path in paths)
            Assert.NotEmpty(await Web.GetByteArrayAsync(path));
    }
}
