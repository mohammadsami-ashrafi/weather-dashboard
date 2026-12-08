// ⚠️ Paste your key here. It's a frontend-only app, so this is visible
// in DevTools. Acceptable for this project (free tier), note it in README.
const API_KEY = CONFIG.API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const currentWeatherEl = document.getElementById("current-weather");
const locationBtn = document.getElementById("location-btn");
// --- Fetch current weather for a city ---

async function getForecast(city) {
  const url = `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
  
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Forecast not found (${res.status})`);
  
  const data = await res.json();
  
  // The API gives us 40 items (every 3 hours). 
  // Let's filter it so we only get one item per day (around 12:00 PM).
  const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));
  
  return dailyData; 
}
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
    // Save to localStorage
  localStorage.setItem("lastCity", city);
  if (!city) return;

   try {
    // Fetch both at the same time using Promise.all (Pro move!)
    const [currentData, forecastData] = await Promise.all([
      getCurrentWeather(city),
      getForecast(city)
    ]);

    renderCurrentWeather(currentData);
    renderForecast(forecastData); // Render the 5 days
    
  } catch (err) {
    console.error(err);
    currentWeatherEl.innerHTML = `<p class="error-msg">Could not find weather for "${city}".</p>`;
  }
}

searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});

// Temporary: auto-load one city so you see data on page load
window.addEventListener("load", () => {
  // Check if we have a saved city, otherwise default to London
  const savedCity = localStorage.getItem("lastCity") || "London";
  cityInput.value = savedCity;
  handleSearch();
});

function renderForecast(forecastData) {
  const forecastEl = document.getElementById("forecast");
  forecastEl.innerHTML = ""; 

  forecastData.forEach(day => {
    const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
    
    // GET THE DATE
    const dateString = new Date(day.dt_txt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    
    // GET THE TEMP (rounded)
    const temp = Math.round(day.main.temp);

    const card = document.createElement("div");
    card.className = "forecast-card";
    
    // MAKE SURE YOUR HTML USES THE VARIABLES ABOVE, NOT THE WHOLE OBJECT
    card.innerHTML = `
      <p class="forecast-date">${dateString}</p>
      <img src="${iconUrl}" alt="icon" />
      <p class="forecast-temp">${temp} °C</p>
    `;
    
    forecastEl.appendChild(card);
  });
}

// function renderForecast(forecastData) {
//   const forecastEl = document.getElementById("forecast");
  
//   // Clear any old data
//   forecastEl.innerHTML = ""; 

//   // Loop through the 5 days
//   forecastData.forEach(day => {
    
//     // TODO: Grab the date, temp, and icon from `day`
//     // day.main.temp -> temperature
//     // day.weather[0].icon -> icon code
//     // day.dt_txt -> date string (e.g., "2023-10-25 12:00:00")
    
//     // HINT: To get just the date (like "Oct 25"), you can use:
//     // new Date(day.dt_txt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

//     const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;

//     // Create a card for each day and append it
//     const card = document.createElement("div");
//     card.className = "forecast-card";
    
//     // BUILD YOUR HTML HERE (Replace the ???)
//     card.innerHTML = `
//       <p class="forecast-date">${forecastData}</p>
//       <img src="${iconUrl}" alt="icon" />
//       <p class="forecast-temp">??? °C</p>
//     `;
    
//     forecastEl.appendChild(card);
//   });
// }

// --- Geolocation ---
locationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  currentWeatherEl.innerHTML = `<p class="loading-msg">Getting your location...</p>`;
  document.getElementById("forecast").innerHTML = "";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      
      // We need to fetch weather using coordinates instead of city name
      try {
        const url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Location weather failed");
        const data = await res.json();
        
        renderCurrentWeather(data);
        cityInput.value = data.name; // Update the input box to show the city name!
        localStorage.setItem("lastCity", data.name);
        
        // Fetch forecast for coordinates
        const forecastUrl = `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const forecastRes = await fetch(forecastUrl);
        const forecastData = await forecastRes.json();
        const dailyData = forecastData.list.filter(item => item.dt_txt.includes("12:00:00"));
        renderForecast(dailyData);

      } catch (err) {
        console.error(err);
        currentWeatherEl.innerHTML = `<p class="error-msg">Could not get weather for your location.</p>`;
      }
    },
    () => {
      currentWeatherEl.innerHTML = `<p class="error-msg">Location access denied.</p>`;
    }
  );
});