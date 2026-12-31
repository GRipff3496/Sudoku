/* Файл-посредник между игроком и ядром игры, 
позволяющий игроку взаимодействовать с игрой
Передаёт команды игрока в audio.js, core.js, render.js, sdk.js
и возвращает результаты их работы игроку. */

import { SudokuCore } from "./core.js";
import { SudokuAudio } from "./audio.js";
import { SudokuRender } from "./render.js";
import { SudokuSDK } from "./sdk.js";
import { setLocale } from "./i18n.js";
import { setTheme, getTheme } from "./themes.js";

// Сколько миллисекунд держать ошибочную цифру перед автоочисткой
const ERROR_CLEAR_DELAY_MS = 3000;

// Допустимые значения сложности
const DIFFICULTIES = ["easy", "medium", "hard"];
const DIFFICULTY_STORAGE_KEY = "sudoku_difficulty";


class SudokuMain{
    // Главный класс игры.
    // Является посредником между ядром, игроком
    // и другими модулями игры.

    constructor(){
        // Инициализирует параметры и методы для работы с модулями
        // и взаимодействия с игроком.

        this.core = new SudokuCore();
        this.audio = new SudokuAudio();
        this.render = new SudokuRender(this);
        this.sdk = new SudokuSDK();

        this.isMenuOpen = false;

        // Таймеры автоочистки ошибочных цифр: index → timeoutId
        this._errorTimers = new Map();

        // Выбранная сложность (сохраняется между сессиями).
        // Применяется при старте следующей новой игры.
        this.difficulty = "medium";
        try {
            const savedDiff = localStorage.getItem(DIFFICULTY_STORAGE_KEY);
            if (DIFFICULTIES.includes(savedDiff)) {
                this.difficulty = savedDiff;
            }
        } catch (e) {}

        // Инициализация DOM и восстановление сохранённой игры
        this.render.init();
        const restored = this.core.load();
        if (restored && this.core.isPlaying && !this.core.isOver) {
            this.render.fullRender();
        } else {
            this.core.clearSave();
            this.render.fullRender();
        }

        // Запуск тика таймера
        this._lastTick = 0;
        this._tick = this._tick.bind(this);
        requestAnimationFrame(this._tick);
    }

    _tick(ts) {
        // Метод, отвечающий за тики.

        const dt = ts - this._lastTick;
        this._lastTick = ts;
        this.core.update(dt);
        this.render.updateTimer();
        requestAnimationFrame(this._tick);
    }

    // ---------- Команды игрока ----------

    startGame(difficulty = this.difficulty){
        // Метод, передающий ядру команду запустить игру.
        // Срабатывает при нажатии кнопки старта игры
        // со стороны игрока.

        // Применяем переданную сложность и запоминаем её
        if (DIFFICULTIES.includes(difficulty)) {
            this.difficulty = difficulty;
            try { localStorage.setItem(DIFFICULTY_STORAGE_KEY, difficulty); } catch (e) {}
        }

        this._clearAllErrorTimers();
        this.core.clearSave();
        this.core.gameGenerate(this.difficulty);
        this.render.fullRender();
        this.audio.playAudio("start");
        this._hideEndOverlay();
    }

    restartGame() {
        // Метод, перезапускающий игру.

        this.startGame(this.difficulty);
    }

    setDifficulty(diff){
        // Метод, устанавливающий выбранную сложность.
        // Применяется при следующей новой игре.
        // Вызывается из render при переключении радио-кнопок в меню.

        if (!DIFFICULTIES.includes(diff)) return;
        this.difficulty = diff;
        try { localStorage.setItem(DIFFICULTY_STORAGE_KEY, diff); } catch (e) {}
        this.render.syncDifficultyUI();
    }

    setTheme(id){
        // Метод, переключающий тему "на лету".
        // Вызывается из render при выборе темы в меню.

        setTheme(id);
        this.render.syncThemeUI();
    }

    async setLanguage(lang){
        // Метод, переключающий язык "на лету".
        // Вызывается из render при выборе языка в меню.

        await setLocale(lang);
        this.render.applyI18nToDOM();
        this.render.syncLanguageUI();
        this.render.syncThemeUI();
        this.render.fullRender();
    }

    selectNumber(num){
        // Метод, выбирающий цифру, на кнопку которой
        // нажал игрок. Нужен для получения данных для хода.

        this.core.selectNumber(num);
        this.render.renderButtons();
        this.audio.playAudio("click");
    }

