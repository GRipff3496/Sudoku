/* Файл, который отрисовывает всю графику в игре.
Обладает всеми методами для отрисовки:
фона, поля, цифр и визуальных эффектов. */

import * as core from "/game/core.js";
import * as main from "/game/main.js";


class SudokuRender{
    // Класс визуального движка игры.
    // Предназначен для рендера визуала игры
    // и содержит все нужные для этого методы.

    constructor(){
        // Инициализирует методы и параметры
        // для работы с визуалом игры.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    renderBackground(){
        // Метод для рендера заднего плана игры.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    renderButtons(){
        // Метод для рендера кнопок:
        // Меню, Цифры, Подсказка и др.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    renderEffects(){
        // Метод для рендера визуальных эффектов.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    renderField(){
        // Метод для рендера полей игры.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    renderNumbers(){
        // Метод для рендера цифр внутри клеток полей.

        throw new TypeError("myMethod() must be implemented by subclass");
    }
}

export { SudokuRender }