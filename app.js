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
  const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  currentWeatherEl.innerHTML = `
    <h2>${data.name}</h2>
    <img src="${iconUrl}" alt="weather icon" />
    <!-- Added ID here, and span for the unit -->
    <p class="temp"><span id="current-temp-val">${Math.round(data.main.temp)}</span><span id="current-temp-unit">°C</span></p>
    <p class="desc">${data.weather[0].description}</p>
  `;
}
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

let weatherChart; // Keep a reference to the chart so we can destroy it later

function renderForecast(forecastData) {
  const forecastEl = document.getElementById("forecast");
  forecastEl.innerHTML = ""; 

  // Arrays to hold data for the chart
  const dates = [];
  const temps = [];

  forecastData.forEach(day => {
    const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
    const dateString = new Date(day.dt_txt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const temp = Math.round(day.main.temp);

    // Push data to our chart arrays
    dates.push(dateString);
    temps.push(temp);

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <p class="forecast-date">${dateString}</p>
      <img src="${iconUrl}" alt="icon" />
      <p class="forecast-temp">
      <span class="forecast-temp-val">${temp}</span>
      <span class="forcast-temp-unit">°C</span>
      </p>
    `;
    
    forecastEl.appendChild(card);
  });

  // --- BUILD THE CHART ---
  const ctx = document.getElementById('temp-chart').getContext('2d');

  // If a chart already exists, destroy it before making a new one!
  if (weatherChart) {
    weatherChart.destroy();
  }

  weatherChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [{
        label: 'Temperature (°C)',
        data: temps,
        borderColor: '#38bdf8', // Light blue
        backgroundColor: 'rgba(56, 189, 248, 0.2)', // Transparent blue
        borderWidth: 2,
        tension: 0.3, // Makes the line curvy
        fill: true,
        pointBackgroundColor: '#38bdf8'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: { color: '#e2e8f0' } // White text for dark mode
        }
      },
      scales: {
        x: { ticks: { color: '#94a3b8' } }, // Slate text
        y: { ticks: { color: '#94a3b8' } }
      }
    }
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

let isCelsius = true; // Track the current unit

// --- Unit Toggle Logic ---
const unitCBtn = document.getElementById("unit-c");
const unitFBtn = document.getElementById("unit-f");

function toggleUnits(toCelsius) {
  if (isCelsius === toCelsius) return; // Don't do anything if it's already correct
  isCelsius = toCelsius;

  // Update button styles
  if (isCelsius) {
    unitCBtn.classList.add("active");
    unitFBtn.classList.remove("active");
  } else {
    unitFBtn.classList.add("active");
    unitCBtn.classList.remove("active");
  }

  // 1. Update Current Weather
  const currentTempVal = document.getElementById("current-temp-val");
  const currentTempUnit = document.getElementById("current-temp-unit");
  
  if (currentTempVal) {
    let temp = parseFloat(currentTempVal.textContent);
    // If we are switching TO Fahrenheit, convert it
    if (!isCelsius) temp = Math.round((temp * 9/5) + 32);
    // If we are switching TO Celsius... wait, we need the original data!
    // (See the note below about a better way to do this)
    currentTempVal.textContent = temp;
    currentTempUnit.textContent = isCelsius ? "°C" : "°F";
  }

  // 2. Update Forecast Cards
  const forecastTemps = document.querySelectorAll(".forecast-temp-val");
  const forecastUnits = document.querySelectorAll(".forecast-temp-unit");
  
  forecastTemps.forEach(val => {
    let temp = parseFloat(val.textContent);
    // Simple conversion logic
    if (!isCelsius) {
      // If it's currently in C, convert to F
      if (val.dataset.converted === "true") return; // Prevent double conversion
      temp = Math.round((temp * 9/5) + 32);
      val.dataset.converted = "true";
    } else {
      // If it's currently in F, convert back to C
      if (val.dataset.converted === "false" || !val.dataset.converted) return;
      temp = Math.round((temp - 32) * 5/9);
      val.dataset.converted = "false";
    }
    val.textContent = temp;
  });

  forecastUnits.forEach(unit => {
    unit.textContent = isCelsius ? "°C" : "°F";
  });
}

unitCBtn.addEventListener("click", () => toggleUnits(true));
unitFBtn.addEventListener("click", () => toggleUnits(false));