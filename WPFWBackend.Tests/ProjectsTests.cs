using System.Net;
using System.Net.Http.Json;
using WPFWBackend.Features.Auth;
using WPFWBackend.Features.Projects.CreateProject;
using WPFWBackend.Features.Projects.GetProject;
using WPFWBackend.Features.Projects.GetProjects;
using WPFWBackend.Features.Projects.UpdateProject;

namespace WPFWBackend.Tests;

public class ProjectsTests(TestFactory factory) : IClassFixture<TestFactory>
{
    private static CreateProjectRequest NieuwProject() => new()
    {
        Titel = "Testproject",
        Beschrijving = "Beschrijving van het testproject",
        Categorie = "Test",
        Datum = new DateOnly(2026, 1, 1)
    };

    private async Task<int> MaakProjectAsync()
    {
        var editor = await TestHelper.CreateClientAsync(factory, Roles.Editor);
        var response = await TestHelper.WriteAsync(editor, HttpMethod.Post, "/api/projects", NieuwProject());
        var project = await response.Content.ReadFromJsonAsync<CreateProjectResponse>();
        return project!.Id;
    }

    [Fact]
    public async Task GetProjects_Anoniem_Geeft200MetProject()
    {
        //Arrange
        var id = await MaakProjectAsync();
        var client = TestHelper.NewClient(factory);

        //Act
        var response = await client.GetAsync("/api/projects");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var projects = await response.Content.ReadFromJsonAsync<List<GetProjectsResponse>>();
        Assert.Contains(projects!, p => p.Id == id);
    }

    [Fact]
    public async Task GetProject_BestaandId_Geeft200MetData()
    {
        //Arrange
        var id = await MaakProjectAsync();
        var client = TestHelper.NewClient(factory);

        //Act
        var response = await client.GetAsync($"/api/projects/{id}");

        //Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var project = await response.Content.ReadFromJsonAsync<GetProjectResponse>();
        Assert.Equal("Testproject", project!.Titel);
    }

    [Theory]
    [InlineData(Roles.Editor)]
    [InlineData(Roles.Admin)]
    public async Task CreateProject_AlsEditorOfAdmin_Geeft201EnSlaatOp(string role)
    {
        // Arrange
        var client = await TestHelper.CreateClientAsync(factory, role);

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/projects", NieuwProject());

        //Assert: 201 + het project is daarna op te vragen
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var project = await response.Content.ReadFromJsonAsync<CreateProjectResponse>();
        var opgevraagd = await client.GetAsync($"/api/projects/{project!.Id}");
        Assert.Equal(HttpStatusCode.OK, opgevraagd.StatusCode);
    }

    [Fact]
    public async Task CreateProject_AlsGast_Geeft403()
    {
        //Arrange
        var client = await TestHelper.CreateClientAsync(factory, Roles.Gast);

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Post, "/api/projects", NieuwProject());

        //Assert
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task UpdateProject_AlsEditor_Geeft204EnWijzigt()
    {
        //Arrange
        var id = await MaakProjectAsync();
        var client = await TestHelper.CreateClientAsync(factory, Roles.Editor);
        var request = new UpdateProjectRequest
        {
            Titel = "Gewijzigd project",
            Beschrijving = "Gewijzigde beschrijving van het project",
            Categorie = "Test",
            Datum = new DateOnly(2026, 2, 1)
        };

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Put, $"/api/projects/{id}", request);

        //Assert: 204 + de nieuwe titel is opgeslagen
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var project = await client.GetFromJsonAsync<GetProjectResponse>($"/api/projects/{id}");
        Assert.Equal("Gewijzigd project", project!.Titel);
    }

    [Fact]
    public async Task DeleteProject_AlsAdmin_Geeft204EnVerwijdert()
    {
        //Arrange
        var id = await MaakProjectAsync();
        var client = await TestHelper.CreateClientAsync(factory, Roles.Admin);

        //Act
        var response = await TestHelper.WriteAsync(client, HttpMethod.Delete, $"/api/projects/{id}");

        //Assert: 204 + het project bestaat niet meer
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var opgevraagd = await client.GetAsync($"/api/projects/{id}");
        Assert.Equal(HttpStatusCode.NotFound, opgevraagd.StatusCode);
    }
}
