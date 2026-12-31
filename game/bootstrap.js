/* Точка входа: создаёт экземпляр главного класса игры. */

import { SudokuMain } from "./main.js";
import { initI18n } from "./i18n.js";
import { initThemes } from "./themes.js";

window.addEventListener("DOMContentLoaded", async () => {
    // Инициализируем локализацию и темы параллельно.
    // Каждая из них сама обрабатывает свои ошибки,
    // поэтому Promise.all не отклонится.
    
    await Promise.all([initI18n(), initThemes()]);
    window.sudoku = new SudokuMain();
});