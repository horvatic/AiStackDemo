using System.Text.Json;
using Daymark.Shared;
using Xunit;

namespace Daymark.Tests;

public class TodoFieldsTests
{
    [Fact]
    public void CreateTrimsTitleAndSuppliesDefaults()
    {
        var body = JsonSerializer.SerializeToElement(new { title = "  Pack bags  " });
        Assert.Equal(new TodoFields("Pack bags", "Personal", "Medium"), TodoFields.Parse(body, creating: true));
    }

    [Fact]
    public void PatchPreservesFalseAndOmitsUnchangedFields()
    {
        var body = JsonSerializer.SerializeToElement(new { completed = false });
        Assert.Equal(new TodoFields(Completed: false), TodoFields.Parse(body, creating: false));
    }

    [Theory]
    [InlineData("{}")]
    [InlineData("""{"title":"  "}""")]
    [InlineData("""{"priority":"Urgent"}""")]
    [InlineData("""{"category":"Other"}""")]
    [InlineData("""{"category":null}""")]
    [InlineData("""{"title":"Pack","extra":1}""")]
    public void RejectInvalidEdits(string json)
    {
        var body = JsonSerializer.Deserialize<JsonElement>(json);
        Assert.Throws<JsonException>(() => TodoFields.Parse(body, creating: false));
    }
}
