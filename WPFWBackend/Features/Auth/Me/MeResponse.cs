namespace WPFWBackend.Features.Auth.Me;

public sealed record MeResponse(string Email, string[] Roles);