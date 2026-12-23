/**
 * Модуль отрисовки интерфейса.
 * Отвечает за состояния: загрузка, ошибка, результаты, история.
 */
const UI = (() => {
  const els = {
    searchForm: document.getElementById("search-form"),
    cityInput: document.getElementById("city-input"),
    searchBtn: document.getElementById("search-btn"),
    geoBtn: document.getElementById("geo-btn"),
    searchHint: document.getElementById("search-hint"),
    historySection: document.getElementById("history-section"),
    historyList: document.getElementById("history-list"),
    loading: document.getElementById("loading"),
    errorBox: document.getElementById("error-box"),
    errorText: document.getElementById("error-text"),
    retryBtn: document.getElementById("retry-btn"),
    result: document.getElementById("weather-result"),
    cityTitle: document.getElementById("city-title"),
    currentIcon: document.getElementById("current-icon"),
    currentTemp: document.getElementById("current-temp"),
    currentDesc: document.getElementById("current-desc"),
    currentHumidity: document.getElementById("current-humidity"),
    currentWind: document.getElementById("current-wind"),
    currentFeels: document.getElementById("current-feels"),
    forecastList: document.getElementById("forecast-list"),
  };

  function setLoading(isLoading) {
    els.loading.hidden = !isLoading;
    els.searchBtn.disabled = isLoading;
    els.geoBtn.disabled = isLoading;
    if (isLoading) {
      els.errorBox.hidden = true;
      els.result.hidden = true;
      els.historySection.style.opacity = "0.5";
    } else {
      els.historySection.style.opacity = "";
    }
  }

function showError(message) {
  const text = (message && String(message).trim()) || "Произошла ошибка. Попробуйте ещё раз.";
  els.errorText.textContent = text;
  els.errorBox.hidden = false;
  els.result.hidden = true;
  // на случай, если errorText не найден — пишем в сам блок
  if (!els.errorText) {
    els.errorBox.textContent = text;
  }
}

  function clearError() {
    els.errorBox.hidden = true;
  }

  function showHint(message) {
    els.searchHint.textContent = message || "";
  }

  function renderHistory(history, onSelect) {
    if (!history || history.length === 0) {
      els.historySection.hidden = true;
      return;
    }
    els.historySection.hidden = false;
    els.historyList.innerHTML = "";
    history.forEach((city) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "history-chip";
      chip.textContent = city.country
        ? `${city.name}, ${city.country}`
        : city.name;
      chip.addEventListener("click", () => onSelect(city));
      els.historyList.appendChild(chip);
    });
  }

  function formatDayLabel(dateStr, index) {
    const date = new Date(dateStr);
    const days = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
    if (index === 0) return "Сегодня";
    if (index === 1) return "Завтра";
    return `${days[date.getDay()]}, ${date
      .getDate()
      .toString()
      .padStart(2, "0")}.${(date.getMonth() + 1)
      .toString()
      .padStart(2, "0")}`;
  }

  function renderWeather(city, data) {
    clearError();
    els.result.hidden = false;

    const titleParts = [city.name];
    if (city.admin1) titleParts.push(city.admin1);
    if (city.country) titleParts.push(city.country);
    els.cityTitle.textContent = titleParts.join(", ");

    // Текущая погода
    const current = data.current;
    const code = current.weather_code;
    els.currentIcon.textContent = WeatherApi.iconForCode(code);
    els.currentTemp.textContent = `${Math.round(current.temperature_2m)}°C`;
    els.currentDesc.textContent = WeatherApi.describeWeatherCode(code);
    els.currentHumidity.textContent = `${current.relative_humidity_2m}%`;
    els.currentWind.textContent = `${Math.round(current.wind_speed_10m)} км/ч`;
    els.currentFeels.textContent = `${Math.round(
      current.apparent_temperature
    )}°C`;

    // Прогноз (пропускаем сегодняшний день — берём 5 следующих)
    const daily = data.daily;
    els.forecastList.innerHTML = "";
    const start = 1;
    for (let i = start; i < start + 5 && i < daily.time.length; i++) {
      const card = document.createElement("div");
      card.className = "forecast-card";
      const dayCode = daily.weather_code[i];
      card.innerHTML = `
        <div class="forecast-day">${formatDayLabel(daily.time[i], i - start)}</div>
        <div class="forecast-icon">${WeatherApi.iconForCode(dayCode)}</div>
        <div class="forecast-temps">
          <span>${Math.round(daily.temperature_2m_max[i])}°</span>
          <span class="min"> / ${Math.round(daily.temperature_2m_min[i])}°</span>
        </div>
        <div class="forecast-desc">${WeatherApi.describeWeatherCode(dayCode)}</div>
      `;
      els.forecastList.appendChild(card);
    }
  }

  return {
    els,
    setLoading,
    showError,
    clearError,
    showHint,
    renderHistory,
    renderWeather,
  };
})();