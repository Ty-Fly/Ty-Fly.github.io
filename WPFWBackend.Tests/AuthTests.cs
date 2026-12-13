using Microsoft.AspNetCore.Identity;
using System.Net;
using System.Net.Http.Json;
using WPFWBackend.Domain;
using WPFWBackend.Features.Auth;
using WPFWBackend.Features.Auth.Login;
using WPFWBackend.Features.Auth.Register;

namespace WPFWBackend.Tests;

public class AuthTests(TestFactory factory) : IClassFixture<TestFactory>
{
    [Fact]
    public async Task Register_GeldigeInvoer_Geeft200EnRolGast()
    {
        //arrange
        var client = TestHelper.NewClient(factory);
        var request = new RegisterRequest { Email = "nieuw@test.local", Password = TestHelper.Password };

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/auth/register", request);

        //Assert: 200 + juiste e-mail in de response
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<RegisterResponse>();
        Assert.Equal(request.Email, body!.Email);

        //Assert: de gebruiker heeft in de database de rol Gast
        using var scope = factory.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
        var user = await userManager.FindByEmailAsync(request.Email);
        Assert.True(await userManager.IsInRoleAsync(user!, Roles.Gast));
    }

    [Fact]
    public async Task Login_JuisteGegevens_Geeft200EnCookie()
    {
        //Arrange
        var client = TestHelper.NewClient(factory);
        await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/auth/register",
            new RegisterRequest { Email = "login@test.local", Password = TestHelper.Password });

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/auth/login",
            new LoginRequest { Email = "login@test.local", Password = TestHelper.Password });

        //Assert: 200 + authenticatiecookie
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains(response.Headers.GetValues("Set-Cookie"),
            cookie => cookie.StartsWith(".AspNetCore.Identity.Application"));
    }
}
