/* Файл, отвечающий за локализацию игры.
Загружает JSON-словари из ./assets/lang/
и предоставляет функцию t(key, vars) для получения строк. */

const SUPPORTED = ["ru_RU", "en_US"];
const DEFAULT_LOCALE = "ru_RU";
const STORAGE_KEY = "sudoku_lang";

let currentLocale = DEFAULT_LOCALE;
let messages = {};

function pickLocale() {
    // Выбор языка: сохранённый → язык браузера → по умолчанию.

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (e) {}

    const nav = (navigator.language || "").toLowerCase();
    if (nav.startsWith("ru")) return "ru_RU";
    if (nav.startsWith("en")) return "en_US";
    return DEFAULT_LOCALE;
}

async function loadLocale(lang) {
    // Загружает JSON-словарь для указанного языка.

    if (!SUPPORTED.includes(lang)) lang = DEFAULT_LOCALE;
    const res = await fetch(`../assets/lang/${lang}.json`);
    if (!res.ok) throw new Error(`Не удалось загрузить локаль ${lang}`);
    messages = await res.json();
    currentLocale = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    return lang;
}

export async function initI18n() {
    // Инициализация: выбирает и загружает язык.
    // Вызывается один раз при старте игры.

    const lang = pickLocale();
    await loadLocale(lang);
    return lang;
}

export async function setLocale(lang) {
    // Смена языка "на лету".

    await loadLocale(lang);
    return currentLocale;
}

export function getLocale() {
    // Получение текущего языка.

    return currentLocale;
}

export function t(key, vars = {}) {
    // Возвращает строку по ключу с подстановкой {переменных}.

    let str = messages[key];
    if (str == null) {
        console.warn(`i18n: нет ключа "${key}" для ${currentLocale}`);
        return key;
    }
    for (const [k, v] of Object.entries(vars)) {
        str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
}