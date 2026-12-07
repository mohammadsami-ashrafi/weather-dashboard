// ⚠️ Paste your key here. It's a frontend-only app, so this is visible
// in DevTools. Acceptable for this project (free tier), note it in README.
const API_KEY = CONFIG.API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const currentWeatherEl = document.getElementById("current-weather");

// --- Fetch current weather for a city ---
async function getCurrentWeather(city) {
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

  const res = await fetch(url);

  // Day 3 will handle this properly. For now, throw so you see errors.
  if (!res.ok) throw new Error(`City not found (${res.status})`);

  const data = await res.json();
  console.log("RAW RESPONSE 👉", data); // LOOK AT THIS FIRST

  return data;
}

// --- Render (YOU write this) ---
function renderCurrentWeather(data) {

    // 1. Grab the icon URL using the icon code from the data
  const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  // 2. Build the HTML. Replace the "???" with the correct data variables.
  currentWeatherEl.innerHTML = `
    <h2>${data.name}</h2>
    <img src="${iconUrl}" alt="weather icon" />
    <p class="temp">${Math.round(data.main.temp)} °C</p>
    <p class="desc">${data.weather[0].description}</p>
  `;
  // TODO: build HTML from `data` and set currentWeatherEl.innerHTML
  //
  // Fields you need from the OpenWeather response:
  //   data.name          → city name
  //   data.main.temp     → temperature (°C, because units=metric)
  //   data.weather[0].description  → e.g. "light rain"
  //   data.weather[0].icon         → icon code
  //
  // Icon image URL:
  //   https://openweathermap.org/img/wn/${icon}@2x.png
  //
  // Start SIMPLE: just city name + temp. Then add more fields.
}

// --- Search handler ---
async function handleSearch() {
  const city = cityInput.value.trim();
  if (!city) return;

  try {
    const data = await getCurrentWeather(city);
    renderCurrentWeather(data);
  } catch (err) {
    console.error(err);
    currentWeatherEl.textContent = "Something went wrong. Check console.";
  }
}

searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});

// Temporary: auto-load one city so you see data on page load
handleSearch = handleSearch; // (no-op, keeps linter quiet)
window.addEventListener("load", () => {
  cityInput.value = "London";
  handleSearch();
});