/* Файл ядра игры. Является мозгом и памятью игры
Выполняет основные функции игры, такие как:
1. Создание игрового поля
2. Обработку действий игрока
3. Обновление данных игры
4. Расчёты и вычисления
И т.д и т.п. */

import * as audio from "/game/audio.js";
import * as main from "/game/main.js";
import * as render from "/game/render.js";


class SudokuCore{
    // Класс ядра игры.
    // Отвечает за методы для работы игры,
    // обработку и сохранение данных игры.

    constructor(){
        // Конструктор класса, инициализирующий
        // методы и параметры для работы ядра игры.

        const NUMBER_TAGS = ["game", "player", null];

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    gameGenerate(){
        // Метод, создающий игровое поле на основе вводных данных.
        // Индексирует клетки и поля (9х9), запоминает состояния полей,
        // создаёт верное решение, сохраняя его в локальной памяти,
        // и фиксирует все данные там же.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    solutionGenerate(){
        // Метод, генерирующий и сохраняющий правильное решение
        // в локальную память игры.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    removeNumbers(){
        // Метод, убирающий случайные цифра в случайных клетках полей.
        // Так же помечает, оставшиеся цифры тегом `game`.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    setErrorsCount(){
        // Метод, выставляющий максимально число ошибок игрока в игре.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    placeNumber(){
        // Метод, выставляющий цифру на клетку, выбранную игроком.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    checkNumber(){
        // Метод проверяющий цифру на уникальность.
        // Проверяет внутри поля и на осях X и Y.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    startClue(){
        // Метод, запускающий подсказку на поле.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    update(){
        // Метод, обновляющий данные ядра (игры, а не кадры).

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    endGame(){
        // Метод, заверщающий игру.
        // Условия завершения:
        // 1. Все поля 9х9 заполены;
        // 2. Исчерпан лимит ошибок;
        // Может завершить игру принудительно по команде игрока.

        throw new TypeError("myMethod() must be implemented by subclass");
    }
}

export { SudokuCore };