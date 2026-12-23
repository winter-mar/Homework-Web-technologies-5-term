/**
 * Основная логика приложения: связывание UI, API и Storage.
 */
(() => {
  let lastRequest = null; // для повтора при ошибке

  /**
   * Загрузка погоды для города.
   * @param {{name, country, admin1, latitude, longitude}} city
   */
  async function loadWeather(city) {
    lastRequest = () => loadWeather(city);
    UI.clearError();
    UI.setLoading(true);
    UI.showHint("");
    try {
      const data = await WeatherApi.getWeather(city.latitude, city.longitude);
      UI.renderWeather(city, data);
      const history = Storage.addCity(city);
      UI.renderHistory(history, loadWeather);
    } catch (err) {
    console.error("Ошибка загрузки погоды:", err);
    const message =
        err.name === "AbortError"
        ? "Сервис не отвечает. Превышено время ожидания (10 с)."
        : `Не удалось получить данные о погоде: ${err.message || "неизвестная ошибка"}. Проверьте подключение к интернету.`;
    UI.showError(message);
    } finally {
      UI.setLoading(false);
    }
  }

  /**
   * Поиск города по названию.
   */
  async function handleSearch(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      UI.showHint("Введите название города.");
      return;
    }
    UI.clearError();
    UI.showHint("");
    UI.setLoading(true);
    lastRequest = () => handleSearch(trimmed);
    try {
      const cities = await WeatherApi.searchCity(trimmed);
      UI.setLoading(false);
      if (cities.length === 0) {
        UI.showError(`Город «${trimmed}» не найден. Попробуйте другое название.`);
        return;
      }
      // Берём первый (наиболее релевантный) результат
      await loadWeather(cities[0]);
    } catch (err) {
    console.error("Ошибка поиска города:", err);
    UI.setLoading(false);
    UI.showError(
        `Не удалось выполнить поиск: ${err.message || "неизвестная ошибка"}. Проверьте подключение к интернету.`
    );
    }
  }

  /**
   * Определение местоположения пользователя (дополнительное задание).
   */
  function handleGeolocation() {
    if (!("geolocation" in navigator)) {
      UI.showHint("Геолокация не поддерживается вашим браузером.");
      return;
    }
    UI.showHint("");
    UI.setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const city = {
          name: "Моё местоположение",
          country: "",
          admin1: "",
          latitude,
          longitude,
        };
        await loadWeather(city);
      },
      (error) => {
        UI.setLoading(false);
        let msg = "Не удалось определить местоположение.";
        if (error.code === error.PERMISSION_DENIED) {
          msg = "Доступ к геолокации запрещён пользователем.";
        } else if (error.code === error.TIMEOUT) {
          msg = "Превышено время ожидания определения местоположения.";
        }
        UI.showHint(msg);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  // Обработчики событий
  UI.els.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleSearch(UI.els.cityInput.value);
  });

  UI.els.geoBtn.addEventListener("click", handleGeolocation);

  UI.els.retryBtn.addEventListener("click", () => {
    if (lastRequest) lastRequest();
  });

  // Инициализация: отрисовка истории
  UI.renderHistory(Storage.getHistory(), loadWeather);
})();