using System.Security.Claims;

namespace WPFWBackend.Features.Auth.Me;

public static class MeEndpoint
{
    public static RouteHandlerBuilder MapMeEndpoint(this RouteGroupBuilder group)
    {
        return group.MapGet("/me", (ClaimsPrincipal user) =>
        {
            var email = user.FindFirstValue(ClaimTypes.Email) ?? user.Identity!.Name!;
            var roles = user.FindAll(ClaimTypes.Role).Select(claim => claim.Value).ToArray();

            return TypedResults.Ok(new MeResponse(email, roles));
        })
        .RequireAuthorization()   
        .WithName("Me");
    }
}