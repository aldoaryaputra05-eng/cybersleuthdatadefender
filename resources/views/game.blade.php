<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">

    <!-- Web App Fullscreen (PWA Ringan Android & iPhone) -->
    <link rel="manifest" href="{{ asset('manifest.json') }}">
    <meta name="theme-color" content="#020817">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <meta name="apple-mobile-web-app-title" content="Cyber Sleuth">
    <link rel="apple-touch-icon" href="{{ asset('images/ui/13_helper_drone.png') }}">

    {{-- CSRF Token — Dipakai oleh JS fetch() sebagai header X-CSRF-TOKEN --}}
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>Cyber Sleuth: Data Defender — Edisi 2D Top-Down RPG Interior</title>

    <!-- Tailwind CSS (CDN) -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        'bg-clean':     '#F8FAFC',
                        'tech-blue':    '#0284C7',
                        'tech-dark':    '#0F172A',
                        'cyan-accent':  '#38BDF8',
                        'mint-green':   '#10B981',
                        'amber-hint':   '#F59E0B',
                        'red-alert':    '#EF4444'
                    }
                }
            }
        }
    </script>

    <!-- Font Awesome Icons (CDN) -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <!-- Game Styling (dari public/assets/css/game.css) -->
    <link rel="stylesheet" href="{{ asset('assets/css/game.css') }}">
