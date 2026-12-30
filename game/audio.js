/* Файл, который отвечает за работу аудио во всей игре.
Обладает всеми методами для работы с:
музыкой, звуковыми эффектами и параметрами звуков. */

import * as core from "/game/core.js";
import * as main from "/game/main.js";


class SudokuAudio{
    // Класс аудиодвижка игры.
    // Предназначен для работы с аудио
    // и содержит все методы для работы со звуком.

    constructor(){
        // Инициализирует методы и параметры
        // для работы с аудиофайлами игры.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    getAudio(){
        // Метод, получающий аудиофайл 
        // для последующей работы.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    playAudio(){
        // Метод, проигрывающий аудиофайл 
        // типа `sound_effect` или `music`.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    getVolume(){
        // Метод, получающий громкость аудио
        // типа `sound_effect` или `music`.

        throw new TypeError("myMethod() must be implemented by subclass");
    }

    setVolume(){
        // Метод, устанавливающий громкость аудио 
        // типа `sound_effect` или `music`.

        throw new TypeError("myMethod() must be implemented by subclass");
    }
}

export { SudokuAudio }