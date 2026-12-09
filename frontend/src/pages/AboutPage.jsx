import ContactForm from "../components/ContactForm.jsx";

export default function AboutPage() {
  return (
    <>
      <section className="content-card">
        <h1>About me</h1>
        <p>Een pagina over mijzelf, mijn werkervaring en opleidingen, ook is er een sectie om contact op te nemen.</p>
      </section>

      <div className="about-grid">
        <section className="about-card">
          <h2>Contact me!</h2>
          <article className="item-left-border">
            <ContactForm />
          </article>
        </section>

        <section className="about-card about-info">
          <h2>Info</h2>
          <article className="item-left-border">
            <h3>Naam:</h3>
            <p>Cheryl van Gils</p>
            <h3>Leeftijd:</h3>
            <p>27 Jaar oud</p>
            <h3>Woonplaats:</h3>
            <p>Zoetermeer</p>
          </article>
          <article className="item-left-border">
            <h3>Over mij:</h3>
            <p id="about-description">
              Ik ben Cheryl van Gils, student HBO-ICT Software Engineering aan de Haagse Hogeschool met een
              achtergrond in de Werktuigbouwkunde en ondergrondse infra. Naast mijn studie werk ik in de
              weekenddiensten als NOC Agent bij Joulz, waar ik elektrische assets monitor en storingen afhandel.
              Als analytisch en leergierig persoon ben ik daarnaast in mijn vrije tijd graag bezig met
              videogames, hardlopen, muziek en fotografie.
            </p>
          </article>
        </section>

        <section className="about-card">
          <h2>Experience</h2>
          <article className="item-left-border">
            <h3>NOC Agent</h3>
            <p>Joulz | 2026</p>
            <p>
              Het monitoren en beheren van slimme elektrische assets op afstand. Waar nodig schakelen naar de
              juiste partijen tijdens storing.
            </p>
          </article>
          <article className="item-left-border">
            <h3>AutoCAD Engineer</h3>
            <p>DAMAICOM | 2025</p>
            <p>
              • Het maken van Revisie/Ontwerp tekeningen voor de ondergrondse infra (Elektra, Water, Gas en Telecom).<br />
              • Direct contact met opdrachtgevers over de voortgang van projecten en het beantwoorden of stellen van vragen.<br />
              • Het beheren van mijn eigen projecten bij de opdrachtgevers.
            </p>
          </article>
        </section>

        <section className="about-card">
          <h2>Education</h2>
          <article className="item-left-border">
            <h3>HBO-ICT: Software Engineering</h3>
            <p>The Hague University of Applied Sciences | 2025 to present</p>
          </article>
          <article className="item-left-border">
            <h3>HBO-ICT: Software Engineering</h3>
            <p>Amsterdam University of Applied Sciences | 2019 to 2024</p>
            <p>NOT RECIEVED DIPLOMA</p>
          </article>
          <article className="item-left-border">
            <h3>Middenkader engineering: Werktuigbouwkunde</h3>
            <p>MBO Rijnland | 2015 to 2019</p>
          </article>
        </section>
      </div>
    </>
  );
}
