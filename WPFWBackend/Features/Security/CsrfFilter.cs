using Microsoft.AspNetCore.Antiforgery;

namespace WPFWBackend.Features.Security;

public sealed class CsrfFilter(IAntiforgery antiforgery) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var http = context.HttpContext;
        var method = http.Request.Method;

        if (HttpMethods.IsGet(method) || HttpMethods.IsHead(method) || HttpMethods.IsOptions(method))
            return await next(context);

        try
        {
            // Controleert de header X-CSRF-TOKEN samen met de antiforgery-cookie.
            await antiforgery.ValidateRequestAsync(http);
        }
        catch (AntiforgeryValidationException)
        {
            return TypedResults.Problem("Ongeldig of ontbrekend CSRF-token.",
                statusCode: StatusCodes.Status400BadRequest);
        }

        return await next(context);
    }
}
