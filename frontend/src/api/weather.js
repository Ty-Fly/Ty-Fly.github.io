export async function haalStadOp(lat, lon, signal) {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=nl`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Fout bij ophalen: ${response.status} ${response.statusText}`);
  }
  const data = await response.json();
  const stad = data.city || data.locality || "Onbekende plaats";
  const land = data.countryCode ?? "";
  return `${stad}${land ? ", " + land : ""}`;
}

export async function haalWeerOp(lat, lon, signal) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Fout bij ophalen: ${response.status} ${response.statusText}`);
  }
  const data = await response.json();
  return {
    temperatuur: Math.round(data.current.temperature_2m),
    omschrijving: weerbericht(data.current.weather_code),
    wind: data.current.wind_speed_10m,
  };
}

const weerCodes = {
  0: "Helder",
  1: "Vrijwel onbewolkt",
  2: "Lichtbewolkt",
  3: "Bewolkt / Betrokken",
  45: "Mist",
  48: "Rijpnevel / Ruige vorst",
  51: "Lichte motregen",
  53: "Matige motregen",
  55: "Dichte motregen",
  56: "Lichte ijzelende motregen",
  57: "Dichte ijzelende motregen",
  61: "Lichte regen",
  63: "Matige regen",
  65: "Zware regen",
  66: "Lichte ijzel / vriezende regen",
  67: "Zware ijzel / vriezende regen",
  71: "Lichte sneeuwval",
  73: "Matige sneeuwval",
  75: "Zware sneeuwval",
  77: "Motsneeuw",
  80: "Lichte regenbuien",
  81: "Matige regenbuien",
  82: "Zeer zware regenbuien",
  85: "Lichte sneeuwbuien",
  86: "Zware sneeuwbuien",
  95: "Onweer",
  96: "Onweer met lichte hagel",
  99: "Onweer met zware hagel",
};

function weerbericht(code) {
  return weerCodes[code] ?? "Onbekende weercode";
}
