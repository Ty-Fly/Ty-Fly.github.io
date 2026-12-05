import { useEffect, useState } from "react";
import { haalStadOp, haalWeerOp } from "../api/weather.js";

export default function WeatherWidget() {
  const [temperatuur, setTemperatuur] = useState("--°C");
  const [omschrijving, setOmschrijving] = useState("Weer ophalen...");
  const [wind, setWind] = useState("");
  const [locatie, setLocatie] = useState("Locatie ophalen...");

  useEffect(() => {
    const c = new AbortController();

    function denied() {
      if (c.signal.aborted) return;
      setLocatie("Locatie niet gedeeld");
      setTemperatuur("--°C");
      setOmschrijving("Sta locatietoegang toe om het weer te zien.");
    }

    async function accept(positie) {
      const { latitude: lat, longitude: lon } = positie.coords;

      try {
        setLocatie(await haalStadOp(lat, lon, c.signal));
      } catch (error) {
        if (c.signal.aborted) return;
        console.log(error);
        setLocatie("Locatie niet gevonden");
      }

      try {
        const weer = await haalWeerOp(lat, lon, c.signal);
        setTemperatuur(`${weer.temperatuur}°C`);
        setOmschrijving(weer.omschrijving);
        setWind(`Wind: ${weer.wind} km/u`);
      } catch (error) {
        if (c.signal.aborted) return;
        console.log(error);
        setOmschrijving("Weer kon niet worden opgehaald");
      }
    }

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(accept, denied);
    } else {
      denied();
    }

    return () => c.abort();  
  }, []);

  return (
    <section className="content-card weather-widget" aria-live="polite">
      <h2>Het weer bij jou</h2>
      <p className="weer-temp">{temperatuur}</p>
      <p>{omschrijving}</p>
      <p>{wind}</p>
      <p>{locatie}</p>
    </section>
  );
}
