import WeatherWidget from "../components/WeatherWidget.jsx";

export default function HomePage() {
  return (
    <>
      <section className="content-card">
        <h1>Welkom op mijn portfolio!</h1>
        <p className="subtitle">
          Ik ben een Software Engineering student, en dit is mijn digitale
          werkplek en portfolio.
        </p>
        <p>
          Op deze website neem ik je mee in mijn reis als student en laat ik
          zien waar ik mee bezig ben. Dit is wat je hier kunt vinden:
        </p>
        <ul>
          <li>
            <p>
              <strong>About me</strong> - Meer informatie over wie ik ben, mijn
              kwaliteiten en wat mij drijft om software engineer te worden.
            </p>
          </li>
          <li>
            <p>
              <strong>Blog</strong> - Mijn persoonlijke updates, inzichten en de
              uitdagingen die ik tegenkom tijdens het programmeren.
            </p>
          </li>
          <li>
            <p>
              <strong>Projecten</strong> - Een overzicht van de applicaties en
              software die ik tijdens mijn opleiding en in mijn vrije tijd heb
              gebouwd, inclusief de gebruikte technieken.
            </p>
          </li>
        </ul>
      </section>
      <WeatherWidget />
    </>
  );
}
