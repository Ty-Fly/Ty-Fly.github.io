using System.Net;
using System.Net.Http.Json;
using WPFWBackend.Features.Auth;
using WPFWBackend.Features.Blogs.CreateBlog;
using WPFWBackend.Features.Blogs.GetBlog;
using WPFWBackend.Features.Blogs.GetBlogs;
using WPFWBackend.Features.Blogs.UpdateBlog;

namespace WPFWBackend.Tests;

public class BlogsTests(TestFactory factory) : IClassFixture<TestFactory>
{
    private static CreateBlogRequest NieuweBlog() => new()
    {
        Titel = "Testblog",
        Inhoud = "Inhoud van de testblog",
        Publicatiedatum = new DateOnly(2026, 1, 1)
    };

    private async Task<int> MaakBlogAsync()
    {
        var editor = await TestHelper.CreateClientAsync(factory, Roles.Editor);
        var response = await TestHelper.WriteAsync(editor, HttpMethod.Post, "/api/blogs", NieuweBlog());
        var blog = await response.Content.ReadFromJsonAsync<CreateBlogResponse>();
        return blog!.Id;
    }

    [Fact]
    public async Task GetBlogs_Anoniem_Geeft200MetBlog()
    {
        //Arrange
        var id = await MaakBlogAsync();
        var client = TestHelper.NewClient(factory);

        //Act
        var response = await client.GetAsync("/api/blogs");

        //Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var blogs = await response.Content.ReadFromJsonAsync<List<GetBlogsResponse>>();
        Assert.Contains(blogs!, b => b.Id == id);
    }

    [Fact]
    public async Task GetBlog_BestaandId_Geeft200MetData()
    {
        //Arrange
        var id = await MaakBlogAsync();
        var client = TestHelper.NewClient(factory);

        //Act
        var response = await client.GetAsync($"/api/blogs/{id}");

        //Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var blog = await response.Content.ReadFromJsonAsync<GetBlogResponse>();
        Assert.Equal("Testblog", blog!.Titel);
    }

    [Fact]
    public async Task GetBlog_OnbekendId_Geeft404()
    {
        //Arrange
        var client = TestHelper.NewClient(factory);

        //Act
        var response = await client.GetAsync("/api/blogs/999999");

        //Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData(Roles.Editor)]
    [InlineData(Roles.Admin)]
    public async Task CreateBlog_AlsEditorOfAdmin_Geeft201EnSlaatOp(string role)
    {
        //Arrange
        var client = await TestHelper.CreateClientAsync(factory, role);

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/blogs", NieuweBlog());

        //Assert: 201 + de blog is daarna op te vragen
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var blog = await response.Content.ReadFromJsonAsync<CreateBlogResponse>();
        var opgevraagd = await client.GetAsync($"/api/blogs/{blog!.Id}");
        Assert.Equal(HttpStatusCode.OK, opgevraagd.StatusCode);
    }

    [Fact]
    public async Task CreateBlog_OngeldigeInvoer_Geeft400()
    {
        // Arrange
        var client = await TestHelper.CreateClientAsync(factory, Roles.Editor);
        var request = NieuweBlog() with { Titel = "abc" };   // te kort (minimaal 5)

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/blogs", request);

        //Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBlog_AlsEditor_Geeft204EnWijzigt()
    {
        //Arrange
        var id = await MaakBlogAsync();
        var client = await TestHelper.CreateClientAsync(factory, Roles.Editor);
        var request = new UpdateBlogRequest
        {
            Titel = "Gewijzigde blog",
            Inhoud = "Gewijzigde inhoud van de blog",
            Publicatiedatum = new DateOnly(2026, 2, 1)
        };

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Put, $"/api/blogs/{id}", request);

        //Assert: 204 + de nieuwe titel is opgeslagen
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var blog = await client.GetFromJsonAsync<GetBlogResponse>($"/api/blogs/{id}");
        Assert.Equal("Gewijzigde blog", blog!.Titel);
    }

    [Fact]
    public async Task DeleteBlog_AlsAdmin_Geeft204EnVerwijdert()
    {
        //Arrange
        var id = await MaakBlogAsync();
        var client = await TestHelper.CreateClientAsync(factory, Roles.Admin);

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Delete, $"/api/blogs/{id}");

        //Assert: 204 + de blog bestaat niet meer
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var opgevraagd = await client.GetAsync($"/api/blogs/{id}");
        Assert.Equal(HttpStatusCode.NotFound, opgevraagd.StatusCode);
    }

    [Fact]
    public async Task DeleteBlog_ZonderLogin_Geeft401()
    {
        //Arrange
        var id = await MaakBlogAsync();
        var client = TestHelper.NewClient(factory);   // niet ingelogd

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Delete, $"/api/blogs/{id}");

        //Assert: 401 + de blog bestaat nog
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        var opgevraagd = await client.GetAsync($"/api/blogs/{id}");
        Assert.Equal(HttpStatusCode.OK, opgevraagd.StatusCode);
    }
}
