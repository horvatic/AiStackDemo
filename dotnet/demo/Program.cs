using System.Text.Json;
using Daymark.Shared;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;

var endpoint = Environment.GetEnvironmentVariable("MCP_URL") ?? "http://127.0.0.1:3001/mcp";
await using var client = await McpClient.CreateAsync(new HttpClientTransport(new() { Endpoint = new(endpoint) }));
var tools = await client.ListToolsAsync();
Console.WriteLine("Discovered tools: " + string.Join(", ", tools.Select(tool => tool.Name)));
Console.WriteLine("Watch the All tab at http://127.0.0.1:3000 while this runs.");

var task = await Call<Todo>("create_todo", new()
{
    ["title"] = "Demo · Send the trip itinerary",
    ["category"] = "Personal",
    ["priority"] = "High"
});

try
{
    var tasks = await Call<Todo[]>("list_todos", new());
    Console.WriteLine("Active task: " + tasks.Single(t => t.Id == task.Id));
    // The browser polls every three seconds. Give each change time to appear.
    await Task.Delay(TimeSpan.FromSeconds(5));

    var completed = await Call<Todo>("update_todo", new() { ["id"] = task.Id, ["completed"] = true });
    Console.WriteLine("Completed task: " + completed);
    await Task.Delay(TimeSpan.FromSeconds(5));
}
finally
{
    await Call<Todo>("delete_todo", new() { ["id"] = task.Id });
    Console.WriteLine($"Removed demo task #{task.Id}");
}

async Task<T> Call<T>(string name, Dictionary<string, object?> arguments)
{
    Console.WriteLine($"→ {name} {JsonSerializer.Serialize(arguments)}");
    var result = await client.CallToolAsync(name, arguments);
    var text = result.Content.OfType<TextContentBlock>().Single().Text;
    if (result.IsError == true) throw new InvalidOperationException(text);
    return JsonSerializer.Deserialize<T>(text, JsonSerializerOptions.Web)!;
}
