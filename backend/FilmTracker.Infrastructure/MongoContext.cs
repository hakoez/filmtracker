using MongoDB.Driver;
using FilmTracker.Infrastructure.Configurations;

namespace FilmTracker.Infrastructure;

public class MongoContext
{
    public IMongoDatabase Database { get; }

    public MongoContext(MongoSettings settings)
    {
        var client = new MongoClient(settings.ConnectionString);
        Database = client.GetDatabase(settings.Database);

    }
}