using System.Security.Claims;
using FilmTracker.Core.Entities;
using FilmTracker.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using MongoDB.Driver;

namespace FilmTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // giriş gerekli
public class WatchlistController : ControllerBase
{
    private readonly IMongoCollection<UserWatchlist> _watch;
    private readonly IMongoCollection<Movie> _movies;

    public WatchlistController(MongoContext context)
    {
        _watch = context.Database.GetCollection<UserWatchlist>("UserWatchlist");
        _movies = context.Database.GetCollection<Movie>("Movies");
        
        // (Opsiyonel) benzersiz indeks: aynı filmi aynı kullanıcıya iki kez eklemeyi engeller
        var idxModel = new CreateIndexModel<UserWatchlist>(
            Builders<UserWatchlist>.IndexKeys.Ascending(x => x.UserId).Ascending(x => x.MovieId),
            new CreateIndexOptions { Unique = true }
        );
        _watch.Indexes.CreateOne(idxModel);
    }

    private string? GetUserId() => User.FindFirstValue("id");

    // GET api/watchlist -> kullanıcının watchlist'i (film detayları ile)
    [HttpGet]
    public async Task<IActionResult> GetMine()
    {
        var uid = GetUserId();
        if (string.IsNullOrEmpty(uid)) return Unauthorized();

        var items = await _watch.Find(w => w.UserId == uid).ToListAsync();
        var movieIds = items.Select(i => i.MovieId).ToList();
        if (movieIds.Count == 0) return Ok(Array.Empty<object>());

        var movies = await _movies.Find(Builders<Movie>.Filter.In(m => m.Id, movieIds)).ToListAsync();

        var result = items
            .Select(i => new {
                Movie = movies.FirstOrDefault(m => m.Id == i.MovieId),
                i.Watched,
                i.Rating,
                i.Comment
            })
            .Where(x => x.Movie != null);

        return Ok(result);
    }

    // POST api/watchlist/{movieId} -> ekle
    [HttpPost("{movieId}")]
    public async Task<IActionResult> Add(string movieId)
    {
        var uid = GetUserId();
        if (string.IsNullOrEmpty(uid)) return Unauthorized();

        var doc = new UserWatchlist
        {
            Id = ObjectId.GenerateNewId().ToString(),
            UserId = uid,
            MovieId = movieId,
            Watched = false
        };

        try
        {
            await _watch.InsertOneAsync(doc);
        }
        catch (MongoWriteException ex) when (ex.WriteError?.Category == ServerErrorCategory.DuplicateKey)
        {
            // zaten varsa sorun etme
        }

        return Ok(new { message = "Listeye eklendi" });
    }

    // DELETE api/watchlist/{movieId} -> çıkar
    [HttpDelete("{movieId}")]
    public async Task<IActionResult> Remove(string movieId)
    {
        var uid = GetUserId();
        if (string.IsNullOrEmpty(uid)) return Unauthorized();

        await _watch.DeleteOneAsync(w => w.UserId == uid && w.MovieId == movieId);
        return Ok(new { message = "Listeden çıkarıldı" });
    }

    // PATCH api/watchlist/{movieId} -> izlendi/puan/yorum güncelle
    public class WatchlistUpdateDto
    {
        public bool? Watched { get; set; }
        public int? Rating { get; set; }   // 1-10
        public string? Comment { get; set; }
    }

    [HttpPatch("{movieId}")]
    public async Task<IActionResult> Update(string movieId, [FromBody] WatchlistUpdateDto dto)
    {
        var uid = GetUserId();
        if (string.IsNullOrEmpty(uid)) return Unauthorized();

        if (dto.Rating.HasValue && (dto.Rating < 1 || dto.Rating > 10))
            return BadRequest(new { message = "Rating 1 ile 10 arasında olmalı." });

        var filter = Builders<UserWatchlist>.Filter.Where(w => w.UserId == uid && w.MovieId == movieId);

        var updates = new List<UpdateDefinition<UserWatchlist>>();
        if (dto.Watched.HasValue) updates.Add(Builders<UserWatchlist>.Update.Set(w => w.Watched, dto.Watched.Value));
        if (dto.Rating.HasValue)  updates.Add(Builders<UserWatchlist>.Update.Set(w => w.Rating, dto.Rating.Value));
        if (dto.Comment != null)  updates.Add(Builders<UserWatchlist>.Update.Set(w => w.Comment, dto.Comment));

        if (updates.Count == 0) return Ok(new { message = "Değişiklik yok" });

        var update = Builders<UserWatchlist>.Update.Combine(updates);
        await _watch.UpdateOneAsync(filter, update);
        return Ok(new { message = "Watchlist güncellendi" });
    }

    // İç model (yalnızca bu controller için)
    private class UserWatchlist
    {
        public string Id { get; set; } = null!;
        public string UserId { get; set; } = null!;
        public string MovieId { get; set; } = null!;
        public bool Watched { get; set; } = false;
        public int? Rating { get; set; }
        public string? Comment { get; set; }
    }
}
