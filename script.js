const apiKey = "0229d860be0aa9f15a7c1eb302bdbc36";
const cityInput = document.getElementById("cityInput");
const citySuggestions = document.getElementById("citySuggestions");
const searchBtn = document.getElementById("searchBtn");

/* 🌍 Auto-Suggestion for Cities */
cityInput.addEventListener("input", async () => {
  const query = cityInput.value.trim();
  if (query.length < 3) return;

  try {
    const response = await fetch(`https://wft-geo-db.p.rapidapi.com/v1/geo/cities?namePrefix=${query}&limit=5`, {
      headers: {
        "X-RapidAPI-Key": "b6a6e1e5b9msh5a05b62a8cba7a4p184b9ajsn9a3a726e60e0",
        "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com"
      }
    });
    const data = await response.json();
    citySuggestions.innerHTML = "";
    data.data.forEach(city => {
      const option = document.createElement("option");
      option.value = `${city.city}, ${city.countryCode}`;
      citySuggestions.appendChild(option);
    });
  } catch (error) {
    console.error("City fetch error:", error);
  }
});

/* ☁️ Search Event */
searchBtn.addEventListener("click", getWeather);
cityInput.addEventListener("keypress", e => {
  if (e.key === "Enter") getWeather();
});

/* ☀️ Fetch Weather */
function getWeather() {
  const city = cityInput.value.trim();
  if (!city) return alert("Please enter a city name");

  document.getElementById("weatherResult").innerHTML = "Loading...";

  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  fetch(currentUrl)
    .then(res => res.json())
    .then(data => {
      showCurrentWeather(data);
      return fetch(forecastUrl);
    })
    .then(res => res.json())
    .then(data => showForecast(data))
    .catch(() => {
      document.getElementById("weatherResult").innerHTML = "❌ City not found!";
    });
}

/* 🌤️ Display Current Weather */
function showCurrentWeather(data) {
  const condition = data.weather[0].main.toLowerCase();
  const resultDiv = document.getElementById("weatherResult");
  const currentTime = data.dt;
  const sunrise = data.sys.sunrise;
  const sunset = data.sys.sunset;

  setWeatherBackground(condition, sunrise, sunset, currentTime);
  setWeatherOverlay(condition);
  setSkycon(condition);

  resultDiv.innerHTML = `
    <div class="current-weather">
      <h2>${data.name}, ${data.sys.country}</h2>
      <canvas id="weatherIcon" width="128" height="128"></canvas>
      <p>${data.weather[0].description}</p>
      <p>🌡️ ${data.main.temp.toFixed(1)}°C | 💨 ${data.wind.speed} m/s</p>
      <div id="forecastContainer"></div>
    </div>
  `;
}

/* 📅 Forecast */
function showForecast(data) {
  const container = document.getElementById("forecastContainer");
  container.innerHTML = "";
  const daily = {};

  data.list.forEach(entry => {
    const date = entry.dt_txt.split(" ")[0];
    if (!daily[date] && Object.keys(daily).length < 5) daily[date] = entry;
  });

  for (const date in daily) {
    const f = daily[date];
    container.innerHTML += `
      <div class="forecast-item">
        <strong>${date}</strong>
        <img src="https://openweathermap.org/img/wn/${f.weather[0].icon}@2x.png" />
        <p>${f.weather[0].description}</p>
        <p>${f.main.temp.toFixed(1)}°C</p>
      </div>
    `;
  }
}

/* 🌈 Backgrounds */
function setWeatherBackground(condition, sunrise, sunset, currentTime) {
  const isNight = currentTime < sunrise || currentTime > sunset;
  let bg = "";

  if (condition.includes("rain"))
    bg = isNight ? "linear-gradient(135deg, #16222A, #3A6073)" : "linear-gradient(135deg, #667db6, #0082c8)";
  else if (condition.includes("snow"))
    bg = isNight ? "linear-gradient(135deg, #304352, #d7d2cc)" : "linear-gradient(135deg, #E0EAFC, #CFDEF3)";
  else if (condition.includes("clear"))
    bg = isNight ? "linear-gradient(135deg, #0f2027, #203a43, #2c5364)" : "linear-gradient(135deg, #56ccf2, #2f80ed)";
  else if (condition.includes("cloud"))
    bg = isNight ? "linear-gradient(135deg, #232526, #414345)" : "linear-gradient(135deg, #8ca6db, #b993d6)";
  else
    bg = "linear-gradient(135deg, #2b5876, #4e4376)";

  document.body.style.background = bg;
}

/* 🌧️ Overlay */
function setWeatherOverlay(condition) {
  const overlay = document.querySelector(".weather-overlay");
  overlay.style.display = "none";
  if (condition.includes("rain")) {
    overlay.style.backgroundImage = "url('https://i.imgur.com/U4zq5gG.png')";
    overlay.style.display = "block";
  } else if (condition.includes("snow")) {
    overlay.style.backgroundImage = "url('https://i.imgur.com/I2bFz5F.png')";
    overlay.style.display = "block";
  }
}

/* 🌤️ Animated Icons */
function setSkycon(condition) {
  const skycons = new Skycons({ color: "#00e5ff" });
  let icon = Skycons.CLEAR_DAY;
  if (condition.includes("rain")) icon = Skycons.RAIN;
  else if (condition.includes("cloud")) icon = Skycons.CLOUDY;
  else if (condition.includes("snow")) icon = Skycons.SNOW;
  else if (condition.includes("fog")) icon = Skycons.FOG;
  skycons.add("weatherIcon", icon);
  skycons.play();
}
