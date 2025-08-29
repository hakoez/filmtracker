using FilmTracker.Core.Entities;
using FilmTracker.Infrastructure.Services;
using Microsoft.AspNetCore.Mvc;

namespace FilmTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(User user)
    {
        var success = await _authService.RegisterAsync(user);
        if (!success)
            return Conflict(new { message = "User already registered." });

        return Ok(new { message = "Successfully registered." });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var user = await _authService.LoginAsync(request.Username, request.Password);
        if (user == null)
            return Unauthorized(new { message = "Wrong password or username" });

        var token = _authService.GenerateJwtToken(user);

        return Ok(new
        {
            message = "Login successfully.",
            token,
            user = new { user.Id, user.Username }
        });
    }

    public class LoginRequest
    {
        public string Username { get; set; } = "";
        public string Password { get; set; } = "";
    }
}
