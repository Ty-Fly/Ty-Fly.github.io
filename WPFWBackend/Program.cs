using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WPFWBackend.Data;
using WPFWBackend.Domain;
using WPFWBackend.Features.Auth;
using WPFWBackend.Features.Blogs;
using WPFWBackend.Features.Projects;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("SQL") ??
    throw new InvalidOperationException("Connectionstring SQL is niet aanwezig. Check appsettings.json.");

builder.Services.AddProjectsFeature();
builder.Services.AddBlogsFeature();
builder.Services.AddValidation();
builder.Services.AddOpenApi();
builder.Services.AddSwaggerGen();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddAuthFeature();

builder.Services.AddDbContext<WPFWDb>(
    options => options.UseSqlServer(connectionString));

builder.Services.AddIdentityApiEndpoints<User>(options =>
    {
        options.User.RequireUniqueEmail = true;   //geen dubbele e-mailadressen
    })
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<WPFWDb>();

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Strict;
});

builder.Services.AddAuthorizationBuilder()
    .AddPolicy(Policies.CanEditContent, policy =>
        policy.RequireRole(Roles.Editor, Roles.Admin));

var app = builder.Build();

if (app.Environment.IsEnvironment("Testing"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<WPFWDb>();
    db.Database.EnsureDeleted();
    db.Database.Migrate();
}


await RoleSeeder.SeedRoleAsync(app.Services);

if (app.Environment.IsDevelopment())
{
    await UserSeeder.SeedUsersAsync(app.Services, app.Configuration);

    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();


var frontendOrigin = app.Configuration["FrontendOrigin"] ?? "http://localhost:5173";

app.Use(async (context, next) =>
{
    var request = context.Request;
    //Als het een van deze bewerk acties is
    var isSchrijfactie = HttpMethods.IsPost(request.Method)
        || HttpMethods.IsPut(request.Method)
        || HttpMethods.IsDelete(request.Method);

    if (isSchrijfactie && request.Headers.TryGetValue("Origin", out var origin))
    {
        // Pak origin request
        var eigenOrigin = $"{request.Scheme}://{request.Host}";

        if (origin.ToString() != frontendOrigin && origin.ToString() != eigenOrigin)
        {   
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }
    }

    await next(context);
});

app.UseAuthentication();
app.UseAuthorization();

app.MapAuthEndpoints();
app.MapProjectsEndpoints();
app.MapBlogsEndpoints();

app.Run();