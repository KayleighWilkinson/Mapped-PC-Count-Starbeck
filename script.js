// ------------------------------------------
// 1. Postcode → Count dictionary (FULL CODE)
// ------------------------------------------

const POSTCODE_COUNTS = {
  "HG5 9LS": 41, "HG5 8BD": 40, "HG2 7LJ": 38, "HG5 0JS": 37,
  "HG2 7PU": 36, "HG5 8EF": 34, "HG2 8NW": 33, "HG1 3LH": 33,
  "HG1 4QD": 33, "HG1 4SD": 33, "HG5 8HX": 32, "HG2 7QW": 32,
  "HG5 8HH": 31, "HG2 7JB": 31, "HG1 4HS": 31, "HG1 4QX": 30,
  "HG5 8HB": 30, "HG5 9BB": 29, "HG5 9HE": 29, "HG2 7HG": 28,
  "HG2 7ER": 28, "HG2 8QG": 28, "HG1 4EP": 27, "HG1 4SF": 27,
  "HG1 4RJ": 27, "HG5 9BT": 26, "HG2 7QA": 26, "HG5 8EB": 25,
  "HG2 8QE": 25, "HG2 7RT": 25, "HG3 1DQ": 23, "HG3 1DF": 22,
  "HG5 9ND": 21, "HG1 4DY": 20, "HG5 9DE": 20, "HG5 9AT": 19,
  "HG1 4ED": 19, "HG2 8PR": 18, "HG5 9DL": 18, "HG3 1LL": 18,
  "HG1 4PN": 17, "HG3 3BU": 17, "HG3 3DD": 17, "HG5 8AR": 16,
  "HG1 4JJ": 16, "HG2 7ET": 15, "HG1 4DH": 15, "HG5 0NJ": 15,
  "HG5 9HX": 15, "HG2 7SG": 14, "HG3 1DT": 14, "HG3 1DR": 14,
  "HG5 0HF": 13, "HG5 9DJ": 13, "HG5 8LX": 13, "HG1 4DH": 12,
  "HG5 9BT": 12, "HG5 9DJ": 12, "HG3 1DT": 12, "HG3 1DF": 12,
  "HG5 9DE": 11, "HG2 7JP": 11, "HG5 8DA": 10, "HG5 8LS": 10,
  "HG2 7HY": 10, "HG2 7SA": 10, "HG5 8DA": 9, "HG5 9DQ": 8,
  "HG2 7AL": 8, "HG5 9JY": 7, "HG5 9HW": 7, "HG3 3DE": 7,
  "HG2 7NX": 7, "HG2 7SQ": 6, "HG2 7BE": 5
};

// ------------------------------------------------
// 2. Leaflet Map Initialisation
// ------------------------------------------------

const map = L.map("map").setView([54.009, -1.46], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
}).addTo(map);

// Fit bounds later after we add markers
let bounds = L.latLngBounds();

// ------------------------------------------------
// 3. Helper – Colour selection based on count
// ------------------------------------------------

function getColour(count) {
  if (count <= 3) return "red";
  if (count <= 10) return "orange";
  return "green";
}

// ------------------------------------------------
// 4. Helper – Create a marker with a count bubble
// ------------------------------------------------

function createMarker(lat, lon, postcode, count) {
  const color = getColour(count);

  const markerHtml = `
    <div style="
      background:${color};
      width:32px;
      height:32px;
      border-radius:50%;
      display:flex;
      justify-content:center;
      align-items:center;
      color:white;
      font-weight:bold;
      border:2px solid white;
    ">
      ${count}
    </div>
  `;

  const icon = L.divIcon({
    html: markerHtml,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

  const marker = L.marker([lat, lon], { icon }).addTo(map);
  marker.bindPopup(`<b>${postcode}</b><br>${count} addresses`);

  bounds.extend([lat, lon]);
}

// ------------------------------------------------
// 5. Nominatim Geocoder (per postcode)
// ------------------------------------------------

async function geocode(postcode) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(postcode + " UK")}`;

  try {
    const response = await fetch(url, { headers: { "User-Agent": "EON-Battery-Map/1.0" } });
    const data = await response.json();
    if (data.length === 0) return null;

    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon)
    };
  } catch (e) {
    console.error("Geocode failed:", postcode, e);
    return null;
  }
}

// ------------------------------------------------
// 6. Main – Loop through postcodes, geocode & plot
// ------------------------------------------------

async function plotAll() {
  for (const [postcode, count] of Object.entries(POSTCODE_COUNTS)) {
    const coords = await geocode(postcode);
    if (!coords) {
      console.warn("No geocode result:", postcode);
      continue;
    }
    createMarker(coords.lat, coords.lon, postcode, count);
  }

  map.fitBounds(bounds);
}

plotAll();