    selectCell(index){
        // Метод, выбирающий клетку поля, на которую
        // нажал игрок. Нужен для получения данных для хода.

        const ok = this.core.selectCell(index);
        this.render.fullRender();
        if (ok) this.audio.playAudio("click");
    }

    makeAMove(){
        // Метод, совершающий ход выбранной цифрой
        // на выбранную клетку поля.

        const res = this.core.placeNumber();
        this.render.fullRender();
        if (res.ok) {
            if (res.error) {
                this.audio.playAudio("error");
                this.render.flashError(res.index);
                // Запускаем автоочистку ошибочной цифры
                this._scheduleErrorClear(res.index);
            } else if (res.win) {
                this.audio.playAudio("win");
                this._showEndOverlay("end.win.title", "end.win.message");
            } else {
                this.audio.playAudio("place");
                // Успешный ход — снять возможный таймер ошибки в этой клетке
                this._cancelErrorTimer(res.index);
            }
        } else if (res.reason === "max_errors") {
            this.audio.playAudio("lose");
            this._showEndOverlay("end.lose.title", "end.lose.message");
        }
    }

    getAClue(){
        // Метод, вызывающий подсказку по команде игрока.

        const res = this.core.startClue();
        this.render.fullRender();
        if (res.ok) {
            this._cancelErrorTimer(res.index);
            this.audio.playAudio("clue");
            this.render.flashClue(res.index);
            if (res.win) {
                this.audio.playAudio("win");
                this._showEndOverlay("end.win.title", "end.win.message");
            }
        } else if (res.reason === "no_clues") {
            this.audio.playAudio("error");
        }
    }

    selectMenu(){
        // Метод, открывающий главное меню,
        // если игрок нажимает кнопку меню.

        this.isMenuOpen = true;
        this.render.showMenu(true);
        this.audio.playAudio("click");
    }
    
    selectContinue(){
        // Метод, закрывающий меню.
        // Продолжает игру по команде игрока.

        this.isMenuOpen = false;
        this.render.showMenu(false);
        this.audio.playAudio("click");
    }

    selectEnd(){
        // Метод, передающий команду о принудительном 
        // завершении игры по команде игрока.

        this._clearAllErrorTimers();
        this.core.endGame("player");
        this.render.showMenu(false);
        this.isMenuOpen = false;
        this._showEndOverlay("end.quit.title", "end.quit.message");
        this.audio.playAudio("click");
    }

    setVolume(type, value){
        // Метод, передающий команду изменить громкость
        // в аудиодвижок. Вызывается из render при
        // движении ползунков в меню.

        this.audio.setVolume(type, value);
    }

    // ---------- Вспомогательное ----------

    _showEndOverlay(titleKey, messageKey) {
        this.render.showEnd(titleKey, messageKey);
    }

    _hideEndOverlay() {
        this.render.showEnd(null, null);
    }

    // Обработка нажатия на цифру с последующим ходом (если клетка выбрана)
    handleNumberAndMove(num) {
        this.selectNumber(num);
        if (this.core.selectedCell != null) {
            this.makeAMove();
            // После хода снимаем выделение цифры
            this.core.selectedNumber = null;
            this.render.renderButtons();
        }
    }

    // ---------- Автоочистка ошибочных цифр ----------

    _scheduleErrorClear(index) {
        // Планирует очистку клетки index через ERROR_CLEAR_DELAY_MS.
        // Если таймер для этой клетки уже есть — перезапускает его.

        this._cancelErrorTimer(index);
        const id = setTimeout(() => {
            this._errorTimers.delete(index);
            this._clearErrorCell(index);
        }, ERROR_CLEAR_DELAY_MS);
        this._errorTimers.set(index, id);
    }

    _cancelErrorTimer(index) {
        // Отменяет таймер очистки для клетки index, если он есть.

        const id = this._errorTimers.get(index);
        if (id != null) {
            clearTimeout(id);
            this._errorTimers.delete(index);
        }
    }

    _clearAllErrorTimers() {
        // Отменяет все запланированные очистки.

        for (const id of this._errorTimers.values()) clearTimeout(id);
        this._errorTimers.clear();
    }

    _clearErrorCell(index) {
        // Очищает клетку, если в ней всё ещё стоит неверная цифра игрока.

        if (this.core.isOver || !this.core.isPlaying) return;
        const cell = this.core.field[index];
        if (!cell || cell.tag !== "player") return;
        if (cell.value === this.core.solution[index]) return; // уже исправлено

        cell.value = null;
        cell.tag = null;
        this.core.save();
        this.render.fullRender();
    }
}

export { SudokuMain }