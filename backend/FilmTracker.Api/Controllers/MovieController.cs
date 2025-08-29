using FilmTracker.Core.Entities;
using FilmTracker.Core.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FilmTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MovieController : ControllerBase
{
    private readonly IMovieRepository _movieRepository;

    public MovieController(IMovieRepository movieRepository)
    {
        _movieRepository = movieRepository;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var movies = await _movieRepository.GetAllAsync();
        return Ok(movies);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        var movie = await _movieRepository.GetByIdAsync(id);
        if (movie == null)
            return NotFound(new { message = "Movie not found" });

        return Ok(movie);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Add(Movie movie)
    {
        await _movieRepository.AddAsync(movie);
        return Ok(new { message = "Movie added successfully" });
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, Movie updatedMovie)
    {
        var existing = await _movieRepository.GetByIdAsync(id);
        if (existing == null)
            return NotFound(new { message = "Movie not found" });

        updatedMovie.Id = id;
        await _movieRepository.UpdateAsync(updatedMovie);

        return Ok(new { message = "Movie updated successfully" });
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var existing = await _movieRepository.GetByIdAsync(id);
        if (existing == null)
            return NotFound(new { message = "Movie not found" });

        await _movieRepository.DeleteAsync(id);
        return Ok(new { message = "Movie deleted successfully" });
    }
}
