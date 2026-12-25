/**
 * ==============================================================================
 * File: assets/js/ui/UIController.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Kontroler Antarmuka Layar Penuh (Gatekeeper Login, Title Screen,
 *            Agent Locker, Leaderboard, Case Notebook, & Integrasi 2D World Engine)
 * Sesuai Storyboard: SC-01, SC-01B, & Eksplorasi Interior Markas (SC-01C s.d. SC-05)
 * ==============================================================================
 */

class UIController {
    constructor() {
        this.currentUser = null;
        this.activeScreen = 'screen-login'; // 'screen-login' | 'screen-title' | 'screen-game'
        this._shownIosFullscreenToast = false;
        this._iosToastTimer = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.initCanvasBackground();
        this.checkExistingSession();
    }

    /**
     * Daftarkan event listener untuk input, tombol, dan shortcut keyboard
     */
    bindEvents() {
        // Event ketikan mekanikal pada input login
        const loginInputs = document.querySelectorAll('#screen-login input');
        loginInputs.forEach(input => {
            input.addEventListener('keydown', (e) => {
                if (e.key !== 'Enter') {
                    window.soundEngine.playType();
                }
            });
        });

        // Submit form login
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Tombol-tombol Title Screen
        const btnStartMission = document.getElementById('btn-start-mission');
        if (btnStartMission) {
            btnStartMission.addEventListener('click', () => {
                window.soundEngine.playClick();
                this.handleStartMission();
            });
        }

        const btnLocker = document.getElementById('btn-open-locker');
        if (btnLocker) {
            btnLocker.addEventListener('click', () => {
                window.soundEngine.playClick();
                this.openLockerModal();
            });
        }

        const btnLeaderboard = document.getElementById('btn-open-leaderboard');
        if (btnLeaderboard) {
            btnLeaderboard.addEventListener('click', () => {
                window.soundEngine.playClick();
                this.openLeaderboardModal();
            });
        }

        const btnSettings = document.getElementById('btn-open-settings');
        if (btnSettings) {
            btnSettings.addEventListener('click', () => {
                window.soundEngine.playClick();
                this.openSettingsModal();
            });
        }

        const btnLogout = document.getElementById('btn-logout');
        if (btnLogout) {
            btnLogout.addEventListener('click', () => {
                window.soundEngine.playClick();
                this.handleLogout();
            });
        }

        // Cache referensi ikon HUD untuk dipakai method class UIController
        this.hudElements = {
            keycardIcon: document.getElementById('hud-keycard-icon'),
            padlockLocked: document.getElementById('hud-padlock-locked'),
            padlockUnlocked: document.getElementById('hud-padlock-unlocked'),
            questIcon: document.getElementById('hud-quest-icon'),
            intelIcon: document.getElementById('hud-intel-icon'),
            droneIcon: document.getElementById('hud-drone-icon')
        };

        // Tombol HUD In-Game
        const btnOpenNotebook = document.getElementById('btn-open-notebook');
        if (btnOpenNotebook) {
            btnOpenNotebook.addEventListener('click', () => {
                if (window.worldEngine) {
                    window.worldEngine.toggleCaseNotebook();
                }
            });
        }

        const btnExitToTitle = document.getElementById('btn-exit-to-title');
        if (btnExitToTitle) {
            btnExitToTitle.addEventListener('click', () => {
                window.soundEngine.playClick();
                this.handleExitToTitle();
            });
        }

        // Pengaturan Audio Slider & Toggles
        const sfxSlider = document.getElementById('slider-sfx');
        if (sfxSlider) {
            sfxSlider.addEventListener('input', (e) => {
                window.soundEngine.setSFXVolume(e.target.value);
            });
            sfxSlider.addEventListener('change', () => {
                window.soundEngine.playClick();
            });
        }

        const bgmSlider = document.getElementById('slider-bgm');
        if (bgmSlider) {
            bgmSlider.addEventListener('input', (e) => {
                window.soundEngine.setBGMVolume(e.target.value);
            });
        }

        const toggleBgmBtn = document.getElementById('btn-toggle-bgm');
        if (toggleBgmBtn) {
            toggleBgmBtn.addEventListener('click', () => {
                const isPlaying = window.soundEngine.toggleBGM();
                toggleBgmBtn.textContent = isPlaying ? 'ON' : 'OFF';
                toggleBgmBtn.className = isPlaying 
                    ? 'px-3 py-1 text-xs font-bold rounded bg-emerald-500 text-slate-900'
                    : 'px-3 py-1 text-xs font-bold rounded bg-slate-700 text-slate-300';
            });
        }

        // Toggle Password Visibility
        const togglePassBtn = document.getElementById('btn-toggle-password');
        const passInput = document.getElementById('login-password');
        if (togglePassBtn && passInput) {
            togglePassBtn.addEventListener('click', () => {
                const isPass = passInput.type === 'password';
                passInput.type = isPass ? 'text' : 'password';
                togglePassBtn.innerHTML = isPass ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
                window.soundEngine.playClick();
            });
        }

        // Modal Close Buttons
        document.querySelectorAll('[data-close-modal]').forEach(btn => {
            btn.addEventListener('click', () => {
                window.soundEngine.playClick();
                this.closeAllModals();
            });
        });

        // Tutup modal jika klik di luar box (backdrop)
        document.querySelectorAll('.cyber-modal-backdrop').forEach(backdrop => {
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) {
                    window.soundEngine.playClick();
                    this.closeAllModals();
                }
            });
        });

        // Tombol Fullscreen Hybrid (pojok kanan atas Title Screen & HUD Game)
        const fullscreenBtns = document.querySelectorAll('.js-fullscreen-toggle, #btn-toggle-fullscreen, #btn-hud-fullscreen');
        fullscreenBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Panggil toggleFullscreen secara sinkron tepat di dalam event click agar diizinkan mobile browser
                this.toggleFullscreen(e);
                try {
                    if (window.soundEngine) window.soundEngine.playClick();
                } catch (audioErr) {}
            });
        });

        ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach(evt => {
            document.addEventListener(evt, () => {
                this.syncFullscreenUI();
                try {
                    window.dispatchEvent(new Event('resize'));
                } catch (e) {}
            });
        });
        this.syncFullscreenUI();
    }

    /**
     * Mengambil elemen yang sedang berada dalam mode native fullscreen lintas prefix browser
     */
    getNativeFullscreenElement() {
        return document.fullscreenElement
            || document.webkitFullscreenElement
            || document.mozFullScreenElement
            || document.msFullscreenElement
            || null;
    }

    /**
     * Hybrid Fullscreen Handler: mendukung Desktop, Android Chrome, & fallback WebKit/iPhone
     * Dipanggil langsung secara sinkron dari event click (tanpa await / setTimeout sebelumnya)
     */
    toggleFullscreen() {
        const root = document.documentElement;
        const nativeFsEl = this.getNativeFullscreenElement();
        const isPseudoActive = Boolean(
            root?.classList?.contains('is-pseudo-fullscreen')
            || document.body?.classList?.contains('is-pseudo-fullscreen')
        );

        if (nativeFsEl || isPseudoActive) {
            if (nativeFsEl) {
                try {
                    const exitMethod = document.exitFullscreen
                        || document.webkitExitFullscreen
                        || document.mozCancelFullScreen
                        || document.msExitFullscreen;
                    if (typeof exitMethod === 'function') {
                        const exitResult = exitMethod.call(document);
                        if (exitResult && typeof exitResult.catch === 'function') {
                            exitResult.catch(() => {});
                        }
                    }
                } catch (e) {
                    console.warn('[UIController] Exit fullscreen fallback:', e);
                }
            }

            root?.classList?.remove('is-pseudo-fullscreen');
            document.body?.classList?.remove('is-pseudo-fullscreen');

            try {
                if (screen.orientation && typeof screen.orientation.unlock === 'function') {
                    screen.orientation.unlock();
                }
            } catch (e) {}

            this.syncFullscreenUI();
            try {
                window.dispatchEvent(new Event('resize'));
            } catch (e) {}
            return;
        }

        const lockMobileLandscape = () => {
            try {
                const isMobile = (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches)
                    || window.innerWidth <= 900;
                if (isMobile && screen.orientation && typeof screen.orientation.lock === 'function') {
                    const lockPromise = screen.orientation.lock('landscape');
                    if (lockPromise && typeof lockPromise.catch === 'function') {
                        lockPromise.catch(() => {});
                    }
                }
            } catch (e) {}
        };

        // Panggil native fullscreen API secara sinkron di callstack user click
        try {
            let fsPromise = null;

            if (typeof root.requestFullscreen === 'function') {
                try {
                    fsPromise = root.requestFullscreen({ navigationUI: 'hide' });
                } catch (optErr) {
                    fsPromise = root.requestFullscreen();
                }
            } else if (typeof root.webkitRequestFullscreen === 'function') {
                fsPromise = root.webkitRequestFullscreen();
            } else if (typeof root.msRequestFullscreen === 'function') {
                fsPromise = root.msRequestFullscreen();
            } else if (typeof root.mozRequestFullScreen === 'function') {
                fsPromise = root.mozRequestFullScreen();
            } else {
                // Native Fullscreen API tidak tersedia (mis. iPhone Safari / Chrome iOS WebKit)
                this.activatePseudoFullscreenFallback(true);
                return;
            }

            if (fsPromise && typeof fsPromise.then === 'function') {
                fsPromise.then(() => {
                    lockMobileLandscape();
                    this.syncFullscreenUI();
                    try {
                        window.dispatchEvent(new Event('resize'));
                    } catch (e) {}
                }).catch((err) => {
                    console.warn('[UIController] Native fullscreen rejected, menggunakan pseudo-fullscreen:', err);
                    this.activatePseudoFullscreenFallback(true);
                });
            } else {
                // Safari lama yang tidak mengembalikan Promise dari webkitRequestFullscreen
                lockMobileLandscape();
                this.syncFullscreenUI();
                try {
                    window.dispatchEvent(new Event('resize'));
                } catch (e) {}
            }
        } catch (err) {
            console.warn('[UIController] Fullscreen API error, mengaktifkan fallback:', err);
            this.activatePseudoFullscreenFallback(true);
        }
    }

    /**
     * Fallback layar penuh khusus iPhone / iOS WebKit atau browser yang menolak Fullscreen API
     */
    activatePseudoFullscreenFallback(showIosTip = true) {
        const root = document.documentElement;
        root?.classList?.add('is-pseudo-fullscreen');
        document.body?.classList?.add('is-pseudo-fullscreen');

        try {
            window.scrollTo(0, 1);
        } catch (e) {}

        this.syncFullscreenUI();
        try {
            window.dispatchEvent(new Event('resize'));
        } catch (e) {}

        if (showIosTip && !this._shownIosFullscreenToast) {
            this._shownIosFullscreenToast = true;
            this.showFullscreenIosToast();
        }
    }

    /**
     * Toast petunjuk singkat sekali pakai untuk iPhone / iOS WebKit (non-blocking, auto-hide 5s)
     */
    showFullscreenIosToast() {
        let toast = document.getElementById('fullscreen-ios-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'fullscreen-ios-toast';
            toast.setAttribute('role', 'status');
            toast.className = 'px-3.5 py-2.5 rounded-xl bg-slate-900/95 border border-sky-400/50 text-sky-100 text-xs font-code shadow-2xl backdrop-blur-md flex items-center gap-2 transition-opacity duration-300';
            toast.innerHTML = '<i class="fas fa-mobile-screen-button text-sky-400 flex-shrink-0"></i><span>Di iPhone: ketuk <strong>Bagikan</strong> &rarr; <strong>Tambah ke Layar Utama</strong> untuk layar penuh tanpa address bar.</span>';
            document.body.appendChild(toast);
        }

        toast.style.opacity = '1';
        toast.classList.remove('hidden');

        if (this._iosToastTimer) {
            clearTimeout(this._iosToastTimer);
        }
        this._iosToastTimer = setTimeout(() => {
            if (toast) {
                toast.style.opacity = '0';
                setTimeout(() => {
                    if (toast) toast.classList.add('hidden');
                }, 300);
            }
        }, 5000);
    }

    /**
     * Menyinkronkan ikon ([ ] <-> compress) & status aktif seluruh tombol fullscreen
     */
    syncFullscreenUI() {
        const root = document.documentElement;
        const isActive = Boolean(
            this.getNativeFullscreenElement()
            || root?.classList?.contains('is-pseudo-fullscreen')
            || document.body?.classList?.contains('is-pseudo-fullscreen')
        );

        const buttons = document.querySelectorAll('.js-fullscreen-toggle, #btn-toggle-fullscreen, #btn-hud-fullscreen');
        buttons.forEach(btn => {
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            btn.title = isActive ? 'Keluar dari Layar Penuh' : 'Perbesar Layar (Fullscreen)';
            btn.classList.toggle('is-fullscreen-active', isActive);
            const icon = btn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-expand', !isActive);
                icon.classList.toggle('fa-compress', isActive);
            }
        });
    }

    /**
     * Memeriksa apakah ada sesi login aktif saat halaman pertama dibuka
     */
    async checkExistingSession() {
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
            const res = await fetch('/api/auth?action=check', {
                credentials: 'same-origin',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                }
            });
            if (!res.ok) {
                this.switchScreen('screen-login');
                return;
            }
            const data = await res.json();
            if (data.success && data.data && data.data.logged_in && data.data.user) {
                this.currentUser = this.normalizeAndMergeUserProgress(data.data.user);
                this.updateProfileCard(this.currentUser);
                this.switchScreen('screen-title');
            } else {
                this.switchScreen('screen-login');
            }
        } catch (e) {
            console.warn('[UIController] Session check failed:', e);
            this.switchScreen('screen-login');
        }
    }

    /**
     * Transisi antar layar (Single-screen state machine)
     */
    switchScreen(screenId) {
        this.activeScreen = screenId;
        const screens = ['screen-login', 'screen-title', 'screen-game'];
        screens.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                if (id === screenId) {
                    el.classList.remove('hidden');
                    el.classList.add('flex');
                    el.style.display = (id === 'screen-game') ? 'block' : 'flex';
                } else {
                    el.classList.add('hidden');
                    el.classList.remove('flex');
                    el.style.display = 'none';
                }
            }
        });

        if (screenId === 'screen-title' && window.soundEngine && typeof window.soundEngine.startAmbientBGM === 'function') {
            try {
                window.soundEngine.startAmbientBGM();
            } catch (e) {
                console.warn('[UIController] Ambient BGM start failed:', e);
            }
        }
    }

    /**
     * Menangani proses login & autentikasi
     */
    async handleLogin() {
        const nisnInput = document.getElementById('login-nisn');
        const passInput = document.getElementById('login-password');
        const nameInput = document.getElementById('login-name');
        const authModeEl = document.getElementById('auth-mode');
        const submitBtn = document.getElementById('btn-authenticate');
        const padlock = document.getElementById('padlock-icon');
        const bootBar = document.getElementById('booting-bar-container');
        const bootFill = document.getElementById('booting-bar-fill');
        const aiMessage = document.getElementById('ai-feedback-message');
        const terminalBox = document.getElementById('terminal-auth-box');

        const authMode = (authModeEl && authModeEl.value === 'register') ? 'register' : 'login';
        const defaultBtnLabel = authMode === 'register' ? 'DAFTAR & MASUK' : 'AUTHENTICATE';
        const restoreSubmitButton = (label = defaultBtnLabel) => {
            if (!submitBtn) return;
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<i class="fas fa-fingerprint mr-2"></i> <span id="btn-auth-text">${label}</span>`;
        };

        const nisn = nisnInput ? nisnInput.value.trim() : '';
        const password = passInput ? passInput.value.trim() : '';
        const namaLengkap = nameInput ? nameInput.value.trim() : '';

        if (!nisn || !password || (authMode === 'register' && !namaLengkap)) {
            if (terminalBox) {
                terminalBox.classList.add('shake-error');
                setTimeout(() => terminalBox.classList.remove('shake-error'), 400);
            }
            if (window.soundEngine) window.soundEngine.playBuzzer();
            if (aiMessage) {
                aiMessage.innerHTML = authMode === 'register'
                    ? '<span class="text-rose-400 font-semibold">Data Belum Lengkap:</span> Mohon isi NISN, Nama Lengkap, dan kata sandi protokol keamanan.'
                    : '<span class="text-rose-400 font-semibold">Akses Ditolak:</span> Mohon isi NISN/ID Agen dan kata sandi protokol keamanan.';
            }
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> MEMVERIFIKASI...';
        }

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
            const authPayload = {
                action: authMode,
                nisn: nisn,
                password: password
            };
            if (authMode === 'register') {
                authPayload.nama_lengkap = namaLengkap;
            }

            const response = await fetch('/api/auth', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify(authPayload)
            });

            let result = null;
            try {
                result = await response.json();
            } catch (parseErr) {
                throw new Error(`Respons server bukan JSON valid (HTTP ${response.status}).`);
            }

            if (response.ok && result && result.success && result.data && result.data.user) {
                this.currentUser = result.data.user;
                const agentDisplayName = this.currentUser.nama_lengkap || this.currentUser.name || nisn;

                try {
                    if (padlock) padlock.classList.add('padlock-unlocked');
                    if (window.soundEngine) {
                        window.soundEngine.playUnlock();
                        window.soundEngine.playSuccess();
                    }
                } catch (fxErr) {
                    console.warn('[UIController] Auth sound/icon warning:', fxErr);
                }

                if (bootBar && bootFill) {
                    bootBar.classList.remove('hidden');
                    bootFill.style.width = '0%';
                    setTimeout(() => { bootFill.style.width = '100%'; }, 50);
                }

                if (aiMessage) {
                    aiMessage.innerHTML = `<span class="text-emerald-400 font-semibold">Autentikasi Diterima:</span> Selamat datang, Agen ${agentDisplayName}. Menginisialisasi sistem...`;
                }

                setTimeout(() => {
                    try {
                        this.currentUser = this.normalizeAndMergeUserProgress(this.currentUser);
                        this.updateProfileCard(this.currentUser);
                        this.switchScreen('screen-title');
                        restoreSubmitButton('AUTHENTICATE');
                        if (padlock) padlock.classList.remove('padlock-unlocked');
                        if (bootBar) bootBar.classList.add('hidden');
                    } catch (transitionErr) {
                        console.error('[UIController] Post-login transition error:', transitionErr);
                        if (bootBar) bootBar.classList.add('hidden');
                        if (padlock) padlock.classList.remove('padlock-unlocked');
                        restoreSubmitButton(defaultBtnLabel);
                        if (aiMessage) {
                            aiMessage.innerHTML = `<span class="text-rose-400 font-semibold">Gagal Masuk ke Game:</span> ${transitionErr.message || 'Kesalahan inisialisasi antarmuka.'}`;
                        }
                    }
                }, 900);

            } else if (response.ok && result && result.success) {
                // Registrasi berhasil tanpa auto-login dari backend: pindah ke tab LOGIN & isi NISN
                if (typeof window.switchAuthTab === 'function') {
                    window.switchAuthTab('login');
                } else {
                    const tabLogin = document.getElementById('tab-login');
                    if (tabLogin) tabLogin.click();
                }
                if (nisnInput) nisnInput.value = nisn;
                if (passInput) passInput.value = '';
                if (aiMessage) {
                    aiMessage.innerHTML = `<span class="text-emerald-400 font-semibold">Registrasi Berhasil:</span> ${result.message || 'Akun agen berhasil dibuat. Silakan login menggunakan NISN dan kata sandi Anda.'}`;
                }
                restoreSubmitButton('AUTHENTICATE');

            } else {
                console.warn('[UIController] Auth rejected:', response.status, result);
                if (window.soundEngine) window.soundEngine.playBuzzer();
                if (terminalBox) {
                    terminalBox.classList.add('shake-error');
                    terminalBox.classList.add('cyber-border-red');
                    setTimeout(() => {
                        terminalBox.classList.remove('shake-error');
                        terminalBox.classList.remove('cyber-border-red');
                    }, 600);
                }

                const errReason = result?.details?.reason || '';
                let feedbackText = result?.message || `Akses ditolak oleh firewall sistem (HTTP ${response.status}).`;

                if (errReason === 'WEAK_PASSWORD') {
                    feedbackText = `<span class="text-amber-400 font-semibold"><i class="fas fa-triangle-exclamation mr-1"></i> Sandi Lemah:</span> ${result.message}`;
                } else if (errReason === 'WRONG_PASSWORD') {
                    feedbackText = `<span class="text-rose-400 font-semibold"><i class="fas fa-shield-xmark mr-1"></i> Akses Ditolak:</span> Kata sandi tidak cocok. Silakan coba kembali.`;
                }

                if (aiMessage) aiMessage.innerHTML = feedbackText;
                restoreSubmitButton(defaultBtnLabel);
            }
        } catch (err) {
            console.error('[UIController] handleLogin error:', err);
            if (window.soundEngine) window.soundEngine.playBuzzer();
            if (aiMessage) {
                aiMessage.innerHTML = `<span class="text-rose-400 font-semibold">Kesalahan Jaringan/Sistem:</span> ${err.message || 'Gagal menghubungi server.'}`;
            }
            restoreSubmitButton(defaultBtnLabel);
        }
    }

    normalizeAndMergeUserProgress(user) {
        if (!user || typeof user !== 'object') return user;
        const normalized = { ...user };
        const baseLvl = Math.max(
            Number(user.unlocked_level ?? 0) || 0,
            Number(user.keycard_level ?? 0) || 0,
            Number(user.current_chapter ?? 0) || 0
        );
        normalized.current_chapter = baseLvl;
        normalized.unlocked_level = baseLvl;
        normalized.keycard_level = baseLvl;

        try {
            if (typeof localStorage !== 'undefined') {
                const uid = user.id ?? 'guest';
                const nisn = user.nisn ? String(user.nisn).replace(/[^a-zA-Z0-9_-]/g, '') : 'anon';
                const key = `cyber_sleuth_progress_v2_u_${uid}_n_${nisn}`;
                const raw = localStorage.getItem(key);
                if (raw) {
                    const local = JSON.parse(raw);
                    const localLvl = Math.max(
                        Number(local?.unlockedLevel ?? 0) || 0,
                        Number(local?.keycardLevel ?? 0) || 0
                    );
                    const mergedLvl = Math.max(baseLvl, localLvl);
                    normalized.current_chapter = mergedLvl;
                    normalized.unlocked_level = mergedLvl;
                    normalized.keycard_level = mergedLvl;
                    if (local?.credits !== undefined) {
                        normalized.cyber_credits = Math.max(Number(user.cyber_credits ?? 0) || 0, Number(local.credits ?? 0) || 0);
                    }
                }
            }
        } catch (e) {}

        return normalized;
    }

    /**
     * Memperbarui informasi Profil Agen di pojok kiri atas Title Screen
     */
    updateProfileCard(user) {
        if (!user || typeof user !== 'object') return;
        const nameEl = document.getElementById('profile-agent-name');
        const nisnEl = document.getElementById('profile-agent-nisn');
        const rankEl = document.getElementById('profile-agent-rank');
        const xpEl = document.getElementById('profile-agent-xp');
        const creditsEl = document.getElementById('profile-agent-credits');
        const avatarEl = document.getElementById('profile-agent-avatar');
        const chapterEl = document.getElementById('profile-agent-chapter');

        const displayName = user.nama_lengkap || user.name || 'Agen Rekrutan';
        const displayNisn = user.nisn || '-';
        const rankName = user.rank_info?.name || 'Trainee';
        const rankColor = user.rank_info?.badge_color || '#38BDF8';
        const xpValue = Number(user.sleuth_xp ?? 0) || 0;
        const creditsValue = Number(user.cyber_credits ?? 0) || 0;
        const selectedChar = (typeof user.selected_character === 'string' && user.selected_character.trim())
            ? user.selected_character.trim()
            : 'AG-01';
        const ch = Math.max(
            Number(user.unlocked_level ?? 0) || 0,
            Number(user.keycard_level ?? 0) || 0,
            Number(user.current_chapter ?? 0) || 0
        );

        if (nameEl) nameEl.textContent = displayName;
        if (nisnEl) nisnEl.textContent = `NISN: ${displayNisn}`;
        if (rankEl) {
            rankEl.textContent = rankName;
            rankEl.style.color = rankColor;
        }
        if (xpEl) xpEl.textContent = xpValue.toLocaleString();
        if (creditsEl) creditsEl.textContent = creditsValue.toLocaleString();
        if (avatarEl) {
            avatarEl.textContent = selectedChar.replace('AG-', '');
        }
        if (chapterEl) {
            chapterEl.textContent = ch === 0 ? 'Prologue: Security Gate' : `Chapter ${ch}`;
        }
    }

    /**
     * Method HUD publik agar dapat dipanggil langsung oleh WorldEngine
     */
    updateKeycardIcon(level) {
        const el = this.hudElements?.keycardIcon || document.getElementById('hud-keycard-icon');
        if (!el) return;

        const iconMap = {
            1: '/images/ui/03_keycard_lv1.png',
            2: '/images/ui/04_keycard_lv2.png',
            3: '/images/ui/05_keycard_lv3.png'
        };

        if (!level || level < 1) {
            el.classList.add('hidden');
            return;
        }

        el.src = iconMap[level] || iconMap[3];
        el.alt = `Keycard Level ${level}`;
        el.title = `Keycard Lv.${level}`;
        el.classList.remove('hidden');
    }

    updatePadlockStatus(isLocked) {
        const lockedEl = this.hudElements?.padlockLocked || document.getElementById('hud-padlock-locked');
        const unlockedEl = this.hudElements?.padlockUnlocked || document.getElementById('hud-padlock-unlocked');
        if (lockedEl) lockedEl.classList.toggle('hidden', !isLocked);
        if (unlockedEl) unlockedEl.classList.toggle('hidden', isLocked);
    }

    setQuestIcon(visible) {
        const el = this.hudElements?.questIcon || document.getElementById('hud-quest-icon');
        if (!el) return;
        const wrapper = el.parentElement;
        if (wrapper && wrapper.classList) {
            wrapper.classList.toggle('hidden', !visible);
        } else {
            el.classList.toggle('hidden', !visible);
        }
    }

    setIntelIcon(visible) {
        const el = this.hudElements?.intelIcon || document.getElementById('hud-intel-icon');
        if (!el) return;
        el.classList.toggle('hidden', !visible);
    }

    updateDroneIcon(angle = 0) {
        const el = this.hudElements?.droneIcon || document.getElementById('hud-drone-icon');
        if (el) {
            el.style.transform = `rotate(${angle}deg)`;
        }
    }

    updateCreditsHUD(credits) {
        const hudCreditsEl = document.getElementById('hud-credits-text');
        if (hudCreditsEl) {
            hudCreditsEl.textContent = Number(credits || 0).toLocaleString();
        }
        if (this.currentUser) {
            this.currentUser.cyber_credits = Number(credits || 0);
            this.updateProfileCard(this.currentUser);
        }
    }

    getCharacterPreviewPath(code) {
        const previewMap = {
            'AG-01': '/images/characters/01_AG01_rookie_front.png',
            'AG-02': '/images/characters/05_AG02_netrunner_front1.png',
            'AG-03': '/images/characters/07_AG03_crypto_front.png',
            'AG-04': '/images/characters/08_AG04_architect_front.png',
            'AG-05': '/images/characters/21_AG05_phantom_front.png'
        };
        if (previewMap[code]) return previewMap[code];
        const info = window.AssetConfig?.getCharacterFrameInfo?.(code, 'front', 0);
        return info?.path || previewMap['AG-01'];
    }

    syncCharacterToWorldEngine(code) {
        if (!window.worldEngine) return;
        if (typeof window.worldEngine.setPlayerCharacter === 'function') {
            window.worldEngine.setPlayerCharacter(code);
        } else {
            window.worldEngine.player.characterCode = code;
            window.worldEngine.player.characterId = code;
            window.worldEngine.player.avatarCode = code;
            window.worldEngine.setPlayerAccentByCode(code);
        }
        if (typeof window.worldEngine.render === 'function' && window.worldEngine.ctx) {
            window.worldEngine.render();
        }
    }

    /**
     * Membuka Modal Agent Locker (Ganti & Beli Karakter AG-01 s.d. AG-05)
     */
    async openLockerModal() {
        const modal = document.getElementById('modal-locker');
        const grid = document.getElementById('locker-character-grid');
        const userBalanceEl = document.getElementById('locker-user-credits');

        if (!modal || !grid) return;
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        grid.innerHTML = '<div class="col-span-full py-12 text-center text-sky-400"><i class="fas fa-circle-notch fa-spin text-3xl"></i><p class="mt-2 text-sm font-code">Memuat inventaris karakter...</p></div>';

        try {
            const res = await fetch('/api/character?action=list', {
                credentials: 'same-origin',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    'Accept': 'application/json'
                }
            });
            const data = await res.json();

            if (data.success && data.data) {
                const characters = data.data.characters || [];
                const userCredits = data.data.user?.cyber_credits || 0;

                if (userBalanceEl) userBalanceEl.textContent = Number(userCredits).toLocaleString();

                grid.innerHTML = '';
                characters.forEach(char => {
                    const card = document.createElement('div');
                    card.className = `relative p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
                        char.is_selected 
                            ? 'bg-sky-950/60 border-sky-400 shadow-lg shadow-sky-500/20' 
                            : char.is_unlocked 
                                ? 'bg-slate-800/80 border-slate-700 hover:border-sky-500/60' 
                                : 'bg-slate-900/90 border-slate-800 opacity-80'
                    }`;

                    let buttonHtml = '';
                    if (char.is_selected) {
                        buttonHtml = `<button disabled class="w-full py-2 px-3 text-xs font-cyber font-bold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default"><i class="fas fa-check-circle mr-1"></i> AKTIF</button>`;
                    } else if (char.is_unlocked) {
                        buttonHtml = `<button onclick="window.uiController.selectCharacter('${char.code}')" class="w-full py-2 px-3 text-xs font-cyber font-bold rounded bg-sky-600 hover:bg-sky-500 text-white transition cyber-btn"><i class="fas fa-user-check mr-1"></i> GUNAKAN</button>`;
                    } else if (char.can_unlock && char.credit_cost > 0) {
                        buttonHtml = `<button onclick="window.uiController.buyCharacter('${char.code}', ${char.credit_cost})" class="w-full py-2 px-3 text-xs font-cyber font-bold rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition cyber-btn"><i class="fas fa-coins mr-1"></i> BELI (${char.credit_cost})</button>`;
                    } else if (char.can_unlock && char.credit_cost === 0) {
                        buttonHtml = `<button onclick="window.uiController.claimCharacter('${char.code}')" class="w-full py-2 px-3 text-xs font-cyber font-bold rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition cyber-btn"><i class="fas fa-gift mr-1"></i> KLAIM KARAKTER</button>`;
                    } else {
                        buttonHtml = `<button disabled class="w-full py-2 px-3 text-xs font-cyber font-semibold rounded bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed"><i class="fas fa-lock mr-1"></i> TERKUNCI</button>`;
                    }

                    const previewSrc = this.getCharacterPreviewPath(char.code);
                    const badgeNum = String(char.code || 'AG-01').replace('AG-', '');

                    card.innerHTML = `
                        <div>
                            <div class="flex items-center justify-between mb-3">
                                <span class="text-xs font-code font-bold px-2 py-0.5 rounded" style="background-color: ${char.color_accent}25; color: ${char.color_accent}; border: 1px solid ${char.color_accent}60">
                                    ${char.code}
                                </span>
                                ${char.is_selected ? '<span class="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-[10px] font-bold text-sky-300 uppercase tracking-wider">DIPAKAI</span>' : ''}
                            </div>
                            <div class="h-28 flex items-center justify-center bg-slate-950/60 rounded-lg mb-3 border border-slate-800 overflow-hidden">
                                <img src="${previewSrc}" alt="${char.name}" style="image-rendering: pixelated;"
                                    class="w-20 h-24 object-contain drop-shadow-[0_4px_10px_rgba(15,23,42,0.85)]"
                                    onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');">
                                <div class="hidden w-16 h-16 rounded-full flex items-center justify-center text-2xl font-cyber font-bold shadow-inner" style="background-color: ${char.color_accent}30; color: ${char.color_accent}; border: 2px solid ${char.color_accent}">
                                    ${badgeNum}
                                </div>
                            </div>
                            <h4 class="text-sm font-cyber font-bold text-white mb-1">${char.name}</h4>
                            <p class="text-xs text-slate-400 leading-relaxed mb-3 line-clamp-2">${char.description}</p>
                            <div class="text-[11px] font-code mb-3 p-2 rounded bg-slate-950/40 text-slate-400 border border-slate-800/80">
                                <span class="text-slate-500">Syarat:</span> ${char.unlock_reason}
                            </div>
                        </div>
                        <div>${buttonHtml}</div>
                    `;

                    grid.appendChild(card);
                });
            }
        } catch (e) {
            grid.innerHTML = '<div class="col-span-full py-8 text-center text-rose-400">Gagal memuat katalog karakter.</div>';
        }
    }

    /**
     * Memilih karakter yang sudah dimiliki
     */
    async selectCharacter(code) {
        window.soundEngine.playClick();
        try {
            const res = await fetch('/api/character', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ action: 'select', character_code: code })
            });
            const data = await res.json();
            if (data.success) {
                window.soundEngine.playSuccess();
                if (this.currentUser) {
                    this.currentUser.selected_character = code;
                    this.updateProfileCard(this.currentUser);
                }
                this.syncCharacterToWorldEngine(code);
                this.openLockerModal();
            } else {
                window.soundEngine.playBuzzer();
                alert(data.message);
            }
        } catch (e) {
            window.soundEngine.playBuzzer();
        }
    }

    /**
     * Membeli karakter dengan Cyber Credits
     */
    async buyCharacter(code, cost) {
        if (!confirm(`Konfirmasi pembelian karakter ${code} seharga ${cost} Cyber Credits?`)) return;
        window.soundEngine.playClick();
        try {
            const res = await fetch('/api/character', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ action: 'buy', character_code: code })
            });
            const data = await res.json();
            if (data.success) {
                window.soundEngine.playSuccess();
                if (data.data?.user && this.currentUser) {
                    this.currentUser.cyber_credits = data.data.user.cyber_credits;
                    this.currentUser.selected_character = data.data.user.selected_character;
                    this.updateProfileCard(this.currentUser);
                }
                this.syncCharacterToWorldEngine(code);
                this.openLockerModal();
            } else {
                window.soundEngine.playBuzzer();
                alert(data.message);
            }
        } catch (e) {
            window.soundEngine.playBuzzer();
        }
    }

    claimCharacter(code) {
        this.buyCharacter(code, 0);
    }

    /**
     * Membuka Modal Leaderboard Real-Time
     */
    async openLeaderboardModal() {
        const modal = document.getElementById('modal-leaderboard');
        const tbody = document.getElementById('leaderboard-tbody');
        const myRankEl = document.getElementById('leaderboard-my-rank-banner');

        if (!modal || !tbody) return;
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        tbody.innerHTML = '<tr><td colspan="5" class="py-12 text-center text-sky-400"><i class="fas fa-circle-notch fa-spin text-2xl"></i><p class="mt-2 text-xs font-code">Mengambil data papan peringkat kelas...</p></td></tr>';

        try {
            const res = await fetch('/api/leaderboard', {
                credentials: 'same-origin',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    'Accept': 'application/json'
                }
            });
            const data = await res.json();

            if (data.success && data.data) {
                const list = data.data.leaderboard || [];
                const myRank = data.data.my_rank;

                if (myRank && myRankEl) {
                    myRankEl.classList.remove('hidden');
                    myRankEl.innerHTML = `
                        <div class="flex items-center justify-between text-xs font-code">
                            <span class="text-slate-300">Peringkat Anda di Kelas: <strong class="text-sky-400 font-cyber text-sm">#${myRank.position}</strong></span>
                            <span class="text-slate-300">Total Sleuth XP: <strong class="text-amber-400 font-cyber text-sm">${myRank.sleuth_xp} XP</strong></span>
                            <span class="text-slate-300">Rata-rata Akurasi: <strong class="text-emerald-400 font-cyber text-sm">${myRank.accuracy_avg}%</strong></span>
                        </div>
                    `;
                }

                tbody.innerHTML = '';
                if (list.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-slate-400 text-xs">Belum ada siswa yang menyelesaikan misi.</td></tr>';
                    return;
                }

                list.forEach(item => {
                    const tr = document.createElement('tr');
                    tr.className = `border-b border-slate-800/60 transition ${
                        item.is_me ? 'bg-sky-950/40 font-semibold' : 'hover:bg-slate-800/40'
                    }`;

                    let rankBadge = '';
                    if (item.rank === 1) {
                        rankBadge = '<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-400/40">1</span>';
                    } else if (item.rank === 2) {
                        rankBadge = '<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-300 text-slate-950 font-bold text-xs shadow-md shadow-slate-300/40">2</span>';
                    } else if (item.rank === 3) {
                        rankBadge = '<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700 text-white font-bold text-xs shadow-md shadow-amber-700/40">3</span>';
                    } else {
                        rankBadge = `<span class="inline-block text-slate-400 font-code text-xs px-2">#${item.rank}</span>`;
                    }

                    tr.innerHTML = `
                        <td class="py-3 px-3 text-center">${rankBadge}</td>
                        <td class="py-3 px-3">
                            <div class="flex items-center space-x-2">
                                <span class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold font-cyber" style="background-color: ${item.character_color}30; color: ${item.character_color}; border: 1px solid ${item.character_color}">
                                    ${item.selected_character ? item.selected_character.replace('AG-', '') : '01'}
                                </span>
                                <div>
                                    <div class="text-xs text-white">${item.nama_lengkap} ${item.is_me ? '<span class="text-[10px] text-sky-400 ml-1">(Anda)</span>' : ''}</div>
                                    <div class="text-[10px] text-slate-500 font-code">${item.nisn_masked}</div>
                                </div>
                            </div>
                        </td>
                        <td class="py-3 px-3 text-center">
                            <span class="text-[10px] px-2 py-0.5 rounded font-cyber bg-slate-800 text-sky-300 border border-slate-700">
                                ${item.agent_rank}
                            </span>
                        </td>
                        <td class="py-3 px-3 text-right font-code text-xs text-amber-400 font-bold">
                            ${Number(item.sleuth_xp).toLocaleString()} XP
                        </td>
                        <td class="py-3 px-3 text-right font-code text-xs ${item.accuracy_avg >= 80 ? 'text-emerald-400 font-bold' : 'text-slate-300'}">
                            ${Number(item.accuracy_avg).toFixed(1)}%
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        } catch (e) {
            tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-rose-400 text-xs">Gagal memuat papan peringkat.</td></tr>';
        }
    }

    openSettingsModal() {
        const modal = document.getElementById('modal-settings');
        if (!modal) return;
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    closeAllModals() {
        const modals = ['modal-locker', 'modal-leaderboard', 'modal-settings', 'modal-case-notebook', 'modal-minigame-overlay'];
        modals.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.classList.add('hidden');
                el.classList.remove('flex');
            }
        });
        if (window.minigames) {
            window.minigames.activeChapter = null;
        }
    }

    /**
     * Memulai Misi: Memasuki Eksplorasi Interior Markas 2D RPG (Tahap 3 Engine)
     */
    async handleStartMission() {
        try {
            if (window.soundEngine) window.soundEngine.playSuccess();
        } catch (audioErr) {
            console.warn('[UIController] Audio warning saat mulai misi:', audioErr);
        }

        // Ambil data progres game terbaru sebelum masuk kanvas
        try {
            const res = await fetch('/api/game?action=state', {
                credentials: 'same-origin',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                    'Accept': 'application/json'
                }
            });
            if (res.ok) {
                const data = await res.json();
                if (data.success && data.data && data.data.user) {
                    this.currentUser = this.normalizeAndMergeUserProgress(data.data.user);
                    this.updateProfileCard(this.currentUser);
                }
            }
        } catch (e) {
            console.warn('[UIController] Gagal sinkronisasi state awal, melanjutkan dengan data lokal:', e);
        }

        // Ganti tampilan ke Layar Eksplorasi 2D dan mulai WorldEngine
        try {
            this.switchScreen('screen-game');
            if (!window.worldEngine) {
                window.worldEngine = new WorldEngine('world-canvas');
            }
            window.worldEngine.start(this.currentUser);
        } catch (startErr) {
            console.error('[UIController] Gagal memulai WorldEngine:', startErr);
            alert('Gagal memulai layar permainan: ' + (startErr.message || 'Kesalahan inisialisasi WorldEngine'));
        }
    }

    /**
     * Kembali dari Eksplorasi 2D ke Title Screen
     */
    handleExitToTitle() {
        if (window.worldEngine) {
            window.worldEngine.stop();
        }
        this.switchScreen('screen-title');
    }

    /**
     * Logout pengguna
     */
    async handleLogout() {
        if (!confirm('Apakah Anda yakin ingin keluar dari sesi agen?')) return;
        try {
            if (window.worldEngine) {
                window.worldEngine.stop();
            }
            await fetch('/api/auth', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ action: 'logout' })
            });
            this.currentUser = null;
            this.closeAllModals();
            this.switchScreen('screen-login');
        } catch (e) {
            this.switchScreen('screen-login');
        }
    }

    /**
     * Latar Belakang Animasi Partikel Cyber Grid di Canvas Login & Title
     */
    initCanvasBackground() {
        const canvas = document.getElementById('bg-cyber-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        const particleCount = 45;
        const particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                radius: Math.random() * 1.5 + 0.8,
                alpha: Math.random() * 0.5 + 0.2
            });
        }

        const render = () => {
            if (this.activeScreen === 'screen-game') {
                // Jangan rendern background partikel saat sedang di kanvas eksplorasi 2D untuk menghemat FPS
                requestAnimationFrame(render);
                return;
            }

            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(56, 189, 248, ${0.15 * (1 - dist / 120)})`;
                        ctx.lineWidth = 0.7;
                        ctx.stroke();
                    }
                }
            }

            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha})`;
                ctx.fill();
            });

            requestAnimationFrame(render);
        };

        render();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.uiController = new UIController();
});
