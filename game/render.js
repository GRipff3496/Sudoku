/* Файл, который отрисовывает всю графику в игре.
Обладает всеми методами для отрисовки:
фона, поля, цифр и визуальных эффектов. */

import { SIZE, BOX } from "./core.js";
import { t, getLocale, getLocales } from "./i18n.js";
import { getTheme, getThemes } from "./themes.js";


class SudokuRender{
    // Класс визуального движка игры.
    // Предназначен для рендера визуала игры
    // и содержит все нужные для этого методы.

    constructor(mainRef){
        // Инициализирует методы и параметры
        // для работы с визуалом игры.

        this.main = mainRef;
        this.boardEl = document.getElementById("board");
        this.numpadEl = document.getElementById("numpad");
        this.errorsEl = document.getElementById("errors-counter");
        this.timerEl = document.getElementById("timer");
        this.menuOverlay = document.getElementById("menu-overlay");
        this.endOverlay = document.getElementById("end-overlay");
        this.endTitle = document.getElementById("end-title");
        this.endMessage = document.getElementById("end-message");
        this.newBtnEl = document.getElementById("btn-new");
        this.musicSlider = document.getElementById("music-volume");
        this.sfxSlider = document.getElementById("sfx-volume");
        this.musicValueEl = document.getElementById("music-volume-value");
        this.sfxValueEl = document.getElementById("sfx-volume-value");
        this.langSelect = document.getElementById("lang-select");
        this.themeSelect = document.getElementById("theme-select");

        this.cellEls = [];
        this.numBtnEls = [];
    }

    init() {
        // Метод для инициализации.

        this._buildBoard();
        this._buildNumpad();
        this._bindEvents();
        this.syncDifficultyUI();
        this.buildLanguageSelect();
        this.buildThemeSelect();
        this.applyI18nToDOM();
    }

    applyI18nToDOM() {
        // Проставляет переводы всем элементам с data-i18n.
        // Вызывается при старте и при смене языка.

        const els = document.querySelectorAll("[data-i18n]");
        for (const el of els) {
            const key = el.dataset.i18n;
            const varsRaw = el.dataset.i18nVars || "";
            const vars = {};
            for (const pair of varsRaw.split(",")) {
                const [k, v] = pair.split("=");
                if (k) vars[k.trim()] = (v ?? "").trim();
            }
            el.textContent = t(key, vars);
        }
    }

    _buildBoard() {
        // Метод, отрисовывающий доску.

        this.boardEl.innerHTML = "";
        this.cellEls = [];
        for (let i = 0; i < SIZE * SIZE; i++) {
            const row = Math.floor(i / SIZE);
            const col = i % SIZE;
            const el = document.createElement("div");
            el.className = "cell";
            el.dataset.index = i;
            el.dataset.row = row;
            el.dataset.col = col;
            el.addEventListener("click", () => this.main.selectCell(i));
            this.boardEl.appendChild(el);
            this.cellEls.push(el);
        }
    }

    _buildNumpad() {
        // Метод, отрисовывающий набор цифр.

        this.numpadEl.innerHTML = "";
        this.numBtnEls = [];
        for (let n = 1; n <= 9; n++) {
            const btn = document.createElement("button");
            btn.className = "num-btn";
            btn.textContent = n;
            btn.dataset.num = n;
            btn.addEventListener("click", () => this.main.handleNumberAndMove(n));
            this.numpadEl.appendChild(btn);
            this.numBtnEls.push(btn);
        }
    }

