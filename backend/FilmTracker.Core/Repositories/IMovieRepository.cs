using FilmTracker.Core.Entities;

namespace FilmTracker.Core.Repositories
{
    public interface IMovieRepository
    {
        Task<List<Movie>> GetAllAsync();
        Task<Movie?> GetByIdAsync(string id);
        Task AddAsync(Movie movie);
        Task UpdateAsync(Movie movie);
        Task DeleteAsync(string id);

        Task<List<Movie>> GetByIdsAsync(IEnumerable<string> ids);
    }
}
