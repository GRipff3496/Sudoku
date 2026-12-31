/* Файл ядра игры. Является мозгом и памятью игры
Выполняет основные функции игры, такие как:
1. Создание игрового поля
2. Обработку действий игрока
3. Обновление данных игры
4. Расчёты и вычисления
И т.д и т.п. */

const STORAGE_KEY = "sudoku_state_v1";
const SIZE = 9;
const BOX = 3;

class SudokuCore{
    // Класс ядра игры.
    // Отвечает за методы для работы игры,
    // обработку и сохранение данных игры.

    constructor(){
        // Конструктор класса, инициализирующий
        // методы и параметры для работы ядра игры.

        this.reset();
    }

    reset(){
        // Метод, приводящий данные игры к нулевым состояниям.

        // field — массив 81 объекта: { value: number|null, tag: 'game'|'player'|null }
        this.field = [];
        this.solution = [];         // 81 цифра — правильное решение
        this.selectedCell = null;   // индекс - 0..81
        this.selectedNumber = null; // индекс - 0..9
        this.errors = 0;
        this.maxErrors = 3;
        this.cluesLeft = 3;
        this.cluesUsed = 0;
        this.isPlaying = false;
        this.isOver = false;
        this.startTime = null;
        this.elapsed = 0;
        this.endReason = null;
        this.history = []; // стек ходов для возможного undo
    }

    // ---------- Генерация ----------

    gameGenerate(difficulty = "medium"){
        // Метод, создающий игровое поле на основе вводных данных.
        // Индексирует клетки и поля (9х9), запоминает состояния полей,
        // создаёт верное решение, сохраняя его в локальной памяти,
        // и фиксирует все данные там же.

        this.reset();
        this.solution = this.solutionGenerate();
        this.field = this.solution.map(v => ({value: v, tag: "game"}));
        this.removeNumbers(difficulty);
        this.isPlaying = true;
        this.startTime = Date.now();
        this.save();

        return true;
    }

    solutionGenerate(){
        // Метод, генерирующий и сохраняющий правильное решение
        // в локальную память игры.

        const board = new Array(SIZE * SIZE).fill(0);
        if (!this._fillBoard(board, 0)){
            throw new Error("Не удалось сгенерировать решение")
        }
        return board;
    }

    _fillBoard(board, pos){
        // Метод, заполняющий поля игры.

        if (pos === SIZE * SIZE) return true;
        const numbers = this._shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const n of numbers){
            if (this._isValidPlacement(board, pos, n)){
                board[pos] = n;
                if (this._fillBoard(board, pos + 1)) return true;
                board[pos] = 0;
            }
        }
        
