/* Точка входа: создаёт экземпляр главного класса игры. */

import { SudokuMain } from "./main.js";
import { initI18n } from "./i18n.js";

window.addEventListener("DOMContentLoaded", async () => {
    await initI18n();
    window.sudoku = new SudokuMain();
});