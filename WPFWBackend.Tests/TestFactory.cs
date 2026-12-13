using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using WPFWBackend.Data;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace WPFWBackend.Tests;

public class TestFactory : WebApplicationFactory<Program>
{
    private readonly string databaseFile =
        Path.Combine(Path.GetTempPath(), $"wpfw-test-{Guid.NewGuid():N}.db");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:SQL", "unused-in-tests");
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<WPFWDb>>();
            services.RemoveAll<IDbContextOptionsConfiguration<WPFWDb>>();
            services.AddDbContext<WPFWDb>(options =>
                options.UseSqlite($"Data Source={databaseFile};Pooling=False"));
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing && File.Exists(databaseFile)) File.Delete(databaseFile);
    }
}