        return false;
    }

    _isValidPlacement(board, pos, num) {
        // Метод, проверяющий валидность постановки цифры.

        const row = Math.floor(pos / SIZE);
        const col = pos % SIZE;

        // Строка
        for (let c = 0; c < SIZE; c++) {
            if (board[row * SIZE + c] === num) return false;
        }
        // Столбец
        for (let r = 0; r < SIZE; r++) {
            if (board[r * SIZE + col] === num) return false;
        }
        // Блок 3x3
        const br = Math.floor(row / BOX) * BOX;
        const bc = Math.floor(col / BOX) * BOX;
        for (let r = br; r < br + BOX; r++) {
            for (let c = bc; c < bc + BOX; c++) {
                if (board[r * SIZE + c] === num) return false;
            }
        }
        return true;
    }

    _shuffle(arr) {
        // Метод, тосующий цифры.

        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    removeNumbers(difficulty = "medium"){
        // Метод, убирающий случайные цифра в случайных клетках полей.
        // Так же помечает, оставшиеся цифры тегом `game`.

        const keepMap = {
            easy: 45, 
            medium: 36, 
            hard: 26
        };
        const keep = keepMap[difficulty] ?? 36;
        const total = SIZE * SIZE;
        const indices = this._shuffle([...Array(total).keys()]);
        let kept = total;

        for (const idx of indices) {
            if (kept <= keep) break;
            const prev = this.field[idx].value;
            if (prev == null) continue;

            this.field[idx].value = null;
            this.field[idx].tag = null;

            // Проверяем, что решение осталось единственным (упрощённая проверка:
            // если убрать цифру и всё ещё решается — оставляем убранной).
            // Для скорости используем простую эвристику: убираем,
            // если решение всё ещё валидно (всегда валидно, т.к. solution не меняется).
            // Полноценная проверка единственности — отдельная задача.
            kept--;
        }

        // Оставшиеся цифры помечаем тегом game
        for (const cell of this.field) {
            if (cell.value != null) cell.tag = "game";
        }
    }

    // ---------- Игровые действия ----------

    setErrorsCount(count = 3){
        // Метод, выставляющий максимально число ошибок игрока в игре.

        this.maxErrors = count;
    }

    selectCell(index) {
        // Метод, выбирающий клетку поля.
        
        if (this.isOver || !this.isPlaying) return false;
        if (index < 0 || index >= SIZE * SIZE) return false;
        const cell = this.field[index];
        // Нельзя выбрать клетку с цифрой игры
        if (cell.tag === "game") {
            this.selectedCell = null;
            return false;
        }
        this.selectedCell = index;
        return true;
    }

    selectNumber(num) {
        // Метод, выбирающий цифру.

        if (this.isOver || !this.isPlaying) return false;
        if (num < 1 || num > 9) return false;
        this.selectedNumber = this.selectedNumber === num ? null : num;
        return true;
    }

    placeNumber(num, cellIndex){
        // Метод, выставляющий цифру на клетку, выбранную игроком.

        if (this.isOver || !this.isPlaying) return { ok: false, reason: "not_playing" };
        const idx = cellIndex ?? this.selectedCell;
        const n = num ?? this.selectedNumber;
        if (idx == null || n == null) return { ok: false, reason: "no_selection" };

        const cell = this.field[idx];
        if (cell.tag === "game") return { ok: false, reason: "fixed_cell" };

        // Если в клетке уже стоит цифра игрока — заменяем
        const prev = cell.value;
        cell.value = n;
        cell.tag = "player";

        // Проверка на ошибку относительно решения
        if (n !== this.solution[idx]) {
            this.errors++;
            this.save();
            if (this.errors >= this.maxErrors) {
                this.endGame("errors");
                return { ok: false, reason: "max_errors" };
            }
            return { ok: true, error: true, index: idx };
        }

        this.save();

        // Проверка победы
        if (this.isSolved()) {
            this.endGame("win");
            return { ok: true, win: true, index: idx };
        }

        return { ok: true, error: false, index: idx };
    }

    checkNumber(num, row, col){
        // Метод проверяющий цифру на уникальность.
        // Проверяет внутри поля и на осях X и Y.

        for (let c = 0; c < SIZE; c++) {
            if (c !== col && this.field[row * SIZE + c].value === num) return false;
        }
        for (let r = 0; r < SIZE; r++) {
            if (r !== row && this.field[r * SIZE + col].value === num) return false;
        }
        const br = Math.floor(row / BOX) * BOX;
        const bc = Math.floor(col / BOX) * BOX;
        for (let r = br; r < br + BOX; r++) {
            for (let c = bc; c < bc + BOX; c++) {
                if ((r !== row || c !== col) && this.field[r * SIZE + c].value === num) return false;
            }
        }
        return true;
    }

    startClue(){
        // Метод, запускающий подсказку на поле.

        if (this.isOver || !this.isPlaying) return { ok: false, reason: "not_playing" };
        if (this.cluesLeft <= 0) return { ok: false, reason: "no_clues" };

        // Находим пустую клетку (или клетку с неверной цифрой игрока)
        const candidates = [];
        for (let i = 0; i < this.field.length; i++) {
            const cell = this.field[i];
            if (cell.tag === "player" && cell.value !== this.solution[i]) {
                candidates.push(i);
            } else if (cell.value == null) {
                candidates.push(i);
            }
        }
        if (candidates.length === 0) return { ok: false, reason: "no_candidates" };

        // Приоритет — выбранная клетка
        let target;
        if (this.selectedCell != null && candidates.includes(this.selectedCell)) {
            target = this.selectedCell;
        } else {
            target = candidates[Math.floor(Math.random() * candidates.length)];
        }

        this.field[target].value = this.solution[target];
        this.field[target].tag = "game";
        this.cluesLeft--;
        this.cluesUsed++;
        this.save();

        if (this.isSolved()) {
            this.endGame("win");
            return { ok: true, index: target, win: true };
        }
        return { ok: true, index: target };
    }

    isSolved() {
        // Метод, проверяющий, решено ли.

        for (let i = 0; i < this.field.length; i++) {
            if (this.field[i].value !== this.solution[i]) return false;
        }
        return true;
    }

    getAvailableNumbers() {
        // Метод, возвращающий массив цифр 1..9,
        // которые ещё можно поставить хотя бы в одну клетку.
        // Используется для скрытия "мёртвых" цифр на панели.

        const available = new Set();

        for (let i = 0; i < this.field.length; i++) {
            const cell = this.field[i];
            // Клетка должна быть пустой или содержать неверную цифру игрока
            const isEmpty = cell.value == null;
            const isWrongPlayer = cell.tag === "player" && cell.value !== this.solution[i];
            if (!isEmpty && !isWrongPlayer) continue;

            // В эту клетку по решению должна встать цифра solution[i].
            // Если её ещё нет в available — проверим, что она реально
            // не конфликтует с уже стоящими цифрами (на случай ручных правок).
            const n = this.solution[i];
            if (available.has(n)) continue;

            if (this._canPlaceDigit(n, i)) {
                available.add(n);
            }
        }

        return [...available].sort((a, b) => a - b);
    }

    _canPlaceDigit(num, index) {
        // Вспомогательный метод: можно ли поставить num в клетку index,
        // не нарушая правил судоку относительно текущего поля.

        const row = Math.floor(index / SIZE);
        const col = index % SIZE;

        for (let c = 0; c < SIZE; c++) {
            const j = row * SIZE + c;
            if (j !== index && this.field[j].value === num) return false;
        }
        for (let r = 0; r < SIZE; r++) {
            const j = r * SIZE + col;
            if (j !== index && this.field[j].value === num) return false;
        }
        const br = Math.floor(row / BOX) * BOX;
        const bc = Math.floor(col / BOX) * BOX;
        for (let r = br; r < br + BOX; r++) {
            for (let c = bc; c < bc + BOX; c++) {
                const j = r * SIZE + c;
                if (j !== index && this.field[j].value === num) return false;
            }
        }
        return true;
    }

    update(dt = 0){
        // Метод, обновляющий данные ядра (игры, а не кадры).

        if (!this.isPlaying || this.isOver) return;
        if (this.startTime) {
            this.elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        }
    }

    endGame(reason = "player"){
        // Метод, заверщающий игру.
        // Условия завершения:
        // 1. Все поля 9х9 заполены;
        // 2. Исчерпан лимит ошибок;
        // Может завершить игру принудительно по команде игрока.

        if (this.isOver) return;
        this.isOver = true;
        this.isPlaying = false;
        this.endReason = reason;
        this.save();
    }

    // ---------- Сохранение / загрузка ----------

    save() {
        // Метод, сохраняющий данные игры в сохранение.

        try {
            const data = {
                field: this.field,
                solution: this.solution,
                selectedCell: this.selectedCell,
                selectedNumber: this.selectedNumber,
                errors: this.errors,
                maxErrors: this.maxErrors,
                cluesLeft: this.cluesLeft,
                cluesUsed: this.cluesUsed,
                isPlaying: this.isPlaying,
                isOver: this.isOver,
                startTime: this.startTime,
                elapsed: this.elapsed,
                endReason: this.endReason ?? null,
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.warn("Не удалось сохранить состояние:", e);
        }
    }

    load() {
        // Метод, загружающий сохранение.

        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return false;
            const data = JSON.parse(raw);
            if (!data || !Array.isArray(data.field) || data.field.length !== SIZE * SIZE) return false;
            Object.assign(this, data);
            return true;
        } catch (e) {
            console.warn("Не удалось загрузить состояние:", e);
            return false;
        }
    }

    clearSave() {
        // Метод, очищающий сохранения.

        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    }
}

export { SudokuCore, SIZE, BOX };