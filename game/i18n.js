/* Файл, отвечающий за локализацию игры.
Загружает манифест ./assets/lang/index.json,
подгружает выбранный словарь и предоставляет t(key, vars). */

const MANIFEST_URL = "../assets/lang/index.json";
const STORAGE_KEY = "sudoku_lang";

let locales = [];             // [{ code, name }]
let defaultLocale = "ru_RU";
let currentLocale = "ru_RU";
let messages = {};

function pickLocale() {
    // Выбор языка: сохранённый → язык браузера → по умолчанию.

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && locales.some(l => l.code === saved)) return saved;
    } catch (e) {}

    const nav = (navigator.language || "").toLowerCase();
    for (const l of locales) {
        const code = l.code.toLowerCase();
        if (nav === code || nav.startsWith(code.slice(0, 2))) return l.code;
    }
    return defaultLocale;
}

async function loadManifest() {
    // Загружает список доступных локалей.

    const res = await fetch(MANIFEST_URL);
    if (!res.ok) throw new Error("Не удалось загрузить манифест локалей");
    const data = await res.json();
    locales = Array.isArray(data.locales) ? data.locales : [];
    defaultLocale = data.default && locales.some(l => l.code === data.default)
        ? data.default
        : (locales[0]?.code ?? "ru_RU");
    return locales;
}

async function loadLocale(lang) {
    // Загружает JSON-словарь для указанного языка.

    if (!locales.some(l => l.code === lang)) lang = defaultLocale;
    const res = await fetch(`../assets/lang/${lang}.json`);
    if (!res.ok) throw new Error(`Не удалось загрузить локаль ${lang}`);
    messages = await res.json();
    currentLocale = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    return lang;
}

export async function initI18n() {
    // Инициализация: загружает манифест, выбирает и загружает язык.
    // Вызывается один раз при старте игры.

    await loadManifest();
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
    return currentLocale;
}

export function getLocales() {
    // Возвращает список доступных локалей [{ code, name }].
    // Используется для построения выпадающего списка в меню.

    return locales.slice();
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