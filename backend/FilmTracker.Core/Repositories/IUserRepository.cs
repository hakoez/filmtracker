using FilmTracker.Core.Entities;

namespace FilmTracker.Core.Repositories;

public interface IUserRepository
{
    Task<User?> GetByUsernameAsync(string username);
    Task AddAsync(User user);
    Task AddToWatchlistAsync(string userId, string movieId);
    Task RemoveFromWatchlistAsync(string userId, string movieId);
    Task<User?> GetByIdAsync(string userId);
}