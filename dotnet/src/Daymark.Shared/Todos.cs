using System.Text.Json;
using System.Text.Json.Serialization;

namespace Daymark.Shared;

public sealed record Todo(int Id, string Title, string Category, string Priority, bool Completed);

[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record TodoFields(
    string? Title = null, string? Category = null, string? Priority = null, bool? Completed = null)
{
    public const string DefaultCategory = "Personal";
    public const string DefaultPriority = "Medium";

    public static TodoFields Parse(JsonElement body, bool creating)
    {
        // Reject explicit nulls. Omitted properties leave existing values unchanged on PATCH.
        if (body.ValueKind != JsonValueKind.Object ||
            body.EnumerateObject().Any(p => p.Value.ValueKind == JsonValueKind.Null))
            throw new JsonException("Expected a task with non-null fields.");

        var fields = body.Deserialize<TodoFields>(JsonSerializerOptions.Web)!;
        if (creating)
        {
            if (fields.Title is null || fields.Completed is not null)
                throw new JsonException("A new task requires a title and starts active.");
            fields = fields with
            {
                Category = fields.Category ?? DefaultCategory,
                Priority = fields.Priority ?? DefaultPriority
            };
        }

        if (fields == new TodoFields() ||
            fields.Category is not (null or "Work" or "Personal" or "Learning" or "Health") ||
            fields.Priority is not (null or "High" or "Medium" or "Low"))
            throw new JsonException("Invalid task fields.");

        var title = fields.Title?.Trim();
        if (title is { Length: 0 or > 180 } || title?.Contains('\0') == true)
            throw new JsonException("Invalid title.");

        return fields with { Title = title };
    }
}
