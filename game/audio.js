/* Файл, который отвечает за работу аудио во всей игре.
Обладает всеми методами для работы с:
музыкой, звуковыми эффектами и параметрами звуков. */


class SudokuAudio{
    // Класс аудиодвижка игры.
    // Предназначен для работы с аудио
    // и содержит все методы для работы со звуком.

    constructor(){
        // Инициализирует методы и параметры
        // для работы с аудиофайлами игры.

        this.volume = {
            music: 0.5,
            sound_effect: 0.7,
        };
        this.musicEl = null;
        this.muted = false;
        // Простая карта звуков: ключ → частота (синтез через WebAudio)
        this._ctx = null;
    }

    _ensureContext() {
        // Метод для получения контекста.

        if (!this._ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) this._ctx = new AC();
        }
        return this._ctx;
    }

    getAudio(type){
        // Метод, получающий аудиофайл 
        // для последующей работы.

        return { type, volume: this.volume[type] ?? 0.5 };
    }

    playAudio(name){
        // Метод, проигрывающий аудиофайл 
        // типа `sound_effect` или `music`.

        if (this.muted) return;
        const ctx = this._ensureContext();
        if (!ctx) return;

        const map = {
            click: { freq: 660, dur: 0.05, type: "sine" },
            place: { freq: 880, dur: 0.08, type: "triangle" },
            error: { freq: 220, dur: 0.2, type: "sawtooth" },
            clue: { freq: 1320, dur: 0.15, type: "sine" },
            win: { freq: 1760, dur: 0.3, type: "sine" },
            lose: { freq: 110, dur: 0.4, type: "sawtooth" },
            start: { freq: 440, dur: 0.1, type: "sine" },
        };
        const cfg = map[name];
        if (!cfg) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = cfg.type;
        osc.frequency.value = cfg.freq;
        const vol = this.volume.sound_effect;
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + cfg.dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + cfg.dur);
    }

    getVolume(type){
        // Метод, получающий громкость аудио
        // типа `sound_effect` или `music`.

        return this.volume[type] ?? 0.5;
    }

    setVolume(type, value){
        // Метод, устанавливающий громкость аудио 
        // типа `sound_effect` или `music`.

        if (type in this.volume) {
            this.volume[type] = Math.max(0, Math.min(1, value));
        }
    }
}

export { SudokuAudio }