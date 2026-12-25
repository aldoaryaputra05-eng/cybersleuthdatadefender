/**
 * ==============================================================================
 * File: assets/js/audio.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Web Audio API Procedural Sound Synthesizer & BGM Engine
 *            Menghasilkan SFX & Ambient BGM tanpa memerlukan file audio eksternal.
 * ==============================================================================
 */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.masterVolume = 0.8;
        this.sfxVolume = 0.8;
        this.bgmVolume = 0.3;
        this.isMuted = false;
        this.bgmOscillators = [];
        this.bgmGain = null;
        this.isBGMPlaying = false;
    }

    /**
     * Inisialisasi AudioContext pada interaksi user pertama (kebijakan browser)
     */
    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    /**
     * Helper untuk membuat gain node dengan volume tertentu
     */
    createSFXGain() {
        if (!this.ctx || this.isMuted) return null;
        const gain = this.ctx.createGain();
        gain.gain.value = this.masterVolume * this.sfxVolume;
        gain.connect(this.ctx.destination);
        return gain;
    }

    /**
     * 1. Suara Ketikan Mekanikal (Mechanical Keyboard Clack)
     * Dipanggil saat siswa mengetik pada input field
     */
    playType() {
        try {
            this.init();
            const gain = this.createSFXGain();
            if (!gain) return;

            const osc = this.ctx.createOscillator();
            const now = this.ctx.currentTime;

            // Variasi pitch sedikit agar terdengar alami seperti tombol keyboard asli
            const pitch = 1800 + (Math.random() * 400 - 200);
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(pitch, now);
            osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

            gain.gain.setValueAtTime(0.25 * this.sfxVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

            osc.connect(gain);
            osc.start(now);
            osc.stop(now + 0.04);
        } catch (e) {
            // Abaikan jika audio context belum diizinkan
        }
    }

    /**
     * 2. Suara Klik Digital Futuristik (Digital Beep / UI Click)
     * Dipanggil saat menekan tombol-tombol utama di antarmuka
     */
    playClick() {
        try {
            this.init();
            const gain = this.createSFXGain();
            if (!gain) return;

            const osc = this.ctx.createOscillator();
            const now = this.ctx.currentTime;

            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.06);

            gain.gain.setValueAtTime(0.3 * this.sfxVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

            osc.connect(gain);
            osc.start(now);
            osc.stop(now + 0.06);
        } catch (e) {}
    }

    /**
     * 3. Chime Positif / Akses Diterima (Authentication Success)
     * Nada berurutan harmonis (Arpeggio C-Major futuristik)
     */
    playSuccess() {
        try {
            this.init();
            const gain = this.createSFXGain();
            if (!gain) return;

            const now = this.ctx.currentTime;
            // Frekuensi nada: C5 (523Hz), E5 (659Hz), G5 (784Hz), C6 (1046Hz)
            const notes = [523.25, 659.25, 783.99, 1046.50];

            notes.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const noteGain = this.ctx.createGain();
                const startTime = now + (idx * 0.07);

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, startTime);

                noteGain.gain.setValueAtTime(0.25 * this.sfxVolume, startTime);
                noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

                osc.connect(noteGain);
                noteGain.connect(gain);

                osc.start(startTime);
                osc.stop(startTime + 0.25);
            });
        } catch (e) {}
    }

    /**
     * 4. Buzzer Peringatan / Akses Ditolak (Error Buzzer)
     * Suara buzzer disonan rendah saat sandi lemah atau gagal verifikasi
     */
    playBuzzer() {
        try {
            this.init();
            const gain = this.createSFXGain();
            if (!gain) return;

            const now = this.ctx.currentTime;
            const freqs = [140, 147]; // Disonansi interval semitone rendah

            freqs.forEach(freq => {
                const osc = this.ctx.createOscillator();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, now);
                osc.frequency.linearRampToValueAtTime(freq * 0.85, now + 0.22);

                const filter = this.ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 800;

                const oscGain = this.ctx.createGain();
                oscGain.gain.setValueAtTime(0.35 * this.sfxVolume, now);
                oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

                osc.connect(filter);
                filter.connect(oscGain);
                oscGain.connect(gain);

                osc.start(now);
                osc.stop(now + 0.22);
            });
        } catch (e) {}
    }

    /**
     * 5. Efek Animasi Gembok Terbuka (Unlock Metal Clank)
     */
    playUnlock() {
        try {
            this.init();
            const gain = this.createSFXGain();
            if (!gain) return;

            const now = this.ctx.currentTime;
            // Nada metalik klik pertama
            const osc1 = this.ctx.createOscillator();
            osc1.type = 'triangle';
            osc1.frequency.setValueAtTime(900, now);
            osc1.frequency.exponentialRampToValueAtTime(200, now + 0.08);

            // Nada resonant gembok lepas
            const osc2 = this.ctx.createOscillator();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(1400, now + 0.06);
            osc2.frequency.exponentialRampToValueAtTime(800, now + 0.25);

            gain.gain.setValueAtTime(0.3 * this.sfxVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

            osc1.connect(gain);
            osc2.connect(gain);

            osc1.start(now);
            osc1.stop(now + 0.08);
            osc2.start(now + 0.06);
            osc2.stop(now + 0.25);
        } catch (e) {}
    }

    /**
     * 6. Background Ambience Musik Synthwave (Futuristic Cyber Drone)
     * Suara dengung atmosferik sci-fi yang menenangkan & fokus
     */
    startAmbientBGM() {
        if (this.isBGMPlaying || this.isMuted) return;
        try {
            this.init();
            this.stopAmbientBGM();

            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
            this.bgmGain.gain.linearRampToValueAtTime(this.bgmVolume * this.masterVolume * 0.15, this.ctx.currentTime + 3);
            this.bgmGain.connect(this.ctx.destination);

            // Chord pad cyber: F-minor ambient drone (F2, C3, Ab3)
            const chords = [87.31, 130.81, 207.65];

            this.bgmOscillators = chords.map(freq => {
                const osc = this.ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

                // Tambahkan sedikit detune untuk efek chorus analog futuristik
                osc.detune.setValueAtTime((Math.random() - 0.5) * 8, this.ctx.currentTime);

                const filter = this.ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 450;

                osc.connect(filter);
                filter.connect(this.bgmGain);
                osc.start();
                return osc;
            });

            this.isBGMPlaying = true;
        } catch (e) {}
    }

    stopAmbientBGM() {
        if (!this.isBGMPlaying) return;
        try {
            if (this.bgmGain && this.ctx) {
                this.bgmGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 1);
            }
            setTimeout(() => {
                this.bgmOscillators.forEach(osc => {
                    try { osc.stop(); osc.disconnect(); } catch (err) {}
                });
                this.bgmOscillators = [];
                this.isBGMPlaying = false;
            }, 1000);
        } catch (e) {
            this.bgmOscillators = [];
            this.isBGMPlaying = false;
        }
    }

    toggleBGM() {
        if (this.isBGMPlaying) {
            this.stopAmbientBGM();
            return false;
        } else {
            this.startAmbientBGM();
            return true;
        }
    }

    setSFXVolume(val) {
        this.sfxVolume = Math.max(0, Math.min(1, parseFloat(val)));
    }

    setBGMVolume(val) {
        this.bgmVolume = Math.max(0, Math.min(1, parseFloat(val)));
        if (this.bgmGain && this.ctx && this.isBGMPlaying) {
            this.bgmGain.gain.setValueAtTime(this.bgmVolume * this.masterVolume * 0.15, this.ctx.currentTime);
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
            if (this.isBGMPlaying) this.stopAmbientBGM();
        } else {
            this.startAmbientBGM();
        }
        return this.isMuted;
    }
}

// Inisialisasi instance global sound engine
window.soundEngine = new SoundEngine();
