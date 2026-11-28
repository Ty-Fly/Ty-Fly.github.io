# WPFW
Webprogramming, Frameworks &amp; Usability

## WPFWBackend 

### Technieken en keuzes

| Onderdeel | Keuze |
| --- | --- |
| .NET-versie | .NET 10 |
| API-stijl | **Minimal API**|
| Codestructuur | **Vertical Slice Architecture**: per use case één map met endpoint, handler en DTO's |
| Database | SQL Server (lokaal: SQL Server Express)|
| Database aanmaken | **EF Core-migraties** (`InitialCreate` en `AddIdentity`) |
| Authenticatie | **ASP.NET Core Identity** met EF Core, login met een authenticatiecookie |
| Autorisatie | Rollen `Gast`, `Editor` en `Admin`, policy `CanEditContent` (Editor of Admin) |
| Testen | **xUnit**-project `WPFWBackend.Tests`, tests via HTTP met een aparte testdatabase |

### Applicatie starten

#### Stap 1

Pas in `appsettings.json` de connectionstring `SQL` aan naar je eigen server:
```json
"ConnectionStrings": {
  "SQL": "Server=<JOUW-PC>\\SQLEXPRESS;Database=WPFW;Trusted_Connection=True;TrustServerCertificate=True"
}
```

#### Stap 2

De database wordt aangemaakt met de bestaande EF Core-migraties. Heb je de EF-tool nog niet, installeer deze dan eerst met `dotnet tool install --global dotnet-ef`.

```bash
dotnet ef database update
```

Dit voert beide migraties uit:
- `InitialCreate`: de tabellen `Projects` en `Blogs`.
- `AddIdentity`: de Identity-tabellen, zoals `AspNetUsers`, `AspNetRoles` en `AspNetUserRoles`.

Na een wijziging in een entiteit maak je een nieuwe migratie met `dotnet ef migrations add <Naam>` en voer je opnieuw `dotnet ef database update` uit.

#### Stap 3

Stel eerst de Editor- en Admin-gebruiker in (zie [Gebruikers en rollen](#gebruikers-en-rollen)). Daarna start je de applicatie middels HTTPS, door het volgende uit te voeren:

```bash
dotnet run --launch-profile https
```

Swagger UI staat op `https://localhost:7118/swagger`. Inloggen gaat via `POST /api/auth/login`; de browser stuurt de cookie daarna automatisch mee.

### Gebruikers en rollen

De API kent drie rollen: `Gast`, `Editor` en `Admin`. Bij het starten maakt de seeder deze rollen aan als ze nog niet bestaan.

#### Gewone gebruiker (Gast)

Een gewone gebruiker maak je aan via `POST /api/auth/register`. Iedere nieuwe gebruiker krijgt de rol `Gast`. Via registratie kan je nooit Editor of Admin worden.

#### Editor en Admin

Een Editor- en Admin-gebruiker maak je lokaal beschikbaar met user-secrets. De wachtwoorden staan **niet** in de repository, maar alleen op je eigen pc (en worden alleen in Development gebruikt):

```bash
dotnet user-secrets set "SeedUsers:Admin:Email" "admin@wpfw.local"
dotnet user-secrets set "SeedUsers:Admin:Password" "<eigen wachtwoord>"
dotnet user-secrets set "SeedUsers:Editor:Email" "editor@wpfw.local"
dotnet user-secrets set "SeedUsers:Editor:Password" "<eigen wachtwoord>"
```

Het wachtwoord moet minimaal 6 tekens hebben, met een hoofdletter, een kleine letter, een cijfer en een leesteken.

Bij het starten maakt de seeder de Admin- en Editor-gebruiker aan als die nog niet bestaan.

### Testen

De tests staan in het xUnit-project `WPFWBackend.Tests`. Voer ze uit in de map `WPFW` (waar `WPFW.slnx` staat):

```bash
dotnet test
```

- De tests roepen de API aan via HTTP (`WebApplicationFactory`) met de echte Identity-configuratie.
- Ze draaien in de omgeving `Testing` en gebruiken daardoor `appsettings.Testing.json`: een aparte database `WPFW_Tests`. Pas daarin, net als in stap 1, de servernaam aan.
- De testdatabase wordt bij elke testrun opnieuw aangemaakt. De gewone database `WPFW` wordt niet aangeraakt.
- Elke test maakt zijn eigen gebruikers aan met een willekeurig wachtwoord. Er staan dus geen wachtwoorden in de tests.

