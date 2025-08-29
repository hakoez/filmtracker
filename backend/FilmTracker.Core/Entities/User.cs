using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace FilmTracker.Core.Entities;

public class User
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; } = null!;

    public string Username { get; set; } = null!;
    public string Password { get; set; } = null!;
    public string? Email { get; set; }
    public List<string> Roles { get; set; } = new() { "User" };
    public List<string> Watchlist { get; set; } = new();
}
