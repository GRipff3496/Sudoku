/* Точка входа: создаёт экземпляр главного класса игры. */

import { SudokuMain } from "./main.js";

window.addEventListener("DOMContentLoaded", () => {
    window.sudoku = new SudokuMain();
});