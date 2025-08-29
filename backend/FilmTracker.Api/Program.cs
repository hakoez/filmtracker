using FilmTracker.Infrastructure;
using FilmTracker.Infrastructure.Configurations;
using FilmTracker.Core.Repositories;
using FilmTracker.Infrastructure.Repositories;
using FilmTracker.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using FilmTracker.Core.Entities;

var builder = WebApplication.CreateBuilder(args);

// MongoDB ayarlarını al ve DI'a ekle
var mongoSettings = builder.Configuration.GetSection("Mongo").Get<MongoSettings>();
builder.Services.AddSingleton(mongoSettings!);
builder.Services.AddSingleton<MongoContext>();

// Repository ve servisleri DI'a ekle
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IMovieRepository, MovieRepository>();
builder.Services.AddScoped<AuthService>();

// CORS ayarı (tüm origin'lere izin verir)
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

// JWT Authentication
var jwtSection = builder.Configuration.GetSection("Jwt");
var key = jwtSection.GetValue<string>("Key");
var issuer = jwtSection.GetValue<string>("Issuer");
var audience = jwtSection.GetValue<string>("Audience");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateIssuerSigningKey = true,
        ValidateLifetime = true,
        ValidIssuer = issuer,
        ValidAudience = audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key!))
    };
});

// MVC, Swagger vs.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// ---- DEV SEED: Admin kullanıcısı yoksa oluştur ----
using (var scope = app.Services.CreateScope())
{
    var users = scope.ServiceProvider.GetRequiredService<IUserRepository>();
    var existingAdmin = await users.GetByUsernameAsync("admin");
    if (existingAdmin is null)
    {
        await users.AddAsync(new User
        {
            Username = "admin",
            Password = "admin123", // DEV ONLY - prod'da değiştirin
            Email = "admin@example.com",
            Roles = new List<string> { "Admin" }
        });
    }
}
// ---------------------------------------------------

// Swagger UI sadece development'ta
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors(); // CORS middleware
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
