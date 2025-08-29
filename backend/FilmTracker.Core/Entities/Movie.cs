using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace FilmTracker.Core.Entities;

public class Movie
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    public string Title { get; set; } = null!;
    public string Genre { get; set; } = null!;
    public int Year { get; set; }
    public int Duration { get; set; } // dakika
    public string Director { get; set; } = null!;
    public List<string> Cast { get; set; } = new();
    public double AverageRating { get; set; } = 0.0;
}