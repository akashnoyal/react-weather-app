import { useState, useEffect, useRef } from "react";
import axios from "axios"

const API_KEY = "f0d1e2af99ad100e3957411934cdb67d";

function App() {

  const [city, setCity] = useState("");
  const [weather, setWeather] = useState("");
  const [temp, setTemp] = useState("");
  const [desc, setDesc] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef(null);

  function handleCity(evt) {
    const value = evt.target.value;
    setCity(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      axios.get(`https://api.openweathermap.org/geo/1.0/direct`, {
        params: {
          q: value,
          limit: 5,
          appid: API_KEY,
        }
      }).then(function (success) {
        setSuggestions(success.data)
        setShowSuggestions(true)
      }).catch(function (error) {
        console.log(error)
        setSuggestions([])
      })
    }, 300);
  }

  function selectCity(place) {
    const label = place.state
      ? `${place.name}, ${place.state}, ${place.country}`
      : `${place.name}, ${place.country}`;
    setCity(label)
    setShowSuggestions(false)
    setSuggestions([])
    getWeather(place.lat, place.lon)
  }

  function getWeather(lat, lon) {
    const weatherData = axios(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
    weatherData.then(function (success) {
      console.log(success.data)
      setWeather(success.data.weather[0].main)
      setDesc(success.data.weather[0].description)
      setTemp(success.data.main.temp)
    })
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-sm">

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 014-4 5 5 0 019.6-1.6A4.5 4.5 0 0119.5 17.5H6a3 3 0 01-3-2.5z" />
            </svg>
          </div>
          <h1 className="text-xl font-medium text-gray-900">Weather app</h1>
          <p className="text-sm text-gray-500 mt-1">Check conditions in any city</p>
        </div>

        <div className="space-y-3 mb-6">
          <div className="relative">
            <svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <input
              value={city}
              onChange={handleCity}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              type="text"
              placeholder="Enter city name"
              autoComplete="off"
              className="w-full border border-gray-300 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute z-20 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-md max-h-56 overflow-y-auto">
                {suggestions.map((place, idx) => (
                  <li
                    key={`${place.lat}-${place.lon}-${idx}`}
                    onClick={() => selectCity(place)}
                    className="px-3 py-2 text-sm hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <span className="font-medium text-gray-900">{place.name}</span>
                    <span className="text-gray-500">
                      {place.state ? `, ${place.state}` : ""}, {place.country}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-5 text-center mb-4">
          <p className="text-4xl font-medium text-gray-900">{temp ? `${temp}°C` : "--"}</p>
          <p className="text-sm text-gray-500 mt-1">{desc || "No data yet"}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-lg px-4 py-3">
            <p className="text-xs text-gray-500 mb-1">Condition</p>
            <p className="text-sm font-medium text-gray-900">{weather || "--"}</p>
          </div>
          <div className="bg-slate-50 rounded-lg px-4 py-3">
            <p className="text-xs text-gray-500 mb-1">Temperature</p>
            <p className="text-sm font-medium text-gray-900">{temp ? `${temp}°C` : "--"}</p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;