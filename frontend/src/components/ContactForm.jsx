import { useState } from "react";

export default function ContactForm() {
  const [naam, setNaam] = useState("");
  const [email, setEmail] = useState("");
  const [bericht, setBericht] = useState("");
  const [fout, setFout] = useState("");
  const [melding, setMelding] = useState("");

  function submit(event) {
    event.preventDefault();
    setMelding("");

    if (naam.trim().length < 2) {
      setFout("Vul bij naam minimaal 2 tekens in.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setFout("Vul een geldig e-mailadres in.");
      return;
    }
    if (bericht.trim().length < 10) {
      setFout("Schrijf bij bericht minimaal 10 tekens.");
      return;
    }

    setFout("");
    setNaam("");
    setEmail("");
    setBericht("");
    setMelding("Bericht verzonden!");
  }

  return (
    <form id="contact-form" onSubmit={submit} noValidate>
      <div className="form-group">
        <label htmlFor="contact-naam">Naam</label>
        <input id="contact-naam" value={naam} onChange={e => setNaam(e.target.value)} />
      </div>
      <div className="form-group">
        <label htmlFor="contact-email">E-mail</label>
        <input id="contact-email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="form-group">
        <label htmlFor="contact-bericht">Bericht</label>
        <textarea id="contact-bericht" value={bericht} onChange={e => setBericht(e.target.value)} />
      </div>
      <button type="submit">Versturen</button>
      {fout && <span role="alert" className="form-melding form-melding--fout">{fout}</span>}
      {melding && <span role="status" className="form-melding form-melding--goed">{melding}</span>}
    </form>
  );
}
