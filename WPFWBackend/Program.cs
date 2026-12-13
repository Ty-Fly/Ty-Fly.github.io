using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WPFWBackend.Data;
using WPFWBackend.Domain;
using WPFWBackend.Features.Auth;
using WPFWBackend.Features.Blogs;
using WPFWBackend.Features.Projects;
using WPFWBackend.Features.Security;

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

// Zet identity function op User (UserManager en SignInManager) en voeg IdentityRole voor rollen service
builder.Services.AddIdentityApiEndpoints<User>(options =>
    {
        options.User.RequireUniqueEmail = true;   //geen dubbele e-mailadressen
    })
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<WPFWDb>();


// Registreert de autorisatieservices en de policy
builder.Services.AddAuthorizationBuilder()
    .AddPolicy(Policies.CanEditContent, policy =>
        policy.RequireRole(Roles.Editor, Roles.Admin));


var securePolicy = builder.Environment.IsDevelopment()
    ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = securePolicy;
});

// CSRF: de frontend stuurt het token mee in de header X-CSRF-TOKEN (dia 54-55).
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = securePolicy;
});

var app = builder.Build();

// Alleen bij de tests: elke TestFactory krijgt een eigen tijdelijke SQLite-database (zie TestFactory).
// Alleen de geisoleerde testdatabase krijgt EnsureCreated. Buiten tests gebruiken we migraties.
if (app.Environment.IsEnvironment("Testing"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<WPFWDb>();
    db.Database.EnsureCreated();
}

// Voeg de rollen toe aan de database, en geef de services mee voor de scope
await RoleSeeder.SeedRoleAsync(app.Services);

// Alleen lokaal: Admin- en Editor-gebruiker uit user-secrets
if (app.Environment.IsDevelopment())
{
    await UserSeeder.SeedUsersAsync(app.Services, app.Configuration);

    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapAuthEndpoints();
app.MapProjectsEndpoints();
app.MapBlogsEndpoints();
app.MapSecurityEndpoints();

app.Run();