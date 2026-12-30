/* Файл-посредник между игроком и ядром игры, 
позволяющий игроку взаимодействовать с игрой
Передаёт команды игрока в audio.js, core.js, render.js, sdk.js
и возвращает результаты их работы игроку. */

import * as audio from "/game/audio.js";
import * as main from "/game/core.js";
import * as render from "/game/render.js";
import * as sdk from "/game/sdk.js";


class SudokuMain{
    // Главный класс игры.
    // Является посредником между ядром, игроком
    // и другими модулями игры.

    constructor(){
        // Инициализирует параметры и методы для работы с модулями
        // и взаимодействия с игроком.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    startGame(){
        // Метод, передающий ядру команду запустить игру.
        // Срабатывает при нажатии кнопки старта игры
        // со стороны игрока.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    selectNumber(){
        // Метод, выбирающий цифру, на кнопку которой
        // нажал игрок. Нужен для получения данных для хода.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    selectCell(){
        // Метод, выбирающий клетку поля, на которую
        // нажал игрок. Нужен для получения данных для хода.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    makeAMove(){
        // Метод, совершающий ход выбранной цифрой
        // на выбранную клетку поля.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    getAClue(){
        // Метод, вызывающий подсказку по команде игрока.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    selectMenu(){
        // Метод, открывающий главное меню,
        // если игрок нажимает кнопку меню.

        throw new TypeError("myMethod() must be implemented by subclass");
    }
    
    selectContinue(){
        // Метод, закрывающий меню.
        // Продолжает игру по команде игрока.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    selectEnd(){
        // Метод, передающий команду о принудительном 
        // завершении игры по команде игрока.

        throw new TypeError("myMethod() must be implemented by subclass");
    }
}

export { SudokuMain }