</head>
<body class="bg-slate-950 text-slate-100 cyber-grid-bg overflow-hidden select-none">

    <!-- Canvas Partikel Cyber Ambient di Latar Belakang (Login & Title) -->
    <canvas id="bg-cyber-canvas" class="canvas-container fixed inset-0 w-full h-full pointer-events-none z-0" style="position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0;"></canvas>

    <!-- Master Game Viewport Container (100vw x 100dvh) -->
    <div id="game-viewport" class="relative w-screen min-h-[100dvh] h-[100dvh] overflow-x-hidden flex flex-col justify-between z-10">

        <!-- =================================================================== -->
        <!-- SCREEN 1: GATEKEEPER LOGIN (SC-01) — FIT 100DVH, SAFE SCROLL MOBILE -->
        <!-- =================================================================== -->
        <section id="screen-login" class="w-full h-[100dvh] flex items-center justify-center p-4 overflow-y-auto custom-scroll">

            <!-- Terminal Autentikasi Futuristik -->
            <div id="terminal-auth-box" class="relative my-auto w-full max-w-md p-5 rounded-2xl bg-slate-900/95 cyber-modal cyber-border-blue transition-all duration-300">

                <!-- Tab Switcher di Dalam Kartu -->
                <div id="auth-tabs" class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950/90 border border-slate-800 mb-3.5">
                    <button type="button" id="tab-login" data-tab="login"
                        class="py-1.5 px-3 rounded-lg bg-sky-600 text-white font-cyber font-bold text-xs tracking-wide transition">
                        MASUK (LOGIN)
                    </button>
                    <button type="button" id="tab-register" data-tab="register"
                        class="py-1.5 px-3 rounded-lg text-slate-400 hover:text-white font-cyber font-semibold text-xs tracking-wide transition">
                        DAFTAR AKUN BARU
                    </button>
                </div>

                <!-- Header Terminal & Animasi Gembok (Ringkas) -->
                <div class="flex items-center justify-center space-x-3 mb-3.5">
                    <div class="w-11 h-11 rounded-xl bg-sky-950/80 border border-sky-500/40 flex items-center justify-center flex-shrink-0">
                        <svg id="padlock-icon" class="w-8 h-8 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path class="lock-shackle" d="M16 22V15C16 10.5817 19.5817 7 24 7C28.4183 7 32 10.5817 32 15V22" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
                            <rect class="lock-body transition-colors duration-300" x="11" y="22" width="26" height="20" rx="4" fill="#0284C7" stroke="#38BDF8" stroke-width="2"/>
                            <circle cx="24" cy="30" r="2.5" fill="#0F172A"/>
                            <path d="M23 32.5L25 32.5L25.5 36.5L22.5 36.5L23 32.5Z" fill="#0F172A"/>
                        </svg>
                    </div>
                    <div class="text-left">
                        <h1 class="text-lg sm:text-xl font-cyber font-bold tracking-wider text-white glow-text-cyan leading-tight">
                            CYBER SLEUTH
                        </h1>
                        <p class="text-[10px] font-code text-sky-400 tracking-widest uppercase">
                            GATEKEEPER AUTHENTICATION // HQ-GATE-01
                        </p>
                    </div>
                </div>

                <!-- Form Login / Register Siswa -->
                <form id="login-form" class="space-y-2.5">
                    <input type="hidden" id="auth-mode" name="auth_mode" value="login">

                    <!-- Input NISN -->
                    <div>
                        <label class="block text-[11px] font-cyber font-semibold text-sky-300 mb-1 flex items-center justify-between">
                            <span><i class="fas fa-id-card mr-1 text-sky-400"></i> NISN / ID AGEN</span>
                            <span class="text-[10px] text-slate-400 font-code font-normal">Identitas Unik</span>
                        </label>
                        <input type="text" id="login-nisn" name="nisn" required autocomplete="off"
                            placeholder="Contoh: 24076077"
                            class="w-full px-3 py-2 rounded-lg bg-slate-950/85 border border-slate-700 text-white font-code text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition" />
                    </div>

                    <!-- Input Nama Lengkap (Muncul saat tab Daftar Akun Baru aktif) -->
                    <div id="register-name-field" class="hidden">
                        <label class="block text-[11px] font-cyber font-semibold text-sky-300 mb-1 flex items-center justify-between">
                            <span><i class="fas fa-user-astronaut mr-1 text-sky-400"></i> NAMA LENGKAP SISWA</span>
                            <span class="text-[10px] text-emerald-400 font-code font-normal">Wajib untuk Akun Baru</span>
                        </label>
                        <input type="text" id="login-name" name="nama_lengkap" autocomplete="off"
                            placeholder="Masukkan Nama Lengkap Anda"
                            class="w-full px-3 py-2 rounded-lg bg-slate-950/85 border border-slate-700 text-white font-code text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition" />
                    </div>

                    <!-- Input Kata Sandi Protokol Keamanan -->
                    <div>
                        <label class="block text-[11px] font-cyber font-semibold text-sky-300 mb-1 flex items-center justify-between">
                            <span><i class="fas fa-key mr-1 text-sky-400"></i> KATA SANDI PROTOKOL</span>
                            <span class="text-[10px] text-amber-400 font-code font-normal"><i class="fas fa-shield mr-0.5"></i> Min. 8 Karakter (Huruf + Angka)</span>
                        </label>
                        <div class="relative">
                            <input type="password" id="login-password" name="password" required autocomplete="current-password"
                                placeholder="Kombinasi huruf & angka"
                                class="w-full px-3 py-2 pr-10 rounded-lg bg-slate-950/85 border border-slate-700 text-white font-code text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition" />
                            <button type="button" id="btn-toggle-password" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-400 transition p-1">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Kotak AI Assistant Feedback Box (Compact) -->
                    <div id="ai-assistant-card" class="p-2.5 rounded-lg bg-sky-950/40 border border-sky-500/30 flex items-start space-x-2">
                        <div class="w-6 h-6 rounded-full bg-sky-500/20 border border-sky-400 flex items-center justify-center flex-shrink-0 text-sky-300 text-[11px] mt-0.5">
                            <i class="fas fa-robot"></i>
                        </div>
                        <div class="text-[11px] leading-snug text-slate-300">
                            <span class="font-cyber font-bold text-sky-300">AI Assistant:</span>
                            <p id="ai-feedback-message" class="mt-0.5">
                                Masukkan NISN dan kata sandi protokol (min. 8 karakter kombinasi huruf & angka) untuk mengakses Markas Siber.
                            </p>
                        </div>
                    </div>

                    <!-- Booting Progress Bar -->
                    <div id="booting-bar-container" class="hidden space-y-1">
                        <div class="flex justify-between text-[10px] font-code text-emerald-400">
                            <span>SYSTEM BOOTING...</span>
                            <span>100%</span>
                        </div>
                        <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div id="booting-bar-fill" class="h-full bg-emerald-400 transition-all duration-1000 ease-out" style="width: 0%"></div>
                        </div>
                    </div>

                    <!-- Tombol Authenticate -->
                    <button type="submit" id="btn-authenticate" class="w-full py-2.5 px-4 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold tracking-wider text-sm flex items-center justify-center shadow-lg shadow-sky-600/30">
                        <i class="fas fa-fingerprint mr-2 text-base"></i> <span id="btn-auth-text">AUTHENTICATE</span>
                    </button>
                </form>

                <!-- Footer Terminal -->
                <div class="mt-3 pt-2.5 border-t border-slate-800/80 text-center">
                    <p class="text-[10px] font-code text-slate-400">
                        Media Pembelajaran Informatika • SMA/SMK Kelas 10 (Fase E)
                    </p>
                </div>
            </div>
        </section>

        <!-- =================================================================== -->
        <!-- SCREEN 2: TITLE SCREEN (SC-01B)                                    -->
        <!-- =================================================================== -->
        <section id="screen-title" class="hidden w-full h-full flex-col justify-between p-4 sm:p-8 overflow-y-auto custom-scroll">

            <!-- Bar Atas -->
            <div class="w-full flex items-start justify-between z-20">

                <!-- Kartu Profil Agen (Top-Left) -->
                <div id="agent-profile-card" class="p-3 sm:p-4 rounded-xl bg-slate-900/85 cyber-border-blue backdrop-blur-md flex items-center space-x-3.5 max-w-sm">
                    <div class="relative">
                        <div id="profile-agent-avatar" class="w-12 h-12 rounded-xl bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center font-cyber font-bold text-lg text-sky-300 shadow-md shadow-sky-500/30">01</div>
                        <span class="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-900" title="Online"></span>
                    </div>
                    <div class="space-y-0.5">
                        <div class="flex items-center space-x-2">
                            <h3 id="profile-agent-name" class="font-cyber font-bold text-sm text-white leading-none">Agen Rekrutan</h3>
                            <span id="profile-agent-rank" class="text-[10px] font-cyber px-1.5 py-0.2 rounded bg-slate-800 text-sky-400 border border-slate-700">Trainee</span>
                        </div>
                        <p id="profile-agent-nisn" class="text-[11px] font-code text-slate-400">NISN: -</p>
                        <div class="flex items-center space-x-3 pt-1 text-[11px] font-code">
                            <span class="text-amber-400 flex items-center">
                                <i class="fas fa-star mr-1 text-[10px]"></i> <strong id="profile-agent-xp" class="ml-0.5 font-bold">0</strong> XP
                            </span>
                            <span class="text-sky-400 flex items-center">
                                <i class="fas fa-coins mr-1 text-[10px]"></i> <strong id="profile-agent-credits" class="ml-0.5 font-bold">0</strong> Credits
                            </span>
                        </div>
                    </div>
                </div>

                <!-- Kontrol Atas Kanan -->
                <div class="flex items-center space-x-2.5">
                    <div class="hidden sm:flex items-center px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-xs font-code text-slate-300">
                        <i class="fas fa-map-marker-alt text-sky-400 mr-1.5"></i>
                        <span id="profile-agent-chapter">Prologue: Security Gate</span>
                    </div>
                    <button type="button" id="btn-toggle-fullscreen" class="js-fullscreen-toggle w-10 h-10 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-sky-300 flex items-center justify-center transition" title="Perbesar Layar (Fullscreen)" aria-label="Perbesar Layar" aria-pressed="false">
                        <i class="fas fa-expand"></i>
                    </button>
                    <button id="btn-logout-top" onclick="handleLogout()"
                        class="px-3.5 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/40 font-cyber font-semibold text-xs transition flex items-center gap-1.5">
                        <i class="fas fa-right-from-bracket"></i>
                        <span>KELUAR</span>
                    </button>
                </div>
            </div>

            <!-- Bagian Tengah: Judul Game -->
            <div class="w-full flex flex-col items-center text-center my-auto z-20">
                <div class="inline-flex items-center px-3 py-1 rounded-full bg-sky-950/70 border border-sky-500/40 text-xs font-code text-sky-300 mb-3 backdrop-blur-sm">
                    <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-2"></span>
                    STATUS: SISTEM MARKAS ONLINE // LEVEL 0 - 5
                </div>
                <h1 class="text-3xl sm:text-5xl md:text-6xl font-cyber font-extrabold tracking-wider text-white glow-text-cyan leading-tight">CYBER SLEUTH</h1>
                <h2 class="text-xl sm:text-2xl md:text-3xl font-cyber font-bold tracking-widest text-sky-400 mt-1">DATA DEFENDER</h2>
                <p class="text-xs sm:text-sm font-code text-slate-300 max-w-lg mt-3 leading-relaxed">
                    Edisi 2D Top-Down RPG Interior • Investigasi Digital, Analisis Data & Keamanan Siber
                </p>
            </div>

            <!-- Menu Konsol Utama 4 Tombol -->
            <div class="w-full max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5 z-20 pb-4">
                <button id="btn-start-mission" class="col-span-1 sm:col-span-2 py-3.5 px-6 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold tracking-wider text-base flex items-center justify-center shadow-lg shadow-sky-600/40">
                    <i class="fas fa-play mr-2 text-lg"></i> MULAI MISI (MASUK MARKAS)
                </button>
                <button id="btn-open-locker" class="py-3 px-5 rounded-xl cyber-btn cyber-btn-dark font-cyber font-semibold tracking-wide text-sm flex items-center justify-center">
                    <i class="fas fa-user-gear mr-2 text-sky-400"></i> GANTI AGEN (LOCKER)
                </button>
                <button id="btn-open-leaderboard" class="py-3 px-5 rounded-xl cyber-btn cyber-btn-dark font-cyber font-semibold tracking-wide text-sm flex items-center justify-center">
                    <i class="fas fa-trophy mr-2 text-amber-400"></i> LEADERBOARD
                </button>
                <button id="btn-open-settings" class="col-span-1 sm:col-span-2 py-2.5 px-5 rounded-xl cyber-btn cyber-btn-dark font-cyber text-xs tracking-wider flex items-center justify-center text-slate-300">
                    <i class="fas fa-sliders mr-2 text-slate-400"></i> PENGATURAN AUDIO & SESI
                </button>
            </div>
        </section>

        <!-- =================================================================== -->
        <!-- SCREEN 3: EKSPLORASI INTERIOR 2D (CYBER HQ HUB)                    -->
        <!-- =================================================================== -->
        <section id="screen-game" class="hidden relative w-full h-full overflow-hidden select-none">

            <!-- Kanvas Utama Eksplorasi 2D RPG -->
            <canvas id="world-canvas" class="w-full h-full block absolute inset-0 z-0" style="touch-action: none; user-select: none; -webkit-user-select: none;"></canvas>

            <!-- Anjuran Opsional Mode Landscape (Hanya HP Portrait <= 600px, Dapat Ditutup) -->
            <div id="portrait-landscape-hint" class="absolute top-2 left-1/2 -translate-x-1/2 z-30 max-w-[92vw] px-3 py-1.5 rounded-full bg-slate-900/90 border border-sky-500/40 text-sky-200 text-[11px] font-code items-center gap-2 shadow-lg backdrop-blur-md">
                <i class="fas fa-mobile-screen-button text-sky-400"></i>
                <span class="truncate">Putar ke mode Landscape untuk tampilan lebih luas</span>
                <button type="button" id="btn-dismiss-landscape-hint" aria-label="Tutup saran" class="w-5 h-5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-[10px] flex-shrink-0">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <!-- In-Game HUD -->
            <div id="game-hud" class="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-4 sm:p-6">

                <!-- HUD Bar Atas -->
                <div id="hud-top-bar" class="w-full flex items-start justify-between pointer-events-auto">
                    <div id="hud-left-stack" class="flex flex-col space-y-1.5 max-w-sm">
                        <div id="hud-room-card" class="p-2.5 sm:p-3 rounded-xl bg-slate-900/85 cyber-border-blue backdrop-blur-md">
                            <div class="flex items-center justify-between space-x-2">
                                <div class="flex items-center space-x-2 min-w-0">
                                    <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"></span>
                                    <h3 id="hud-room-name" class="font-cyber font-bold text-sm text-white tracking-wide truncate">LOBBY & SECURITY GATE</h3>
                                </div>
                                <!-- Quest & Intel Icons -->
                                <div class="flex items-center space-x-1.5 text-slate-400 flex-shrink-0">
                                    <img id="hud-quest-icon" 
                                         class="w-4 h-4"
                                         src="{{ asset('images/ui/01_quest_exclamation_bubble.png') }}"
                                         alt="Quest Exclamation" title="Quest Available">
                                    <img id="hud-intel-icon" 
                                         class="w-4 h-4"
                                         src="{{ asset('images/ui/02_intel_folder_search.png') }}"
                                         alt="Intel Folder" title="Intel Available">
                                </div>
                            </div>
                            <div id="hud-room-meta" class="flex items-center space-x-2 sm:space-x-3 text-[11px] font-code text-slate-300 mt-1">
                                <span id="hud-keycard-badge" class="relative flex items-center text-sky-400 font-semibold">
                                    <img id="hud-keycard-icon"
                                         class="w-4 h-4 mr-1 rounded-md hidden"
                                         src="{{ asset('images/ui/03_keycard_lv1.png') }}"
                                         alt="Keycard Level 1">
                                    <span id="hud-keycard-level-text">Level 0</span>
                                </span>

                                <!-- Padlock Status Icons -->
                                <div class="flex items-center space-x-1">
                                    <img id="hud-padlock-locked" 
                                         class="w-4 h-4 text-rose-400"
                                         src="{{ asset('images/ui/07_padlock_locked_red_top.png') }}"
                                         alt="Padlock Locked" title="Pintu Terkunci">
                                    <img id="hud-padlock-unlocked" 
                                         class="w-4 h-4 text-emerald-400 hidden"
                                         src="{{ asset('images/ui/06_padlock_unlocked_green_top.png') }}"
                                         alt="Padlock Unlocked" title="Pintu Terbuka">
                                </div>

                                <span class="text-slate-500">•</span>
                                <span class="text-amber-400 font-semibold flex items-center" title="Cyber Credits">
                                    <i class="fas fa-coins mr-1 text-[10px]"></i><span id="hud-credits-text">0</span>
                                </span>
                                <span class="hidden sm:inline text-slate-500">•</span>
                                <span class="hidden sm:inline text-slate-400">Gunakan WASD + E</span>
                            </div>
                        </div>
                        <div id="hud-clearance-card" class="p-2 rounded-lg bg-slate-900/80 border border-slate-800 backdrop-blur-md">
                            <div class="flex justify-between text-[10px] font-code text-slate-300 mb-1">
                                <span>SYSTEM CLEARANCE</span>
                                <span class="text-emerald-400 font-bold">100%</span>
                            </div>
                            <div class="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                                <div id="hud-clearance-bar" class="h-full bg-emerald-400 transition-all duration-300" style="width: 100%"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Helper Drone Icon -->
                    <img id="hud-drone-icon" 
                         class="w-5 h-5 text-sky-400 -rotate-6 transition-transform"
                         src="{{ asset('images/ui/13_helper_drone.png') }}"
                         alt="Helper Drone" title="Helper Drone Guide">

                    <div class="flex items-center space-x-2 flex-shrink-0">
                        <button id="btn-open-notebook" class="px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-sky-500/40 text-sky-300 font-cyber font-bold text-xs flex items-center shadow-lg transition" title="Buka Catatan Kasus (Tab)">
                            <i class="fas fa-book-bookmark mr-1.5 text-amber-400"></i>
                            <span class="hidden sm:inline">CASE NOTEBOOK [TAB]</span>
                            <span class="sm:hidden">NOTEBOOK</span>
                        </button>
                        <button type="button" id="btn-hud-fullscreen" class="js-fullscreen-toggle w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-sky-500/40 text-sky-300 flex items-center justify-center shadow-lg transition" title="Perbesar Layar (Fullscreen)" aria-label="Perbesar Layar" aria-pressed="false">
                            <i class="fas fa-expand"></i>
                        </button>
                        <button id="btn-exit-to-title" class="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-rose-950 border border-slate-700 text-slate-300 hover:text-rose-400 flex items-center justify-center transition" title="Kembali ke Title Screen">
                            <i class="fas fa-door-open"></i>
                        </button>
                    </div>
                </div>

                <!-- Balon Interaksi [E] (Dapat di-tap langsung di HP/Tablet) -->
                <div id="world-interaction-prompt-wrap" class="w-full flex justify-center pointer-events-none mb-4">
                    <button type="button" id="world-interaction-prompt" class="hidden pointer-events-auto cursor-pointer px-4 py-2 rounded-xl bg-slate-950/90 border border-sky-400 text-sky-300 font-cyber font-bold text-xs sm:text-sm shadow-xl shadow-sky-500/30 backdrop-blur-md animate-bounce">
                        [E] Tekan untuk Berinteraksi
                    </button>
                </div>

                <!-- Kontrol Sentuh Virtual Multi-Touch (HP Portrait/Landscape & Tablet) -->
                <div id="mobileControls" aria-label="Kontrol Sentuh Game">
                    <div id="mobileJoystickZone" class="mobile-joystick-zone" aria-label="Joystick Gerak">
                        <div class="absolute inset-2 rounded-full border border-dashed border-sky-400/20 pointer-events-none"></div>
                        <div id="mobileJoystickKnob" class="mobile-joystick-knob"></div>
                    </div>
                    <div class="mobile-action-cluster">
                        <button type="button" id="btnMobileSprint" class="mobile-btn-sprint font-cyber font-bold" aria-label="Lari">
                            <i class="fas fa-person-running text-xs"></i>
                            <span class="text-[8px] mt-0.5">LARI</span>
                        </button>
                        <button type="button" id="btnMobileInteract" class="mobile-btn-action font-cyber font-bold" aria-label="Aksi Interaksi E">
                            <span class="text-xl leading-none">E</span>
                            <span class="text-[9px] tracking-wider opacity-90 mt-0.5">AKSI</span>
                        </button>
                    </div>
                </div>

                <!-- Kotak Dialog RPG -->
                <div id="rpg-dialog-box" class="hidden pointer-events-auto w-full max-w-3xl mx-auto p-4 sm:p-5 rounded-2xl bg-slate-900/95 cyber-border-blue backdrop-blur-md shadow-2xl flex items-start space-x-4 mb-2">
                    <div id="dialog-speaker-avatar" class="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-950 border-2 border-sky-400 flex items-center justify-center font-cyber font-bold text-2xl text-sky-300 shadow-md flex-shrink-0">R</div>
                    <div class="flex-1 space-y-1">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center space-x-2">
                                <h4 id="dialog-speaker-name" class="font-cyber font-bold text-sm sm:text-base text-white">Officer Raka</h4>
                                <span id="dialog-speaker-role" class="text-[10px] font-code px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700">Penjaga Gerbang</span>
                            </div>
                            <span class="text-[10px] font-code text-slate-400">Tekan [E] atau [Spasi]</span>
                        </div>
                        <p id="dialog-speech-text" class="text-xs sm:text-sm font-code text-slate-200 leading-relaxed min-h-[44px]"></p>
                        <div class="flex justify-end pt-1">
                            <button onclick="window.worldEngine.advanceDialogue()" class="px-3 py-1 rounded bg-sky-600/80 hover:bg-sky-500 text-[11px] font-cyber font-bold text-white transition">
                                Lanjut <i class="fas fa-chevron-right ml-1"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- =================================================================== -->
        <!-- MODAL: MINI-GAME SIMULATION                                         -->
        <!-- =================================================================== -->
        <div id="modal-minigame-overlay" class="hidden cyber-modal-backdrop fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md items-center justify-center p-3 sm:p-5">
            <div id="minigame-card-box" class="cyber-modal-box relative w-full max-w-3xl p-5 sm:p-7 rounded-2xl bg-slate-900 cyber-modal cyber-border-blue max-h-[90dvh] overflow-y-auto flex flex-col justify-between transition-all duration-300">
                <div class="flex items-center justify-between pb-3.5 border-b border-slate-800">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400 flex items-center justify-center text-sky-400 text-lg"><i class="fas fa-terminal"></i></div>
                        <div>
                            <h3 id="minigame-title" class="font-cyber font-bold text-base sm:text-lg text-white">MINI-GAME TERMINAL</h3>
                            <p id="minigame-desc" class="text-xs font-code text-slate-400">Instruksi simulasi aktif</p>
                        </div>
                    </div>
                    <button id="btn-close-minigame" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"><i class="fas fa-times"></i></button>
                </div>
                <div id="minigame-content-area" class="overflow-y-auto custom-scroll my-3 flex-1 pr-1"></div>
                <div id="minigame-ai-assistant-box" class="hidden mt-2 p-3.5 rounded-xl bg-sky-950/70 border border-amber-500/40 flex items-start space-x-3 animate-pulse">
                    <div class="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center flex-shrink-0 text-amber-300 text-sm"><i class="fas fa-robot"></i></div>
                    <div class="flex-1 text-xs font-code">
                        <div class="flex items-center justify-between">
                            <span class="font-cyber font-bold text-amber-400 uppercase tracking-wide">Bimbingan Konsep AI Assistant:</span>
                            <button onclick="window.minigames.hideAIAssistant()" class="text-slate-400 hover:text-white text-[11px] font-cyber px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 transition">Ulangi Analisis</button>
                        </div>
                        <p id="minigame-ai-message" class="text-slate-200 mt-1 leading-relaxed">Penjelasan pedagogis kesalahan siswa...</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- =================================================================== -->
        <!-- MODAL: CASE NOTEBOOK                                                -->
        <!-- =================================================================== -->
        <div id="modal-case-notebook" class="hidden cyber-modal-backdrop fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md items-center justify-center p-4">
            <div class="cyber-modal-box relative w-full max-w-3xl p-6 rounded-2xl bg-slate-900 cyber-modal cyber-border-blue max-h-[90dvh] overflow-y-auto flex flex-col">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400"><i class="fas fa-book-skull text-lg"></i></div>
                        <div>
                            <h3 class="font-cyber font-bold text-lg text-white">CASE NOTEBOOK // BUKU INVESTIGASI</h3>
                            <p class="text-xs font-code text-slate-400">Daftar berkas intelijen, catatan NPC, dan instruksi misi aktif</p>
                        </div>
                    </div>
                    <button data-close-modal class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"><i class="fas fa-times"></i></button>
                </div>
                <div class="my-3 p-3 rounded-xl bg-sky-950/50 border border-sky-500/40">
                    <span class="text-[10px] font-code text-sky-400 uppercase tracking-widest block font-bold">Target Penyelidikan Aktif:</span>
                    <p id="notebook-current-objective" class="text-xs font-cyber text-white mt-0.5">Selesaikan registrasi dan verifikasi 2FA di Lobby untuk membuka pintu Ruang Komunikasi.</p>
                </div>
                <div class="flex-1 overflow-y-auto custom-scroll my-2 pr-1">
                    <h4 class="text-xs font-cyber font-bold text-amber-400 mb-2 uppercase tracking-wider flex items-center">
                        <i class="fas fa-shield-halved mr-1.5"></i> Koleksi Berkas Rahasia (Bonus Intel +50 Credits):
                    </h4>
                    <div id="notebook-intel-list" class="grid grid-cols-1 md:grid-cols-2 gap-2.5"></div>
                </div>
                <div class="pt-3 border-t border-slate-800 flex justify-between items-center text-[11px] font-code text-slate-400">
                    <span>Tekan tombol <strong class="text-sky-300">[TAB]</strong> kapan saja untuk membuka/menutup buku ini.</span>
                    <button data-close-modal class="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-cyber text-xs">TUTUP</button>
                </div>
            </div>
        </div>

        <!-- =================================================================== -->
        <!-- MODAL 1: AGENT LOCKER                                               -->
        <!-- =================================================================== -->
        <div id="modal-locker" class="hidden cyber-modal-backdrop fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md items-center justify-center p-4">
            <div class="cyber-modal-box relative w-full max-w-4xl p-6 rounded-2xl bg-slate-900 cyber-modal cyber-border-blue max-h-[90dvh] overflow-y-auto flex flex-col">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400 flex items-center justify-center text-sky-400"><i class="fas fa-vest text-lg"></i></div>
                        <div>
                            <h3 class="font-cyber font-bold text-lg text-white">AGENT LOCKER // INVENTARIS AGEN</h3>
                            <p class="text-xs font-code text-slate-400">Pilih atau buka varian avatar agen 2D (AG-01 s.d. AG-05)</p>
                        </div>
                    </div>
                    <div class="flex items-center space-x-4">
                        <div class="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-code text-sky-400">
                            <i class="fas fa-coins text-amber-400 mr-1"></i> Saldo: <strong id="locker-user-credits" class="text-white">0</strong> Credits
                        </div>
                        <button data-close-modal class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"><i class="fas fa-times"></i></button>
                    </div>
                </div>
                <div id="locker-character-grid" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-4 pb-5 px-1 overflow-y-auto custom-scroll"></div>
                <div class="pt-3 border-t border-slate-800 text-center">
                    <p class="text-[11px] font-code text-slate-400"><i class="fas fa-lightbulb text-amber-400 mr-1"></i> Kumpulkan Cyber Credits dan Sleuth XP dengan menyelesaikan Chapter misi untuk membuka seluruh karakter!</p>
                </div>
            </div>
        </div>

        <!-- =================================================================== -->
        <!-- MODAL 2: LIVE LEADERBOARD                                           -->
        <!-- =================================================================== -->
        <div id="modal-leaderboard" class="hidden cyber-modal-backdrop fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md items-center justify-center p-4">
            <div class="cyber-modal-box relative w-full max-w-2xl p-6 rounded-2xl bg-slate-900 cyber-modal cyber-border-blue max-h-[90dvh] overflow-y-auto flex flex-col">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400"><i class="fas fa-trophy text-lg"></i></div>
                        <div>
                            <h3 class="font-cyber font-bold text-lg text-white">LIVE LEADERBOARD // TOP 10 KELAS</h3>
                            <p class="text-xs font-code text-slate-400">Peringkat agen terbaik berdasarkan Sleuth XP & Akurasi</p>
                        </div>
                    </div>
                    <button data-close-modal class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"><i class="fas fa-times"></i></button>
                </div>
                <div id="leaderboard-my-rank-banner" class="hidden my-3 p-3 rounded-lg bg-sky-950/50 border border-sky-500/40"></div>
                <div class="overflow-y-auto custom-scroll flex-1 my-2">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="border-b border-slate-800 text-[11px] font-cyber text-slate-400 uppercase tracking-wider">
                                <th class="py-2.5 px-3 text-center">Rank</th>
                                <th class="py-2.5 px-3">Nama Agen</th>
                                <th class="py-2.5 px-3 text-center">Pangkat</th>
                                <th class="py-2.5 px-3 text-right">Sleuth XP</th>
                                <th class="py-2.5 px-3 text-right">Akurasi</th>
                            </tr>
                        </thead>
                        <tbody id="leaderboard-tbody" class="divide-y divide-slate-800/40"></tbody>
                    </table>
                </div>
                <div class="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <span class="text-[11px] font-code text-slate-400">Data otomatis terupdate dari basis data MySQL</span>
                    <button onclick="window.uiController.openLeaderboardModal()" class="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-code text-sky-300 transition">
                        <i class="fas fa-rotate mr-1"></i> Segarkan
                    </button>
                </div>
            </div>
        </div>

        <!-- =================================================================== -->
        <!-- MODAL 3: PENGATURAN AUDIO & SESI                                   -->
        <!-- =================================================================== -->
        <div id="modal-settings" class="hidden cyber-modal-backdrop fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md items-center justify-center p-4">
            <div class="cyber-modal-box relative w-full max-w-md p-6 rounded-2xl bg-slate-900 cyber-modal cyber-border-blue max-h-[90dvh] overflow-y-auto flex flex-col">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300"><i class="fas fa-sliders text-lg"></i></div>
                        <div>
                            <h3 class="font-cyber font-bold text-base text-white">PENGATURAN GAME</h3>
                            <p class="text-xs font-code text-slate-400">Audio Synthesizer & Kontrol Sesi</p>
                        </div>
                    </div>
                    <button data-close-modal class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"><i class="fas fa-times"></i></button>
                </div>
                <div class="space-y-4 py-5">
                    <div>
                        <div class="flex justify-between text-xs font-cyber mb-1.5 text-slate-300">
                            <span><i class="fas fa-volume-high text-sky-400 mr-1.5"></i> Volume Efek Suara (SFX)</span>
                            <span class="text-sky-400 font-code">Synthesizer</span>
                        </div>
                        <input id="slider-sfx" type="range" min="0" max="1" step="0.05" value="0.8" class="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400">
                    </div>
                    <div>
                        <div class="flex justify-between text-xs font-cyber mb-1.5 text-slate-300">
                            <span><i class="fas fa-music text-amber-400 mr-1.5"></i> Musik Latar (Ambient Synth BGM)</span>
                            <button id="btn-toggle-bgm" class="px-3 py-1 text-xs font-bold rounded bg-emerald-500 text-slate-900">ON</button>
                        </div>
                        <input id="slider-bgm" type="range" min="0" max="1" step="0.05" value="0.3" class="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400">
                    </div>
                </div>
                <div class="pt-4 border-t border-slate-800 flex flex-col space-y-2">
                    {{-- Link ke Panel Admin Laravel --}}
                    <a href="{{ route('admin.index') }}" target="_blank" class="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-500/40 text-sky-300 font-cyber font-bold text-xs flex items-center justify-center transition">
                        <i class="fas fa-chalkboard-user mr-2 text-sky-400"></i> BUKA PANEL MONITORING GURU (ADMIN)
                    </a>
                    <button id="btn-logout-modal" onclick="handleLogout()" class="w-full py-2.5 px-4 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 font-cyber font-bold text-xs flex items-center justify-center transition">
                        <i class="fas fa-arrow-right-from-bracket mr-2"></i> LOGOUT AGEN
                    </button>
                </div>
            </div>
        </div>

    </div><!-- end #game-viewport -->

    <!-- =================================================================== -->
    <!-- GAME SCRIPTS                                                         -->
    <!-- =================================================================== -->
    <!-- Asset Configuration (must be loaded BEFORE world-engine.js) -->
    <script src="{{ asset('assets/js/asset-config.js') }}"></script>
    <script src="{{ asset('assets/js/audio.js') }}"></script>

    <!-- Konfigurasi Modular per-Ruangan (window.GameMaps) & per-Misi (window.GameMissions) -->
    <!-- WAJIB dimuat SEBELUM world-engine.js agar konfigurasi ruangan & misi terbaca -->
    <script src="{{ asset('assets/js/maps/room-0-lobby.js') }}"></script>
    <script src="{{ asset('assets/js/maps/room-1-communication.js') }}"></script>
    <script src="{{ asset('assets/js/maps/room-2-server.js') }}"></script>
    <script src="{{ asset('assets/js/maps/room-3-archive.js') }}"></script>
    <script src="{{ asset('assets/js/maps/room-4-finance.js') }}"></script>
    <script src="{{ asset('assets/js/maps/room-1-command.js') }}"></script>
    <script src="{{ asset('assets/js/minigames/mission-0-prologue.js') }}"></script>
    <script src="{{ asset('assets/js/minigames/mission-1-communication.js') }}"></script>

    <script src="{{ asset('assets/js/world-engine.js') }}"></script>
    <script src="{{ asset('assets/js/minigames.js') }}"></script>
    <script src="{{ asset('assets/js/ui/UIController.js') }}"></script>

    <script>
        // Tab Switcher Login & Daftar Akun Baru
        document.addEventListener('DOMContentLoaded', function () {
            const tabLogin = document.getElementById('tab-login');
            const tabRegister = document.getElementById('tab-register');
            const authMode = document.getElementById('auth-mode');
            const nameField = document.getElementById('register-name-field');
            const nameInput = document.getElementById('login-name');
            const btnAuthText = document.getElementById('btn-auth-text');
            const aiMsg = document.getElementById('ai-feedback-message');

            function switchAuthTab(mode) {
                authMode.value = mode;
                if (mode === 'register') {
                    tabRegister.className = 'py-1.5 px-3 rounded-lg bg-sky-600 text-white font-cyber font-bold text-xs tracking-wide transition';
                    tabLogin.className = 'py-1.5 px-3 rounded-lg text-slate-400 hover:text-white font-cyber font-semibold text-xs tracking-wide transition';
                    nameField.classList.remove('hidden');
                    nameInput.setAttribute('required', 'required');
                    btnAuthText.textContent = 'DAFTAR & MASUK';
                    aiMsg.textContent = 'Isi NISN, Nama Lengkap, dan buat kata sandi aman (min. 8 karakter kombinasi huruf & angka).';
                } else {
                    tabLogin.className = 'py-1.5 px-3 rounded-lg bg-sky-600 text-white font-cyber font-bold text-xs tracking-wide transition';
                    tabRegister.className = 'py-1.5 px-3 rounded-lg text-slate-400 hover:text-white font-cyber font-semibold text-xs tracking-wide transition';
                    nameField.classList.add('hidden');
                    nameInput.removeAttribute('required');
                    btnAuthText.textContent = 'AUTHENTICATE';
                    aiMsg.textContent = 'Masukkan NISN dan kata sandi protokol (min. 8 karakter kombinasi huruf & angka) untuk mengakses Markas Siber.';
                }
            }

            window.switchAuthTab = switchAuthTab;
            if (tabLogin && tabRegister) {
                tabLogin.addEventListener('click', () => switchAuthTab('login'));
                tabRegister.addEventListener('click', () => switchAuthTab('register'));
            }

            // =================================================================
            // KONTROL SENTUH VIRTUAL MULTI-TOUCH (#mobileControls)
            // =================================================================
            window.MobileInput = { up: false, down: false, left: false, right: false, sprint: false };
            window.resetMobileInput = function () {
                window.MobileInput.up = false;
                window.MobileInput.down = false;
                window.MobileInput.left = false;
                window.MobileInput.right = false;
                window.MobileInput.sprint = false;
                const knob = document.getElementById('mobileJoystickKnob');
                const zone = document.getElementById('mobileJoystickZone');
                const btnSprint = document.getElementById('btnMobileSprint');
                const btnInteract = document.getElementById('btnMobileInteract');
                if (knob) knob.style.transform = 'translate3d(0px, 0px, 0px)';
                if (zone) zone.classList.remove('is-active');
                if (btnSprint) btnSprint.classList.remove('is-pressed');
                if (btnInteract) btnInteract.classList.remove('is-pressed');
            };

            const mobileControls = document.getElementById('mobileControls');
            const joystickZone = document.getElementById('mobileJoystickZone');
            const joystickKnob = document.getElementById('mobileJoystickKnob');
            const btnInteract = document.getElementById('btnMobileInteract');
            const btnSprint = document.getElementById('btnMobileSprint');
            const promptBtn = document.getElementById('world-interaction-prompt');
            const landscapeHint = document.getElementById('portrait-landscape-hint');
            const btnDismissHint = document.getElementById('btn-dismiss-landscape-hint');

            if (btnDismissHint && landscapeHint) {
                btnDismissHint.addEventListener('click', function () {
                    landscapeHint.classList.add('is-dismissed');
                });
            }

            if (promptBtn) {
                promptBtn.addEventListener('click', function (e) {
                    e.preventDefault();
                    if (typeof window.onMobileInteract === 'function') {
                        window.onMobileInteract();
                    }
                });
            }

            // Sinkronisasi visibilitas #mobileControls saat modal atau kotak dialog aktif
            const modalOverlayIds = [
                'rpg-dialog-box',
                'modal-minigame-overlay',
                'modal-case-notebook',
                'modal-locker',
                'modal-leaderboard',
                'modal-settings'
            ];

            function syncMobileControlsVisibility() {
                if (!mobileControls) return;
                const anyOpen = modalOverlayIds.some(id => {
                    const el = document.getElementById(id);
                    return el && !el.classList.contains('hidden');
                });
                if (anyOpen) {
                    mobileControls.classList.add('mobile-controls-hidden');
                    window.resetMobileInput();
                } else {
                    mobileControls.classList.remove('mobile-controls-hidden');
                }
            }

            const overlayObserver = new MutationObserver(syncMobileControlsVisibility);
            modalOverlayIds.forEach(id => {
                const el = document.getElementById(id);
                if (el) overlayObserver.observe(el, { attributes: true, attributeFilter: ['class'] });
            });
            syncMobileControlsVisibility();

            // 1. Virtual Analog Joystick (Multi-touch independen via joystickPointerId)
            let joystickPointerId = null;
            const deadZone = 12;

            function updateJoystickVector(clientX, clientY) {
                if (!joystickZone || !joystickKnob) return;
                const rect = joystickZone.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const maxRadius = Math.max(24, rect.width / 2 - 22);

                let dx = clientX - cx;
                let dy = clientY - cy;
                const dist = Math.hypot(dx, dy);

                if (dist > maxRadius && dist > 0) {
                    dx = (dx / dist) * maxRadius;
                    dy = (dy / dist) * maxRadius;
                }

                joystickKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px)`;
                window.MobileInput.left = dx < -deadZone;
                window.MobileInput.right = dx > deadZone;
                window.MobileInput.up = dy < -deadZone;
                window.MobileInput.down = dy > deadZone;
            }

            function releaseJoystick(e) {
                if (joystickPointerId === null) return;
                if (e && e.pointerId !== joystickPointerId) return;
                joystickPointerId = null;
                window.MobileInput.up = false;
                window.MobileInput.down = false;
                window.MobileInput.left = false;
                window.MobileInput.right = false;
                if (joystickKnob) joystickKnob.style.transform = 'translate3d(0px, 0px, 0px)';
                if (joystickZone) joystickZone.classList.remove('is-active');
            }

            if (joystickZone) {
                joystickZone.addEventListener('pointerdown', function (e) {
                    if (joystickPointerId !== null) return;
                    e.preventDefault();
                    joystickPointerId = e.pointerId;
                    joystickZone.classList.add('is-active');
                    try { joystickZone.setPointerCapture(e.pointerId); } catch (_) {}
                    updateJoystickVector(e.clientX, e.clientY);
                });
                joystickZone.addEventListener('pointermove', function (e) {
                    if (e.pointerId !== joystickPointerId) return;
                    e.preventDefault();
                    updateJoystickVector(e.clientX, e.clientY);
                });
                joystickZone.addEventListener('pointerup', releaseJoystick);
                joystickZone.addEventListener('pointercancel', releaseJoystick);
                joystickZone.addEventListener('lostpointercapture', releaseJoystick);
            }

            // 2. Tombol Aksi E / AKSI (Multi-touch independen via actionPointerId)
            let actionPointerId = null;
            if (btnInteract) {
                const releaseAction = (e) => {
                    if (actionPointerId === null || (e && e.pointerId !== actionPointerId)) return;
                    actionPointerId = null;
                    btnInteract.classList.remove('is-pressed');
                };
                btnInteract.addEventListener('pointerdown', function (e) {
                    if (actionPointerId !== null) return;
                    e.preventDefault();
                    actionPointerId = e.pointerId;
                    btnInteract.classList.add('is-pressed');
                    try { btnInteract.setPointerCapture(e.pointerId); } catch (_) {}
                    if (typeof window.onMobileInteract === 'function') {
                        window.onMobileInteract();
                    }
                });
                btnInteract.addEventListener('pointerup', releaseAction);
                btnInteract.addEventListener('pointercancel', releaseAction);
                btnInteract.addEventListener('lostpointercapture', releaseAction);
            }

            // 3. Tombol Lari / Sprint (Multi-touch independen via sprintPointerId)
            let sprintPointerId = null;
            if (btnSprint) {
                const releaseSprint = (e) => {
                    if (sprintPointerId === null || (e && e.pointerId !== sprintPointerId)) return;
                    sprintPointerId = null;
                    window.MobileInput.sprint = false;
                    btnSprint.classList.remove('is-pressed');
                };
                btnSprint.addEventListener('pointerdown', function (e) {
                    if (sprintPointerId !== null) return;
                    e.preventDefault();
                    sprintPointerId = e.pointerId;
                    window.MobileInput.sprint = true;
                    btnSprint.classList.add('is-pressed');
                    try { btnSprint.setPointerCapture(e.pointerId); } catch (_) {}
                });
                btnSprint.addEventListener('pointerup', releaseSprint);
                btnSprint.addEventListener('pointercancel', releaseSprint);
                btnSprint.addEventListener('lostpointercapture', releaseSprint);
            }

            window.addEventListener('blur', function () {
                joystickPointerId = null;
                actionPointerId = null;
                sprintPointerId = null;
                window.resetMobileInput();
            });
        });

        window.handleLogout = function () {
            if (!window.confirm('Anda yakin ingin logout? Semua progress permainan akan dihentikan.')) {
                return;
            }

            const csrfToken = document.querySelector('meta[name="csrf-token"]');
            if (!csrfToken) {
                alert('CSRF token not found!');
                return;
            }

            fetch('/api/auth', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken.getAttribute('content')
                },
                body: JSON.stringify({ action: 'logout' })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success || data.status === 'success') {
                    const nisnInput = document.getElementById('login-nisn');
                    const nameInput = document.getElementById('login-name');
                    const passwordInput = document.getElementById('login-password');
                    if (nisnInput) nisnInput.value = '';
                    if (nameInput) nameInput.value = '';
                    if (passwordInput) passwordInput.value = '';

                    const screens = [
                        'screen-title',
                        'screen-game',
                        'modal-minigame-overlay',
                        'modal-case-notebook',
                        'modal-locker',
                        'modal-leaderboard',
                        'modal-settings'
                    ];
                    screens.forEach(id => {
                        const el = document.getElementById(id);
                        if (el) {
                            el.classList.add('hidden');
                            el.classList.remove('flex');
                            el.style.display = 'none';
                        }
                    });

                    if (window.uiController && typeof window.uiController.switchScreen === 'function') {
                        window.uiController.currentUser = null;
                        window.uiController.switchScreen('screen-login');
                    }

                    const loginScreen = document.getElementById('screen-login');
                    if (loginScreen) {
                        loginScreen.classList.remove('hidden');
                        loginScreen.classList.add('flex');
                        loginScreen.style.display = 'flex';
                        const bootingBar = document.getElementById('booting-bar-container');
                        if (bootingBar) bootingBar.classList.add('hidden');
                        const bootingBarFill = document.getElementById('booting-bar-fill');
                        if (bootingBarFill) bootingBarFill.style.width = '0%';
                    }

                    const profileXp = document.getElementById('profile-agent-xp');
                    const profileCredits = document.getElementById('profile-agent-credits');
                    if (profileXp) profileXp.textContent = '0';
                    if (profileCredits) profileCredits.textContent = '0';

                    if (nisnInput) nisnInput.focus();
                } else {
                    alert('Gagal logout: ' + (data.message || 'Unknown error'));
                }
            })
            .catch(error => {
                console.error('Logout error:', error);
                alert('Terjadi kesalahan saat logout. Silakan coba lagi.');
            });
        };
    </script>

</body>
</html>
