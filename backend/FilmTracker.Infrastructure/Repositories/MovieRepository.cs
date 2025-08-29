using FilmTracker.Core.Entities;
using FilmTracker.Core.Repositories;
using MongoDB.Driver;

namespace FilmTracker.Infrastructure.Repositories;

public class MovieRepository : IMovieRepository
{
    private readonly IMongoCollection<Movie> _movies;

    public MovieRepository(MongoContext context)
    {
        _movies = context.Database.GetCollection<Movie>("Movies");
    }

    public async Task<List<Movie>> GetAllAsync()
    {
        return await _movies.Find(_ => true).ToListAsync();
    }

    public async Task<Movie?> GetByIdAsync(string id)
    {
        var filter = Builders<Movie>.Filter.Eq(m => m.Id, id);
        return await _movies.Find(filter).FirstOrDefaultAsync();
    }

    public async Task AddAsync(Movie movie)
    {
        await _movies.InsertOneAsync(movie);
    }

    public async Task UpdateAsync(Movie movie)
    {
        var filter = Builders<Movie>.Filter.Eq(m => m.Id, movie.Id);
        await _movies.ReplaceOneAsync(filter, movie);
    }

    public async Task DeleteAsync(string id)
    {
        var filter = Builders<Movie>.Filter.Eq(m => m.Id, id);
        await _movies.DeleteOneAsync(filter);
    }

    // EKLENECEK: Watchlist için birden fazla id'den filmleri çek
    public async Task<List<Movie>> GetByIdsAsync(IEnumerable<string> ids)
    {
        var idList = (ids ?? Enumerable.Empty<string>())
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .ToList();

        if (idList.Count == 0)
            return new List<Movie>();

        var filter = Builders<Movie>.Filter.In(m => m.Id, idList);
        return await _movies.Find(filter).ToListAsync();
    }
}
