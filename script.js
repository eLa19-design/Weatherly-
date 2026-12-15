
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusMessage = document.getElementById("statusMessage");
const forecastList = document.getElementById("forecastList");
const unitBtn = document.getElementById("unitBtn");

let currentUnit = "celsius";
let currentCity = "Dhaka";

// Weather Information
function getWeatherInfo(code) {
    const weatherTypes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm & Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weatherTypes[code] || ["Unknown Weather", "🌍"];
}

// Temperature Conversion
function convertTemp(value) {
    if (currentUnit === "fahrenheit") {
        return (value * 9 / 5) + 32;
    }

    return value;
}

// Temperature Format
function formatTemp(value) {
    const unit = currentUnit === "celsius" ? "C" : "F";

    return Math.round(convertTemp(value)) + "°" + unit;
}

// Date Format
function formatDate(dateString) {
    const date = new Date(dateString + "T12:00:00");

    return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric"
    });
}

// Search City
async function searchCity(city) {

    if (!city.trim()) {
        statusMessage.textContent = "Please enter a city name.";
        return;
    }

    statusMessage.textContent = "Searching weather...";

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        const geoURL =
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) +
            "&count=1&language=en&format=json";

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Could not search for the city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another name.");
        }

        const location = geoData.results[0];

        currentCity = location.name;

        await getWeather(
            location.latitude,
            location.longitude,
            location.name,
            location.country
        );

        statusMessage.textContent = "";

    } catch (error) {

        statusMessage.textContent =
            error.message || "Something went wrong.";

        forecastList.innerHTML = "";

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}

// Get Weather Data
async function getWeather(latitude, longitude, city, country) {

    const weatherURL =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}` +
        `&longitude=${longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,` +
        `is_day,weather_code,wind_speed_10m,surface_pressure,cloud_cover` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
        `&temperature_unit=celsius` +
        `&wind_speed_unit=kmh` +
        `&timezone=auto&forecast_days=5`;

    const response = await fetch(weatherURL);

    if (!response.ok) {
        throw new Error("Weather data is unavailable.");
    }

    const data = await response.json();

    displayCurrentWeather(data, city, country);
    displayForecast(data);
}

// Display Current Weather
function displayCurrentWeather(data, city, country) {

    const current = data.current;

    const weather = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent = city;

    document.getElementById("countryName").textContent =
        country || "";

    document.getElementById("currentDate").textContent =
        formatDate(current.time.slice(0, 10));

    document.getElementById("weatherIcon").textContent =
        weather[1];

    document.getElementById("temperature").textContent =
        formatTemp(current.temperature_2m);

    document.getElementById("weatherDescription").textContent =
        weather[0];

    document.getElementById("feelsLike").textContent =
        "Feels like " + formatTemp(current.apparent_temperature);

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("windSpeed").textContent =
        current.wind_speed_10m + " km/h";

    document.getElementById("pressure").textContent =
        Math.round(current.surface_pressure) + " hPa";

    document.getElementById("cloudCover").textContent =
        current.cloud_cover + "%";
}

// Display 5-Day Forecast
function displayForecast(data) {

    const daily = data.daily;

    forecastList.innerHTML = "";

    daily.time.forEach((date, index) => {

        const weather = getWeatherInfo(
            daily.weather_code[index]
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        const dayName = index === 0
            ? "Today"
            : formatDate(date);

        const day = document.createElement("h4");
        day.textContent = dayName;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = weather[1];

        const description = document.createElement("p");
        description.textContent = weather[0];

        const maxTemp = document.createElement("p");
        maxTemp.textContent =
            formatTemp(daily.temperature_2m_max[index]);

        const minTemp = document.createElement("p");
        minTemp.className = "min-temp";
        minTemp.textContent =
            formatTemp(daily.temperature_2m_min[index]);

        card.append(
            day,
            icon,
            description,
            maxTemp,
            minTemp
        );

        forecastList.appendChild(card);
    });
}

// Search Button
searchBtn.addEventListener("click", function() {
    searchCity(cityInput.value);
});

// Enter Key Search
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchCity(cityInput.value);
    }
});

// Celsius and Fahrenheit Switch
unitBtn.addEventListener("click", function() {

    currentUnit =
        currentUnit === "celsius" ? "fahrenheit" : "celsius";

    unitBtn.textContent =
        currentUnit === "celsius"
            ? "Switch to °F"
            : "Switch to °C";

    searchCity(currentCity);
});

// Load Default Weather
searchCity("Dhaka");
