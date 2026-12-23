/**
 * Слой работы с внешним API Open-Meteo.
 * Геокодинг: https://geocoding-api.open-meteo.com/v1/search
 * Прогноз:   https://api.open-meteo.com/v1/forecast
 */
const WeatherApi = (() => {
  const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
  const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
  const TIMEOUT_MS = 10000;

  /**
   * Fetch с таймаутом через AbortController.
   */
  async function fetchWithTimeout(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Поиск города по названию.
   * @param {string} query
   * @returns {Promise<Array>} список городов
   */
  async function searchCity(query) {
    const url = `${GEO_URL}?name=${encodeURIComponent(
      query
    )}&count=5&language=ru&format=json`;
    const data = await fetchWithTimeout(url);
    if (!data.results || data.results.length === 0) {
      return [];
    }
    return data.results.map((r) => ({
      name: r.name,
      country: r.country || "",
      admin1: r.admin1 || "",
      latitude: r.latitude,
      longitude: r.longitude,
    }));
  }

  /**
   * Получение текущей погоды и прогноза на 5 дней.
   * @param {number} latitude
   * @param {number} longitude
   */
  async function getWeather(latitude, longitude) {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min",
      timezone: "auto",
      forecast_days: "6", // сегодня + 5 дней
    });
    const url = `${FORECAST_URL}?${params.toString()}`;
    return await fetchWithTimeout(url);
  }

  /**
   * Описание погодного кода WMO (Open-Meteo).
   */
  function describeWeatherCode(code) {
    const map = {
      0: "Ясно",
      1: "Преимущественно ясно",
      2: "Переменная облачность",
      3: "Пасмурно",
      45: "Туман",
      48: "Осаждающийся туман",
      51: "Слабая морось",
      53: "Морось",
      55: "Сильная морось",
      56: "Ледяная морось",
      57: "Сильная ледяная морось",
      61: "Слабый дождь",
      63: "Дождь",
      65: "Сильный дождь",
      66: "Ледяной дождь",
      67: "Сильный ледяной дождь",
      71: "Слабый снег",
      73: "Снег",
      75: "Сильный снег",
      77: "Снежные зёрна",
      80: "Слабый ливень",
      81: "Ливень",
      82: "Сильный ливень",
      85: "Снежный ливень",
      86: "Сильный снежный ливень",
      95: "Гроза",
      96: "Гроза с градом",
      99: "Сильная гроза с градом",
    };
    return map[code] || "Неизвестно";
  }

  /**
   * Эмодзи-иконка по коду погоды.
   */
  function iconForCode(code) {
    if (code === 0) return "☀️";
    if (code === 1 || code === 2) return "⛅";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 57) return "🌦️";
    if (code >= 61 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌧️";
    if (code >= 85 && code <= 86) return "🌨️";
    if (code >= 95) return "⛈️";
    return "🌡️";
  }

  return {
    searchCity,
    getWeather,
    describeWeatherCode,
    iconForCode,
  };
})();