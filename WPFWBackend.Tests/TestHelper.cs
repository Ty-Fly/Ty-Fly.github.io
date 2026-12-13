using Microsoft.AspNetCore.Identity;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using WPFWBackend.Domain;
using WPFWBackend.Features.Auth;
using WPFWBackend.Features.Auth.Login;
using WPFWBackend.Features.Auth.Register;

namespace WPFWBackend.Tests;

public static class TestHelper
{
    // Zelfde aanpak als MovieLab: HTTPS-adres (Secure-cookies) en cookies bewaren.
    public static HttpClient NewClient(TestFactory factory) =>
        factory.CreateClient(new WebApplicationFactoryClientOptions
        { BaseAddress = new Uri("https://localhost"), AllowAutoRedirect = false, HandleCookies = true });

    // Haalt eerst een CSRF-token op en stuurt het mee, zoals de React-client doet.
    public static async Task<HttpResponseMessage> WriteAsync(HttpClient client, HttpMethod method, string url, object? body = null)
    {
        var csrf = await client.GetFromJsonAsync<JsonElement>("/api/security/csrf");
        using var request = new HttpRequestMessage(method, url);
        request.Headers.Add("X-CSRF-TOKEN", csrf.GetProperty("token").GetString());
        if (body is not null) request.Content = JsonContent.Create(body);
        return await client.SendAsync(request);
    }

    public static readonly string Password = $"Test-{Guid.NewGuid():N}!";

    //Maakt een nieuwe gebruiker met de gevraagde rol en geeft een ingelogde client terug
    public static async Task<HttpClient> CreateClientAsync(TestFactory factory, string role)
    {
        var client = TestHelper.NewClient(factory);
        var email = $"{role.ToLower()}-{Guid.NewGuid():N}@test.local";

        //1. Registreren via de API (wordt automatisch Gast)
        var register = await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/auth/register",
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
        var login = await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/auth/login",
            new LoginRequest { Email = email, Password = Password });
            
        login.EnsureSuccessStatusCode();

        return client;
    }
}
