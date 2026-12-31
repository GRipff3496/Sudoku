/* Файл, отвечающий за переключение тем оформления.
Загружает манифест ./assets/styles/themes/index.json,
подключает нужный CSS-файл через <link id="theme-stylesheet">
и сохраняет выбор в localStorage. */

const MANIFEST_URL = "../assets/styles/themes/index.json";
const STORAGE_KEY = "sudoku_theme";

let themes = [];              // [{ id, nameKey }]
let defaultTheme = "light";
let currentTheme = "light";
let linkEl = null;

function pickTheme() {
    // Выбор темы: сохранённая → по умолчанию.

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && themes.some(t => t.id === saved)) return saved;
    } catch (e) {}
    return defaultTheme;
}

async function loadManifest() {
    // Загружает список доступных тем.

    const res = await fetch(MANIFEST_URL);
    if (!res.ok) throw new Error("Не удалось загрузить манифест тем");
    const data = await res.json();
    themes = Array.isArray(data.themes) ? data.themes : [];
    defaultTheme = data.default && themes.some(t => t.id === data.default)
        ? data.default
        : (themes[0]?.id ?? "light");
    return themes;
}

function applyThemeToDOM(id) {
    // Меняет href у <link id="theme-stylesheet">.
    // Путь от корня документа — href в <link> резолвится
    // относительно URL страницы, а не модуля.

    if (!linkEl) {
        linkEl = document.getElementById("theme-stylesheet");
    }
    if (!linkEl) return;
    const href = `assets/styles/themes/${id}.css`;
    if (linkEl.getAttribute("href") !== href) {
        linkEl.setAttribute("href", href);
    }
}

export async function initThemes() {
    // Инициализация: загружает манифест, выбирает и применяет тему.
    // Не бросает исключение наружу — при ошибке остаётся тема по умолчанию
    // (light.css уже подключён в index.html).

    try {
        await loadManifest();
        currentTheme = pickTheme();
        applyThemeToDOM(currentTheme);
    } catch (e) {
        console.warn("Темы не загружены, используется тема по умолчанию:", e);
        currentTheme = "light";
    }
    return currentTheme;
}

export function setTheme(id) {
    // Смена темы "на лету".

    if (!themes.some(t => t.id === id)) return currentTheme;
    currentTheme = id;
    applyThemeToDOM(id);
    try { localStorage.setItem(STORAGE_KEY, id); } catch (e) {}
    return currentTheme;
}

export function getTheme() {
    return currentTheme;
}

export function getThemes() {
    // Возвращает список доступных тем [{ id, nameKey }].
    // Используется для построения выпадающего списка в меню.

    return themes.slice();
}