/**
 * ==============================================================================
 * File: assets/js/minigames/mission-0-prologue.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Modul Misi Pertama "Orientasi Awal Agen Baru" (Prologue / Chapter 0).
 *
 *            Tanggung jawab modul:
 *            1. Merender modal orientasi (dark-navy & putih bersih).
 *            2. Memvalidasi contoh password kuat sesuai standar Badan Siber.
 *            3. Memberikan Keycard Lv.1 ke inventaris pemain.
 *            4. Memperbarui HUD akses Level 0 -> Level 1 (gembok hijau + ikon keycard).
 *            5. Membuka pintu kanan LOBBY & SECURITY GATE (hapus collision).
 *            6. Menyimpan progres ke POST /api/save-progress.
 *
 *            Didaftarkan ke window.GameMissions agar dibaca world-engine.js.
 * ==============================================================================
 */

(function () {
    'use strict';

    // ========================================================================
    // 1. KONFIGURASI MISI PROLOGUE
    // ========================================================================
    const MISSION_0 = {
        id: 'mission-0',
        chapter: 0,
        title: 'Orientasi Awal Agen Baru',
        subtitle: 'Kelengkapan standar kata sandi sebelum memasuki Chapter 1: The Inbox Anomaly.',
        badge: 'Prologue',
        xpReward: 10,
        creditsReward: 150,
        badgeName: 'Prologue Orientasi',
        keycardLevel: 1,
        nextChapter: 1,
        exitRoomIndex: 0
    };

    // Standar kata sandi Badan Siber (Divisi Keamanan Informasi)
    const PASSWORD_CRITERIA = [
        {
            key: 'length',
            label: 'Minimal 8 karakter',
            test: (value) => value.length >= 8
        },
        {
            key: 'uppercase',
            label: 'Minimal 1 huruf kapital (A-Z)',
            test: (value) => /[A-Z]/.test(value)
        },
        {
            key: 'lowercase',
            label: 'Minimal 1 huruf kecil (a-z)',
            test: (value) => /[a-z]/.test(value)
        },
        {
            key: 'digit',
            label: 'Minimal 1 angka (0-9)',
            test: (value) => /[0-9]/.test(value)
        },
        {
            key: 'symbol',
            label: 'Minimal 1 simbol khusus (!@#$%^&*(),.?":{}|<>_-)',
            test: (value) => /[!@#$%^&*(),.?":{}|<>_-]/.test(value)
        }
    ];

    // ========================================================================
    // 2. STATE MISI
    // ========================================================================
    const state = {
        isCompleted: false,
        isModalOpen: false,
        hasKeycardLv1: false,
        isSubmitting: false
    };

    // ========================================================================
    // 3. VALIDASI KATA SANDI
    // ========================================================================
    /**
     * Memeriksa satu nilai kata sandi terhadap seluruh kriteria Badan Siber.
     * @param {string} password
     * @returns {{ valid: boolean, failed: string[] }}
     */
    function validatePassword(password) {
        const failed = PASSWORD_CRITERIA
            .filter((criteria) => !criteria.test(password))
            .map((criteria) => criteria.label);

        return { valid: failed.length === 0, failed: failed };
    }

    /**
     * Menyusun pesan error yang menyebutkan syarat mana saja yang belum terpenuhi.
     * @param {string[]} failed
     * @returns {string}
     */
    function buildErrorMessage(failed) {
        if (!failed.length) return '';
        const items = failed.map((label) => '&bull; ' + label).join('<br>');
        return 'Kata sandi belum memenuhi standar Badan Siber:<br>' + items;
    }

    // ========================================================================
    // 4. RENDER MODAL ORIENTASI (DARK NAVY & PUTIH BERSIH)
    // ========================================================================
    /**
     * Merender isi modal orientasi ke dalam container mini-game overlay.
     * @param {HTMLElement} container
     */
    function renderMissionModal(container) {
        container.innerHTML = state.isCompleted
            ? renderCompletedPanel()
            : renderOrientationForm();

        const backBtn = document.getElementById('mission0-back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', closeMissionModal);
        }

        if (state.isCompleted) {
            const openGateBtn = document.getElementById('mission0-open-gate-btn');
            if (openGateBtn) {
                openGateBtn.addEventListener('click', closeMissionModal);
            }
            return;
        }

        bindFormEvents();
    }

    /**
     * Panel ringkasan ketika misi prologue sudah pernah diselesaikan.
     * @returns {string}
     */
    function renderCompletedPanel() {
        return `
            <div class="w-full space-y-4 text-left font-code">
                ${renderHeader('Selesai')}
                <div class="rounded-xl border border-emerald-400/30 bg-emerald-500/5 p-5 flex items-start gap-3">
                    <div class="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-300 flex-shrink-0">
                        <i class="fas fa-circle-check"></i>
                    </div>
                    <div>
                        <p class="font-cyber font-bold text-sm text-emerald-300 uppercase tracking-wide">Orientasi Telah Diselesaikan</p>
                        <p class="text-xs text-slate-300 mt-1 leading-relaxed">
                            Keycard Lv.1 sudah tersimpan di inventaris Anda dan pintu kanan
                            LOBBY & SECURITY GATE dalam status TERBUKA.
                        </p>
                    </div>
                </div>
                <button id="mission0-open-gate-btn" type="button" class="w-full py-3 px-4 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold text-sm flex items-center justify-center gap-2">
                    <i class="fas fa-door-open"></i> LANJUTKAN KE RUANG KOMUNIKASI
                </button>
            </div>
        `;
    }

    /**
     * Form orientasi dengan 3 kartu kriteria, input uji keterampilan, dan tombol aksi.
     * @returns {string}
     */
    function renderOrientationForm() {
        const checklist = PASSWORD_CRITERIA.map((criteria) => `
            <li class="flex items-center gap-1.5 text-[10px]" data-check="${criteria.key}">
                <i class="fas fa-circle-xmark text-rose-400" data-check-icon="${criteria.key}"></i>
                <span class="text-slate-400" data-check-label="${criteria.key}">${criteria.label}</span>
            </li>
        `).join('');

        return `
            <div class="w-full space-y-4 text-left font-code">
                ${renderHeader('Aktif')}

                <!-- Banner Info -->
                <div class="rounded-xl border border-sky-400/30 bg-slate-900/80 p-4 flex items-start gap-3">
                    <div class="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-400/40 flex items-center justify-center text-sky-300 flex-shrink-0">
                        <i class="fas fa-bullhorn"></i>
                    </div>
                    <div>
                        <p class="font-cyber font-bold text-xs sm:text-sm text-white uppercase tracking-wide">
                            Selamat Datang di Cyber Detective Agency!
                        </p>
                        <p class="text-[11px] sm:text-xs text-slate-300 mt-1 leading-relaxed">
                            Sebelum memasuki <strong class="text-sky-300">Chapter 1</strong>, seluruh agen baru wajib memahami
                            manajemen kata sandi. Kata sandi yang lemah adalah pintu masuk utama kebocoran data.
                            Buktikan keterampilan Anda dengan menyusun satu contoh kata sandi kuat sesuai standar Badan Siber.
                        </p>
                    </div>
                </div>

                <!-- 3 Kartu Kriteria -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    ${renderCriteriaCard('1', 'Minimal 8 Karakter', 'Panjang minimum mempersulit serangan brute-force pada akun agen.')}
                    ${renderCriteriaCard('2', 'Huruf Besar & Kecil', 'Kombinasi huruf kapital (A-Z) dan huruf kecil (a-z) menaikkan kompleksitas.')}
                    ${renderCriteriaCard('3', 'Angka & Simbol Khusus', 'Sertakan angka (0-9) serta simbol khusus seperti !@#$%^&* untuk lapisan tambahan.')}
                </div>

                <!-- Input Uji Keterampilan -->
                <div class="rounded-xl border border-white/10 bg-slate-950/70 p-4 space-y-2.5">
                    <label for="mission0-password-input" class="block font-cyber font-bold text-[11px] sm:text-xs text-sky-300 uppercase tracking-wide leading-relaxed">
                        Uji Keterampilan: Masukkan Contoh Password Kuat Sesuai Standar Badan Siber
                    </label>
                    <div class="relative">
                        <input id="mission0-password-input" type="text" autocomplete="off" spellcheck="false"
                            placeholder="Contoh: S3cur3#Cyber2026"
                            class="w-full px-3 py-2.5 pr-10 rounded-lg bg-slate-900 border border-slate-700 text-white font-code text-sm tracking-wide placeholder:text-slate-600 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition" />
                        <button id="mission0-toggle-visibility" type="button" title="Tampilkan / sembunyikan"
                            class="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md text-slate-500 hover:text-sky-300 flex items-center justify-center transition">
                            <i class="fas fa-eye text-xs"></i>
                        </button>
                    </div>

                    <ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 pt-1">
                        ${checklist}
                    </ul>

                    <div id="mission0-error-message" class="hidden rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300 font-bold leading-relaxed"></div>
                </div>

                <!-- Tombol Aksi -->
                <button id="mission0-submit-btn" type="button"
                    class="w-full py-3 px-4 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold text-xs sm:text-sm flex items-center justify-center gap-2">
                    <i class="fas fa-check"></i> SELESAIKAN ORIENTASI & BUKA CHAPTER 1
                </button>
            </div>
        `;
    }

    /**
     * Header modal: badge Prologue, judul misi, indikator reward, dan tombol kembali.
     * @param {string} statusLabel
     * @returns {string}
     */
    function renderHeader(statusLabel) {
        return `
            <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800">
                <div class="flex items-start gap-3">
                    <div class="w-11 h-11 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center text-sky-300 flex-shrink-0">
                        <i class="fas fa-user-shield text-lg"></i>
                    </div>
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/40 text-sky-300 text-[10px] font-cyber font-bold uppercase tracking-[0.18em]">
                                ${MISSION_0.badge}
                            </span>
                            <span class="text-[10px] text-slate-500 uppercase tracking-widest">${statusLabel}</span>
                        </div>
                        <h4 class="font-cyber font-bold text-lg sm:text-xl text-white mt-1 leading-tight">
                            ${MISSION_0.title}
                        </h4>
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold">
                        <i class="fas fa-plus-circle text-[10px]"></i> +${MISSION_0.xpReward} Poin
                    </span>
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
                        <i class="fas fa-clipboard-check text-[10px]"></i> Misi Orientasi
                    </span>
                    <button id="mission0-back-btn" type="button"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-[11px] font-cyber font-bold transition">
                        <i class="fas fa-arrow-left text-[10px]"></i> Kembali
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Satu kartu kriteria keamanan kata sandi.
     * @param {string} index
     * @param {string} title
     * @param {string} description
     * @returns {string}
     */
    function renderCriteriaCard(index, title, description) {
        return `
            <div class="rounded-xl border border-white/10 bg-slate-900/70 p-3.5">
                <div class="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/40 flex items-center justify-center text-sky-300 font-cyber font-bold text-xs mb-2">
                    ${index}
                </div>
                <h5 class="font-cyber font-bold text-xs sm:text-sm text-white leading-tight">${index}. ${title}</h5>
                <p class="text-[11px] text-slate-400 mt-1 leading-relaxed">${description}</p>
            </div>
        `;
    }

    // ========================================================================
    // 5. EVENT BINDING FORM ORIENTASI
    // ========================================================================
    function bindFormEvents() {
        const inputEl = document.getElementById('mission0-password-input');
        const errorEl = document.getElementById('mission0-error-message');
        const submitBtn = document.getElementById('mission0-submit-btn');
        const toggleBtn = document.getElementById('mission0-toggle-visibility');

        if (!inputEl || !submitBtn) return;

        inputEl.addEventListener('input', () => {
            updateLiveChecklist(inputEl.value);
            if (errorEl) errorEl.classList.add('hidden');
        });

        inputEl.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                submitBtn.click();
            }
        });

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const isVisible = inputEl.type === 'text';
                inputEl.type = isVisible ? 'password' : 'text';
                toggleBtn.innerHTML = isVisible
                    ? '<i class="fas fa-eye-slash text-xs"></i>'
                    : '<i class="fas fa-eye text-xs"></i>';
                inputEl.focus();
            });
        }

        submitBtn.addEventListener('click', () => {
            handleSubmit(inputEl, errorEl);
        });

        updateLiveChecklist(inputEl.value);
        inputEl.focus();
    }

    /**
     * Memperbarui indikator centang tiap kriteria saat pemain mengetik.
     * @param {string} value
     */
    function updateLiveChecklist(value) {
        PASSWORD_CRITERIA.forEach((criteria) => {
            const passed = criteria.test(value);
            const iconEl = document.querySelector(`[data-check-icon="${criteria.key}"]`);
            const labelEl = document.querySelector(`[data-check-label="${criteria.key}"]`);

            if (iconEl) {
                iconEl.className = passed
                    ? 'fas fa-circle-check text-emerald-400'
                    : 'fas fa-circle-xmark text-rose-400';
            }
            if (labelEl) {
                labelEl.className = passed
                    ? 'text-emerald-300'
                    : 'text-slate-400';
            }
        });
    }

    /**
     * Menangani klik tombol "SELESAIKAN ORIENTASI & BUKA CHAPTER 1".
     * @param {HTMLInputElement} inputEl
     * @param {HTMLElement|null} errorEl
     */
    function handleSubmit(inputEl, errorEl) {
        if (state.isSubmitting) return;

        const password = inputEl.value.trim();
        const result = validatePassword(password);

        if (!result.valid) {
            if (errorEl) {
                errorEl.innerHTML = buildErrorMessage(result.failed);
                errorEl.classList.remove('hidden');
            }
            inputEl.focus();
            inputEl.classList.add('border-rose-500');
            setTimeout(() => inputEl.classList.remove('border-rose-500'), 900);
            if (window.soundEngine && window.soundEngine.playBuzzer) {
                window.soundEngine.playBuzzer();
            }
            return;
        }

        state.isSubmitting = true;
        completeMission0();
    }

    // ========================================================================
    // 6. PENYELESAIAN MISI 0: KEYCARD LV.1, HUD, PINTU, & PENYIMPANAN
    // ========================================================================
    function completeMission0() {
        if (state.isCompleted) {
            state.isSubmitting = false;
            renderMissionModal(document.getElementById('minigame-content-area'));
            return;
        }

        state.isCompleted = true;
        state.hasKeycardLv1 = true;
        state.isSubmitting = false;

        closeMissionModal();
        renderMissionModalIfOpen();

        if (window.worldEngine && typeof window.worldEngine.completeRoomMission === 'function') {
            window.worldEngine.completeRoomMission(0, {
                chapter: MISSION_0.chapter,
                badgeName: MISSION_0.badgeName,
                accuracy: 100,
                xp: MISSION_0.xpReward,
                credits: MISSION_0.creditsReward
            });
            return;
        }

        if (window.soundEngine) {
            if (window.soundEngine.playUnlock) window.soundEngine.playUnlock();
            if (window.soundEngine.playSuccess) window.soundEngine.playSuccess();
        }

        applyProgressionRewards();
        showKeycardNotification();
        saveMissionProgress();
    }

    /**
     * Menaikkan progres agen: chapter 1, HUD Level 1, gembok hijau, dan pintu terbuka.
     */
    function applyProgressionRewards() {
        const engine = window.worldEngine;

        if (engine) {
            engine.currentChapter = Math.max(engine.currentChapter || 0, MISSION_0.nextChapter);
            engine.systemClearance = 100;

            // Buka status pintu kanan LOBBY & SECURITY GATE (collision ikut terhapus)
            if (typeof engine.updateDoorStates === 'function') {
                engine.updateDoorStates();
            }
            if (typeof engine.unlockDoorFromRoom === 'function') {
                engine.unlockDoorFromRoom(MISSION_0.exitRoomIndex);
            }
            if (typeof engine.updateHUD === 'function') {
                engine.updateHUD();
            }
        }

        updateAccessHudDirectly();
    }

    /**
     * Memperbarui HUD akses secara langsung (Level 1, ikon keycard, gembok hijau).
     * Dipakai juga sebagai jaring pengaman bila worldEngine belum aktif.
     */
    function updateAccessHudDirectly() {
        const levelEl = document.getElementById('hud-keycard-level-text');
        if (levelEl) {
            levelEl.textContent = `Level ${MISSION_0.keycardLevel}`;
        }

        const keycardIconEl = document.getElementById('hud-keycard-icon');
        if (keycardIconEl) {
            keycardIconEl.src = '/images/ui/03_keycard_lv1.png';
            keycardIconEl.classList.remove('hidden');
        }

        const lockedEl = document.getElementById('hud-padlock-locked');
        const unlockedEl = document.getElementById('hud-padlock-unlocked');
        if (lockedEl) lockedEl.classList.add('hidden');
        if (unlockedEl) unlockedEl.classList.remove('hidden');
    }

    // ========================================================================
    // 7. PENYIMPANAN PROGRES KE /api/save-progress
    // ========================================================================
    async function saveMissionProgress() {
        const csrfMeta = document.querySelector('meta[name="csrf-token"]');
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        if (csrfMeta) {
            headers['X-CSRF-TOKEN'] = csrfMeta.getAttribute('content');
        }

        try {
            const response = await fetch('/api/save-progress', {
                method: 'POST',
                credentials: 'same-origin',
                headers: headers,
                body: JSON.stringify({
                    chapter: MISSION_0.chapter,
                    badge_name: MISSION_0.badgeName,
                    accuracy_score: 100,
                    xp_earned: MISSION_0.xpReward,
                    credits_earned: MISSION_0.creditsReward
                })
            });

            const data = await response.json();
            if (!data.success) {
                console.warn('[Mission 0] Gagal menyimpan progres:', data.message);
            }
        } catch (error) {
            console.error('[Mission 0] Kesalahan jaringan saat menyimpan progres:', error);
        }
    }

    // ========================================================================
    // 8. BUKA & TUTUP MODAL
    // ========================================================================
    function openMissionModal() {
        const overlay = document.getElementById('modal-minigame-overlay');
        const container = document.getElementById('minigame-content-area');
        const titleEl = document.getElementById('minigame-title');
        const descEl = document.getElementById('minigame-desc');

        if (!overlay || !container) {
            console.warn('[Mission 0] Overlay mini-game tidak ditemukan di DOM.');
            return;
        }

        state.isModalOpen = true;

        if (titleEl) titleEl.textContent = 'PROLOGUE // ORIENTASI AWAL AGEN BARU';
        if (descEl) descEl.textContent = MISSION_0.subtitle;

        overlay.classList.remove('hidden');
        overlay.classList.add('flex');

        container.innerHTML = '';
        renderMissionModal(container);

        if (window.soundEngine && window.soundEngine.playClick) {
            window.soundEngine.playClick();
        }
    }

    function closeMissionModal() {
        const overlay = document.getElementById('modal-minigame-overlay');
        if (overlay) {
            overlay.classList.add('hidden');
            overlay.classList.remove('flex');
        }
        state.isModalOpen = false;

        if (window.soundEngine && window.soundEngine.playClick) {
            window.soundEngine.playClick();
        }
    }

    function renderMissionModalIfOpen() {
        if (!state.isModalOpen) return;
        const container = document.getElementById('minigame-content-area');
        if (container) renderMissionModal(container);
    }

    // ========================================================================
    // 9. NOTIFIKASI SUKSES KEYCARD
    // ========================================================================
    function showKeycardNotification() {
        const notif = document.createElement('div');
        notif.className = 'fixed top-4 right-4 z-[60] px-4 py-3 rounded-xl bg-slate-900/95 border border-emerald-400/50 text-emerald-300 font-cyber font-bold text-xs shadow-2xl shadow-emerald-900/50 flex items-center gap-2.5';
        notif.innerHTML = `
            <i class="fas fa-key text-emerald-400"></i>
            <span>Keycard Lv.1 diterima &mdash; pintu LOBBY & SECURITY GATE TERBUKA.</span>
        `;
        document.body.appendChild(notif);

        setTimeout(() => {
            notif.style.transition = 'opacity 0.5s ease';
            notif.style.opacity = '0';
            setTimeout(() => notif.remove(), 500);
        }, 3200);
    }

    // ========================================================================
    // 10. DETEKSI PENUTUPAN OVERLAY DARI LUAR MODUL
    // ========================================================================
    function bindOverlayCloseWatcher() {
        const closeBtn = document.getElementById('btn-close-minigame');
        if (!closeBtn) return;
        closeBtn.addEventListener('click', () => {
            state.isModalOpen = false;
        });
    }

    // ========================================================================
    // 11. EKSPOR KE window.GameMissions
    // ========================================================================
    window.GameMissions = window.GameMissions || {};
    window.GameMissions.mission0 = {
        config: MISSION_0,
        criteria: PASSWORD_CRITERIA,
        state: state,
        openModal: openMissionModal,
        closeModal: closeMissionModal,
        validatePassword: validatePassword,
        isCompleted: () => state.isCompleted,
        hasKeycardLv1: () => state.hasKeycardLv1
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindOverlayCloseWatcher);
    } else {
        bindOverlayCloseWatcher();
    }

})();
