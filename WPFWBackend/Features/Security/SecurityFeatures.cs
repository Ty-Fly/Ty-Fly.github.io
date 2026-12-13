using Microsoft.AspNetCore.Antiforgery;

namespace WPFWBackend.Features.Security;

public static class SecurityFeatures
{
    public static IEndpointRouteBuilder MapSecurityEndpoints(this IEndpointRouteBuilder app)
    {
        // maakt de antiforgery-cookie en geeft het bijbehorende requesttoken terug.
        app.MapGet("/api/security/csrf", (IAntiforgery antiforgery, HttpContext context) =>
        {
            context.Response.Headers.CacheControl = "no-store";
            var tokens = antiforgery.GetAndStoreTokens(context);
            return TypedResults.Ok(new { token = tokens.RequestToken });
        })
        .WithTags("Security")
        .AllowAnonymous();

        return app;
    }
}
