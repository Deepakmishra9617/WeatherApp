import WeatherBackground from "./Components/WeatherBackground";
import { useEffect, useState } from "react";
import {
  convertTemperature,
  getHumidityValue,
  getWindDirection,
  getVisibilityValue,
} from "./Helper";
import { HumidityIcon, VisibilityIcon, WindIcon } from "./Icon";

const App = () => {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState("");
  const [suggestion, setSuggestion] = useState([]);
  const [unit, setUnit] = useState("C");
  const [error, setError] = useState("");

  const API_KEY = "8769800703641a4180873c9a6e1f8099";

  useEffect(() => {
    if (city.trim().length >= 3 && !weather) {
      const timer = setTimeout(() => fetchSuggestions(city), 500);
      return () => clearTimeout(timer);
    }
    setSuggestion([]);
  }, [city, weather]);

  const fetchSuggestions = async (query) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
      );
      res.ok ? setSuggestion(await res.json()) : setSuggestion([]);
    } catch {
      setSuggestion([]);
    }
  };

  const fetchWeatherData = async (url, name = "") => {
    setError("");
    setWeather(null);

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("City not found");
      }
      const data = await response.json();
      setWeather(data);
      setCity(name || data.name);
      setSuggestion([]);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city.trim()) {
      return setError("Please enter a valid city name");
    }
    await fetchWeatherData(
      `https://api.openweathermap.org/data/2.5/weather?q=${city.trim()}&appid=${API_KEY}&units=metric`
    );
  };

  const getWeatherCondition = () =>
    weather && {
      main: weather.weather[0].main,
      isDay:
        Date.now() / 1000 > weather.sys.sunrise &&
        Date.now() / 1000 < weather.sys.sunset,
    };

  return (
    <div className="min-h-screen">
      <WeatherBackground condition={getWeatherCondition()} />

      <div className="flex items-center justify-center p-6 min-h-screen">
        <div className="bg-transparent backdrop-blur-md rounded-xl shadow-2xl p-8 max-w-md text-white w-full border border-white/30 relative z-10">
          <h1 className="text-4xl font-extrabold text-center mb-6">
            Weather App
          </h1>

          {!weather ? (
            <form onSubmit={handleSearch} className="flex flex-col relative">
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter City (min 3 letters)"
                className="mb-4 p-3 rounded border border-white bg-transparent text-white placeholder-white"
              />

              <button
                type="submit"
                className="bg-purple-700 hover:bg-blue-700 py-2 rounded"
              >
                Get Weather
              </button>

              {error && <p className="text-red-400 mt-2">{error}</p>}
            </form>
          ) : (
            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setWeather(null);
                  setCity("");
                }}
                className="mb-4 bg-purple-900 hover:bg-blue-700 py-1 px-3 rounded"
              >
                New Search
              </button>

              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold">{weather.name}</h2>
                <button
                  onClick={() => setUnit((u) => (u === "C" ? "F" : "C"))}
                  className="bg-blue-700 px-3 py-1 rounded"
                >
                  °{unit}
                </button>
              </div>

              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
                className="mx-auto my-4"
              />

              <p className="text-4xl">
                {convertTemperature(weather.main.temp, unit)}°{unit}
              </p>

              <p className="capitalize">
                {weather.weather[0].description}
              </p>

              <div className="flex justify-around mt-6">
                <div className="flex flex-col items-center">
                  <HumidityIcon />
                  <p>Humidity</p>
                  <p>
                    {weather.main.humidity}% (
                    {getHumidityValue(weather.main.humidity)})
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <WindIcon />
                  <p>Wind</p>
                  <p>
                    {weather.wind.speed} m/s (
                    {getWindDirection(weather.wind.deg)})
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <VisibilityIcon />
                  <p>Visibility</p>
                  <p>{getVisibilityValue(weather.visibility)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