    _bindEvents() {
        // Метод, строящий ивенты.

        document.getElementById("btn-menu").addEventListener("click", () => this.main.selectMenu());
        document.getElementById("btn-continue").addEventListener("click", () => this.main.selectContinue());
        document.getElementById("btn-end").addEventListener("click", () => this.main.selectEnd());
        document.getElementById("btn-clue").addEventListener("click", () => this.main.getAClue());

        // Старт новой игры из панели и из оверлея конца игры —
        // с использованием выбранной сложности
        this.newBtnEl.addEventListener("click", () => this.main.startGame(this.main.difficulty));
        document.getElementById("btn-play-again").addEventListener("click",
            () => this.main.startGame(this.main.difficulty));
        
        // Выпадающий список тем
        this.themeSelect.addEventListener("change", () => {
            this.main.setTheme(this.themeSelect.value);
            this.main.audio.playAudio("click");
        });

        // Выпадающий список языков
        this.langSelect.addEventListener("change", () => {
            this.main.setLanguage(this.langSelect.value);
            this.main.audio.playAudio("click");
        });

        // Радио-кнопки сложности
        const diffRadios = document.querySelectorAll('input[name="difficulty"]');
        for (const radio of diffRadios) {
            radio.addEventListener("change", () => {
                if (radio.checked) {
                    this.main.setDifficulty(radio.value);
                    this.main.audio.playAudio("click");
                }
            });
        }

        // Слайдер громкости музыки
        this.musicSlider.addEventListener("input", () => {
            const v = Number(this.musicSlider.value) / 100;
            this.main.setVolume("music", v);
            this.musicValueEl.textContent = `${Math.round(v * 100)}%`;
        });

        // Слайдер громкости звуковых эффектов
        this.sfxSlider.addEventListener("input", () => {
            const v = Number(this.sfxSlider.value) / 100;
            this.main.setVolume("sound_effect", v);
            this.sfxValueEl.textContent = `${Math.round(v * 100)}%`;
            this.main.audio.playAudio("click");
        });
    }

    // ---------- Рендер ----------

    fullRender() {
        // Метод, совершающий полный рендер.

        this.renderBackground();
        this.renderField();
        this.renderNumbers();
        this.renderButtons();
        this.updateNumpad();
        this.renderEffects();
        this.updateStats();
        this.updateNewButton();
    }

    renderBackground(){
        // Метод для рендера заднего плана игры.

        // Фон задан в CSS; здесь можно добавить динамику при необходимости
    }

    renderButtons(){
        // Метод для рендера кнопок:
        // Меню, Цифры, Подсказка и др.

        const core = this.main.core;
        for (const btn of this.numBtnEls) {
            const n = Number(btn.dataset.num);
            btn.classList.toggle("selected", core.selectedNumber === n);
        }
    }

    updateNumpad() {
        // Метод, скрывающий цифры, которые уже некуда поставить.
        // Если выбранная цифра стала недоступна — снимаем выбор.

        const core = this.main.core;
        const available = new Set(core.getAvailableNumbers());

        // Если выбранная цифра пропала — сбрасываем выбор
        if (core.selectedNumber != null && !available.has(core.selectedNumber)) {
            core.selectedNumber = null;
        }

        for (const btn of this.numBtnEls) {
            const n = Number(btn.dataset.num);
            const ok = available.has(n);
            btn.classList.toggle("hidden", !ok);
            btn.disabled = !ok;
        }

        // Перерисовать подсветку выбранной цифры
        this.renderButtons();
    }

    renderEffects(){
        // Метод для рендера визуальных эффектов.

        // Эффекты запускаются точечно через flashError / flashClue
    }

    renderField(){
        // Метод для рендера полей игры.

        const core = this.main.core;
        for (let i = 0; i < this.cellEls.length; i++) {
            const el = this.cellEls[i];
            const cell = core.field[i];
            el.classList.remove("selected", "highlight", "error", "game-digit", "player-digit");

            if (cell?.tag === "game") el.classList.add("game-digit");
            if (cell?.tag === "player") el.classList.add("player-digit");

            // Выделение выбранной клетки
            if (core.selectedCell === i) el.classList.add("selected");

            // Подсветка строки/столбца/блока выбранной клетки
            if (core.selectedCell != null && core.selectedCell !== i) {
                const sr = Math.floor(core.selectedCell / SIZE);
                const sc = core.selectedCell % SIZE;
                const r = Math.floor(i / SIZE);
                const c = i % SIZE;
                const sameRow = r === sr;
                const sameCol = c === sc;
                const sameBox = Math.floor(r / BOX) === Math.floor(sr / BOX) &&
                                Math.floor(c / BOX) === Math.floor(sc / BOX);
                if (sameRow || sameCol || sameBox) el.classList.add("highlight");
            }
        }
    }

    renderNumbers(){
        // Метод для рендера цифр внутри клеток полей.

        const core = this.main.core;
        for (let i = 0; i < this.cellEls.length; i++) {
            const v = core.field[i]?.value;
            this.cellEls[i].textContent = v == null ? "" : String(v);
        }
    }

    updateStats() {
        // Метод, обновляющий состояние.

        const core = this.main.core;
        this.errorsEl.textContent = t("stats.errors", {
            current: core.errors,
            max: core.maxErrors
        });
        this.updateTimer();
    }

