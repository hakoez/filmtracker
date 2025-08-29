using FilmTracker.Core.Entities;
using FilmTracker.Core.Repositories;
using MongoDB.Driver;

namespace FilmTracker.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly IMongoCollection<User> _users;

    public UserRepository(MongoContext context)
    {
        _users = context.Database.GetCollection<User>("Users");
    }

    public async Task<User?> GetByUsernameAsync(string username)
    {
        var filter = Builders<User>.Filter.Eq(u => u.Username, username);
        return await _users.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<User?> GetByIdAsync(string userId)
    {
        var filter = Builders<User>.Filter.Eq(u => u.Id, userId);
        return await _users.Find(filter).FirstOrDefaultAsync();
    }

    public async Task AddAsync(User user)
    {
        await _users.InsertOneAsync(user);
    }

    // Yeni: watchlist'e ekle
    public async Task AddToWatchlistAsync(string userId, string movieId)
    {
        var filter = Builders<User>.Filter.Eq(u => u.Id, userId);
        var update = Builders<User>.Update.AddToSet(u => u.Watchlist, movieId);
        await _users.UpdateOneAsync(filter, update);
    }

    // Yeni: watchlist'ten çıkar
    public async Task RemoveFromWatchlistAsync(string userId, string movieId)
    {
        var filter = Builders<User>.Filter.Eq(u => u.Id, userId);
        var update = Builders<User>.Update.Pull(u => u.Watchlist, movieId);
        await _users.UpdateOneAsync(filter, update);
    }
}
