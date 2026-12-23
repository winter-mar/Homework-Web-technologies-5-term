/**
 * Модуль работы с LocalStorage.
 * Хранит историю последних 5 выбранных городов.
 */
const Storage = (() => {
  const KEY = "weather_cities_history";
  const MAX_ITEMS = 5;

  function getHistory() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_ITEMS)));
    } catch {
      // LocalStorage может быть недоступен (приватный режим) — молча игнорируем
    }
  }

  /**
   * Добавляет город в начало истории, убирает дубликаты, ограничивает 5 элементами.
   * @param {{name: string, country: string, latitude: number, longitude: number}} city
   */
  function addCity(city) {
    if (!city || !city.name) return getHistory();
    const list = getHistory().filter(
      (c) =>
        !(
          c.name.toLowerCase() === city.name.toLowerCase() &&
          Math.abs(c.latitude - city.latitude) < 0.01 &&
          Math.abs(c.longitude - city.longitude) < 0.01
        )
    );
    list.unshift(city);
    const trimmed = list.slice(0, MAX_ITEMS);
    saveHistory(trimmed);
    return trimmed;
  }

  return { getHistory, addCity };
})();