    updateNewButton() {
        // Метод, скрывающий кнопку "Новая игра",
        // пока партия активна. Показываем её снова,
        // когда игра не идёт или завершена.

        const core = this.main.core;
        const hide = core.isPlaying && !core.isOver;
        this.newBtnEl.classList.toggle("hidden", hide);
    }

    updateVolumeControls() {
        // Метод, синхронизирующий ползунки громкости
        // с текущими значениями из аудиодвижка.
        // Вызывается при открытии меню.

        const music = this.main.audio.getVolume("music");
        const sfx = this.main.audio.getVolume("sound_effect");

        this.musicSlider.value = String(Math.round(music * 100));
        this.sfxSlider.value = String(Math.round(sfx * 100));
        this.musicValueEl.textContent = `${Math.round(music * 100)}%`;
        this.sfxValueEl.textContent = `${Math.round(sfx * 100)}%`;
    }

    syncDifficultyUI() {
        // Синхронизирует состояние радио-кнопок сложности
        // с текущим значением в main.difficulty.

        const radios = document.querySelectorAll('input[name="difficulty"]');
        for (const radio of radios) {
            radio.checked = radio.value === this.main.difficulty;
        }
    }

    updateTimer() {
        // Метод, обновляющий таймер.

        const core = this.main.core;
        if (!core.isPlaying) return;
        const sec = core.elapsed || 0;
        const m = String(Math.floor(sec / 60)).padStart(2, "0");
        const s = String(sec % 60).padStart(2, "0");
        this.timerEl.textContent = `${m}:${s}`;
    }

    flashError(index) {
        // Метод для flash ошибок.

        const el = this.cellEls[index];
        if (!el) return;
        el.classList.add("error");
        setTimeout(() => el.classList.remove("error"), 400);
    }

    flashClue(index) {
        // Метод для flash подсказок.

        const el = this.cellEls[index];
        if (!el) return;
        el.classList.add("clue-flash");
        setTimeout(() => el.classList.remove("clue-flash"), 700);
    }

    showMenu(visible) {
        // Метод для отрисовка меню.

        this.menuOverlay.classList.toggle("hidden", !visible);
        if (visible) {
            this.updateVolumeControls();
            this.syncDifficultyUI();
            this.syncLanguageUI();
            this.syncThemeUI();
        }
    }

    showEnd(titleKey, messageKey) {
        // Метод для отрисовки конца игры.
        // Принимает КЛЮЧИ локализации, а не готовый текст.

        if (titleKey == null) {
            this.endOverlay.classList.add("hidden");
            return;
        }
        this.endTitle.textContent = t(titleKey);
        this.endMessage.textContent = t(messageKey ?? "");
        this.endOverlay.classList.remove("hidden");
    }

    buildThemeSelect() {
        // Наполняет выпадающий список доступными темами.
        // Названия берутся через t(nameKey), поэтому переводятся
        // вместе с языком (см. applyI18nToDOM → пересборка).

        const themes = getThemes();
        this.themeSelect.innerHTML = "";
        for (const th of themes) {
            const opt = document.createElement("option");
            opt.value = th.id;
            opt.textContent = t(th.nameKey);
            opt.dataset.nameKey = th.nameKey;
            this.themeSelect.appendChild(opt);
        }
        this.syncThemeUI();
    }

    syncThemeUI() {
        // Синхронизирует выбранный пункт списка с текущей темой
        // и обновляет подписи (на случай смены языка).

        const themes = getThemes();
        for (const th of themes) {
            const opt = this.themeSelect.querySelector(`option[value="${th.id}"]`);
            if (opt) opt.textContent = t(th.nameKey);
        }
        this.themeSelect.value = getTheme();
    }

    buildLanguageSelect() {
        // Наполняет выпадающий список доступными языками.
        // Вызывается один раз после initI18n().

        const locales = getLocales();
        this.langSelect.innerHTML = "";
        for (const l of locales) {
            const opt = document.createElement("option");
            opt.value = l.code;
            opt.textContent = l.name;
            this.langSelect.appendChild(opt);
        }
        this.syncLanguageUI();
    }

    syncLanguageUI() {
        // Синхронизирует выбранный пункт списка с текущим языком.

        this.langSelect.value = getLocale();
    }
}

export { SudokuRender }