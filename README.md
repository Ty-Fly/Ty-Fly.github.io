# WPFW
Webprogramming, Frameworks &amp; Usability

Portfolio website van Cheryl van Gils, gebouwd als **React-SPA** (map `frontend`) die gekoppeld is aan een
**ASP.NET Core-API** (map `WPFWBackend`) met **SQL Server** en **ASP.NET Core Identity**.

| Onderdeel | Map | Starten | Adres |
| --- | --- | --- | --- |
| Database | – | SQL Server (Express) | `<JOUW-PC>\SQLEXPRESS` |
| API | `WPFWBackend` | `dotnet run --launch-profile https` | `https://localhost:7118` (Swagger: `/swagger`) |
| Frontend | `frontend` | `npm run dev` | `http://localhost:5173` |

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
- Ze draaien in de omgeving `Testing` met een tijdelijke SQLite-database per `TestFactory` (geen SQL Server nodig, ook niet in GitHub Actions). De gewone database `WPFW` wordt niet aangeraakt.
- Elke test maakt zijn eigen gebruikers aan met een willekeurig wachtwoord. Er staan dus geen wachtwoorden in de tests.

## Frontend (React)

### Installeren en starten

Vereist: **Node.js 22.12 of nieuwer** (controleer met `node --version` en `npm --version`).

Eerste keer, in een **tweede terminal** (de API draait in de eerste):

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. Bij volgende keren is `npm run dev` genoeg.

Draait de API op een andere poort? Kopieer `frontend/.env.example` naar `frontend/.env`, pas `VITE_API_TARGET`
aan (zonder `/api`) en start Vite opnieuw. Zonder `.env` gebruikt Vite `https://localhost:7118`.

### Testaccounts en rollen in de app

| Rol | Hoe krijg je dit account? | Wat kan je in de app? |
| --- | --- | --- |
| Bezoeker | niet ingelogd | Projecten en blogposts bekijken (lijst en detail) |
| Gast | registreren via **Registreren** in de app | Hetzelfde als een bezoeker; de app legt uit dat beheren niet mag |
| Editor | seed-gebruiker uit user-secrets (zie [Editor en Admin](#editor-en-admin)) | Projecten en blogposts toevoegen, wijzigen en verwijderen |
| Admin | seed-gebruiker uit user-secrets | Hetzelfde als Editor |

Een Gast een andere rol geven kan alleen in de database (tabel `AspNetUserRoles`) of via een seed-gebruiker.
Na een rolwijziging moet de gebruiker **opnieuw inloggen**, omdat de rollen bij het inloggen in de cookie worden gezet.

## Uitvoer van build en tests

### `npm run build` (in `frontend`)

```text
> frontend@0.0.0 build
> vite build

vite v8.4.1 building client environment for production...
✓ 121 modules transformed.
computing gzip size...
dist/index.html                   0.59 kB │ gzip:  0.36 kB
dist/assets/index-BzYdZ039.css    8.41 kB │ gzip:  2.06 kB
dist/assets/index-BQ2ZAXtk.js   285.48 kB │ gzip: 88.52 kB

✓ built in 505ms
```

### `dotnet test` (in de map met `WPFW.slnx`)

```text
Test summary: total: 18, failed: 0, succeeded: 18, skipped: 0, duration: 12,6s
Build succeeded in 15,0s
```

## Opdracht 6: containers en Azure

### Lokaal starten met Docker Compose

Vereist: Docker Desktop en de .NET 10 SDK.

1. **Configuratie invullen:** vul eigen waarden in: `.env`, deze wordt niet gecommit.
   - `MSSQL_SA_PASSWORD`: wachtwoord van de SQL Server-container (min. 8 tekens, met hoofdletter, kleine letter, cijfer en symbool; geen `;` of `"`).
   - `SEED_ADMIN_EMAIL` en `SEED_ADMIN_PASSWORD`, `SEED_EDITOR_EMAIL` en `SEED_EDITOR_PASSWORD`: de lokale testrollen.
2. **Database starten:** `docker compose up -d --wait db`
3. **Migraties toepassen:**
   ```powershell
   $env:ConnectionStrings__SQL = "Server=127.0.0.1,1435;Database=WPFW;User Id=sa;Password=<wachtwoord>;TrustServerCertificate=True"
   dotnet tool restore
   dotnet ef database update --project WPFWBackend
   ```
4. **Alles starten:** `docker compose up -d --build` en open http://localhost:8080. De `UserSeeder` maakt de Admin en Editor uit `.env` aan.
5. **Gegevensbehoud:** `docker compose up -d --force-recreate` vervangt de containers. Projecten en blogposts blijven bewaard in het volume `wpfw-data`. Gebruik geen `docker compose down -v`, want dat verwijdert het volume.

### Azure

- **Online:** https://https://wpfw-web.wonderfulbush-c63842d1.francecentral.azurecontainerapps.io/
- **Resources:** Azure Container Registry `wpfwCheryl`, Container Apps `wpfw-web` (extern) en `wpfw-api` (intern), en Azure SQL Database `WPFW`.
- **Configuratie API:** secret `sql-connection`, `ConnectionStrings__SQL=secretref:sql-connection`, `ASPNETCORE_ENVIRONMENT=Production` en `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true`.
- **Database en migraties:** de Azure-database begint leeg. De workflow voert de EF Core-migraties uit met een migration bundle en het GitHub-secret `DB_CONNECTION`.
- **Testrollen in Azure:** voeg tijdelijk je eigen IP toe aan de SQL-firewall. Start daarna eenmalig lokaal `dotnet run --project WPFWBackend --launch-profile https` met `$env:ConnectionStrings__SQL` ingesteld op de Azure-connectionstring. De seeder maakt dan met de user-secrets de Admin en Editor aan. Verwijder de firewallregel daarna weer.

### Opnieuw publiceren

De workflow `.github/workflows/ci-cd.yml` heeft drie jobs:
- `verify`: tests en React-build;
- `publish`: images naar ACR;
- `deploy`: migraties en de Container Apps bijwerken.

Publiceren gebeurt bij een push naar `main` of via **Actions → Run workflow**, maar alleen als `verify` slaagt en de repositoryvariabele `ENABLE_AZURE_DEPLOYMENT` op `true` staat.

De Azure-instellingen staan in het GitHub-environment `azure`:
- variables: `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `RESOURCE_GROUP`, `ACR_NAME`, `ACR_LOGIN_SERVER`, `API_APP`, `WEB_APP`, `SQL_SERVER`;
- secret: `DB_CONNECTION`.

Inloggen bij Azure gaat via OIDC, zonder wachtwoord.