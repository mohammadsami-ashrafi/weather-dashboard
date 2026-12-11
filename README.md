# 🌤️ Weather Dashboard

A fully responsive weather application that provides real-time weather conditions, a 5-day forecast, and interactive temperature charts. 

## 📸 Screenshots
<img width="1912" height="911" alt="Screenshot 2026-12-11 171454" src="https://github.com/user-attachments/assets/be144306-5064-480a-b6fe-3eb142165f28" />



## ✨ Features
- **Search by City:** Get current weather and a 5-day forecast for any city in the world.
- **Geolocation:** Click the 📍 button to get the weather for your current location.
- **Interactive Chart:** Visualize the 5-day temperature trend using Chart.js.
- **Dynamic UI:** The background changes based on the weather condition (Clear, Rain, Clouds, Snow).
- **Unit Toggle:** Switch between Celsius and Fahrenheit instantly.
- **Local Storage:** Remembers your last searched city on page reload.
- **Loading Skeletons:** Smooth shimmer loading effects while fetching data.

## 🛠️ Tech Stack
- **HTML5 & CSS3** (Flexbox, CSS variables, animations)
- **Vanilla JavaScript** (ES6+, Async/Await, Fetch API, DOM Manipulation)
- **OpenWeather API** (Current Weather & 5-Day Forecast endpoints)
- **Chart.js** (Data visualization)

## 🚀 How to Run Locally
1. Clone the repository:
   git clone https://github.com/mohammadsami-ashrafi/weather-dashboard
2. Navigate into the folder: `cd weather-dashboard`
3. Get a free API key from [OpenWeatherMap](https://openweathermap.org/api).
4. Create a file named `config.js` and add:
   ```javascript
   const CONFIG = {
     API_KEY: "YOUR_KEY_HERE"
   };
