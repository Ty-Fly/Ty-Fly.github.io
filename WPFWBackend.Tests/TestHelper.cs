using Microsoft.AspNetCore.Identity;
using System.Net.Http.Json;
using WPFWBackend.Domain;
using WPFWBackend.Features.Auth;
using WPFWBackend.Features.Auth.Login;
using WPFWBackend.Features.Auth.Register;

namespace WPFWBackend.Tests;

public static class TestHelper
{
    public static readonly string Password = $"Test-{Guid.NewGuid():N}!";

    //Maakt een nieuwe gebruiker met de gevraagde rol en geeft een ingelogde client terug
    public static async Task<HttpClient> CreateClientAsync(TestFactory factory, string role)
    {
        var client = factory.CreateClient();
        var email = $"{role.ToLower()}-{Guid.NewGuid():N}@test.local";

        //1. Registreren via de API (wordt automatisch Gast)
        var register = await client.PostAsJsonAsync("/api/auth/register",
            new RegisterRequest { Email = email, Password = Password });
        
        register.EnsureSuccessStatusCode();

        //2. Editor of Admin? Dan de rol geven via de UserManager
        if (role != Roles.Gast)
        {
            using var scope = factory.Services.CreateScope();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
            var user = await userManager.FindByEmailAsync(email);
            await userManager.AddToRoleAsync(user!, role);
        }

        //3. Inloggen via de API; de client bewaart de cookie
        var login = await client.PostAsJsonAsync("/api/auth/login",
            new LoginRequest { Email = email, Password = Password });
            
        login.EnsureSuccessStatusCode();

        return client;
    }
}
