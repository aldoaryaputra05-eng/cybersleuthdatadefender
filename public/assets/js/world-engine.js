/**
 * ==============================================================================
 * File: assets/js/world-engine.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: 2D Top-Down RPG Interior Engine (HTML5 Canvas 2D)
 *            Eksplorasi Markas Siber (Cyber HQ), Fisika Gerak (WASD+E),
 *            Deteksi Tabrakan, Sistem 6 Ruangan, Pintu Terkunci, & Interaksi NPC
 * Sesuai Dokumen GDD v2.0: Bagian 1.2, 1.3, & Bagian 3
 * ==============================================================================
 */

class WorldEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');

        this.isRunning = false;
        this.lastTime = 0;

        // Dimensi Viewport & Kamera
        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.camera = { x: 0, y: 0 };

        // Status Pemain
        this.player = {
            x: 400,
            y: 420,
            width: 32,
            height: 44,
            // Kotak tabrak kaki yang rapat agar bisa mendekati furnitur semepet mungkin
            footHitbox: { width: 18, height: 14, offsetY: 14 },
            speed: 3.2,
            sprintSpeed: 5.4,
            vx: 0,
            vy: 0,
            direction: 'front', // 'front' | 'back' | 'left' | 'right'
            isMoving: false,
            isSprinting: false,
            animTimer: 0,
            animFrame: 0,
            walkTimer: 0,
            walkFrame: 0,
            characterCode: 'AG-01',
            characterId: 'AG-01',
            avatarCode: 'AG-01',
            accentColor: '#38BDF8',
            name: 'Rookie Agent',
            clearanceLevel: 0
        };

        this.characterImages = {};
        this.characterImagesLoaded = false;
        // Cache sprite offscreen (canvas) agar efek brightness tidak diproses per-frame
        this.spriteCache = new Map();
        // Renderables statis yang sudah di-pre-sort berdasarkan Y (tidak perlu .sort() setiap frame)
        this.staticRenderables = [];
        this.staticRenderablesDirty = true;

        // Input Keyboard & Kontrol Sentuh
        this.keys = {
            up: false,
            down: false,
            left: false,
            right: false,
            shift: false,
            interact: false
        };

        // Progres Game Pemain (Single Source of Truth)
        this.currentChapter = 0; // 0: Prologue, 1: Ch 1, 2: Ch 2, 3: Ch 3, 4: Ch 4, 5: Ch 5
        this.unlockedLevel = 0;
        this.keycardLevel = 0;
        this.completedMissions = [];
        this.roomClearances = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        this.pendingSyncChapters = [];
        this.userIdentity = { id: null, nisn: '' };
        this.collectedIntel = [];
        this.systemClearance = 100; // 0 - 100%
        this.credits = 0;
        this.score = 0;
        this.keycards = [];
        this.floatingTexts = [];

        // Objek Interaktif Aktif Saat Ini
        this.nearbyInteractable = null;

        // Dialog RPG State
        this.isDialogueActive = false;
        this.currentDialogue = null;
        this.dialogueCharIndex = 0;
        this.dialogueTimer = null;

        // Definisi Dunia & Peta
        this.rooms = [];
        this.doors = [];
        this.npcs = [];
        this.terminals = [];
        this.intelObjects = [];
        this.obstacles = [];

        this.init();
    }

    init() {
        this.wallConfig = { top: 28, side: 22, bottom: 22 };
        this.resize();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.resize(), 120);
        });
        this.bindInputEvents();
        this.setupHQMap();
        this.loadTerminalImages();
        this.terminalImagesLoaded = true;
        this.preloadCharacterSprites();
    }

    resize() {
        if (!this.canvas || !this.ctx) return;
        const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
        this._dpr = dpr;
        // Pastikan style CSS tidak mengunci ukuran pixel lama saat DevTools Inspect dibuka/ditutup
        if (this.canvas.style) {
            this.canvas.style.width = '100%';
            this.canvas.style.height = '100%';
        }
        // Ukuran logis layar (bukan ukuran fisik kanvas setelah dikalikan DPR)
        this.viewWidth = Math.max(1, this.canvas.clientWidth || window.innerWidth || 1280);
        this.viewHeight = Math.max(1, this.canvas.clientHeight || window.innerHeight || 720);
        this.canvas.width = Math.floor(this.viewWidth * dpr);
        this.canvas.height = Math.floor(this.viewHeight * dpr);
        if (typeof this.ctx.setTransform === 'function') {
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
    }

    /**
     * Memulai Engine Permainan saat tombol "MULAI MISI" diklik
     */
    start(userData) {
        if (userData && typeof userData === 'object') {
            this.userIdentity = {
                id: userData.id ?? null,
                nisn: userData.nisn ? String(userData.nisn) : ''
            };
            const charCode = userData.selected_character || userData.character_id || userData.avatar_code || 'AG-01';
            this.setPlayerCharacter(charCode);
            this.player.name = userData.nama_lengkap || userData.name || 'Agen Rekrutan';
            this.collectedIntel = Array.isArray(userData.collected_intel) ? [...userData.collected_intel] : [];
            this.credits = Math.max(Number(userData.cyber_credits ?? 0) || 0, Number(this.credits ?? 0) || 0);
            this.score = this.credits;
            this.reconcileProgressState(userData);
        } else {
            this.setPlayerCharacter(this.player.characterCode || 'AG-01');
            this.reconcileProgressState(null);
        }

        // Sinkronkan status collected orb intel terhadap daftar yang sudah diambil
        if (this.intelObjects) {
            this.intelObjects.forEach(orb => {
                const alreadyCollected = this.collectedIntel.includes(orb.id);
                orb.collected = alreadyCollected;
                orb.isCollected = alreadyCollected;
            });
        }

        // Pastikan ukuran logis kanvas tersinkronisasi setelah layar game tampil
        this.resize();

        // Tentukan posisi spawn pemain berdasarkan chapter
        this.setInitialSpawnPosition();
        this.updateCamera(true);

        this.isRunning = true;
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.gameLoop(time));

        // Update status pintu sesuai level unlock hasil rekonsiliasi
        this.updateDoorStates();

        // Update HUD
        this.updateHUD();
    }

    stop() {
        this.isRunning = false;
    }

    setPlayerCharacter(code) {
        const validCode = (code && window.AssetConfig?.characters?.[code]) ? code : (code || 'AG-01');
        this.player.characterCode = validCode;
        this.player.characterId = validCode;
        this.player.avatarCode = validCode;
        this.setPlayerAccentByCode(validCode);
    }

    setPlayerAccentByCode(code) {
        const colors = {
            'AG-01': '#38BDF8', // Sky Blue
            'AG-02': '#06B6D4', // Cyan AR
            'AG-03': '#8B5CF6', // Purple Hologram
            'AG-04': '#64748B', // Silver Armor
            'AG-05': '#0F172A'  // Dark Phantom
        };
        this.player.accentColor = colors[code] || '#38BDF8';
    }

    setInitialSpawnPosition() {
        // Pemain spawn di Lobby (Ruang 0) di ruang gerak lega sebelah kiri Terminal Registrasi 2FA
        if (this.currentChapter === 0) {
            this.player.x = 532;
            this.player.y = 332;
        } else if (this.currentChapter === 1) {
            this.player.x = 1100;
            this.player.y = 440;
        } else if (this.currentChapter === 2) {
            this.player.x = 2000;
            this.player.y = 440;
        } else if (this.currentChapter === 3) {
            this.player.x = 2000;
            this.player.y = 1000;
        } else if (this.currentChapter === 4) {
            this.player.x = 1100;
            this.player.y = 1000;
        } else {
            this.player.x = 400;
            this.player.y = 1000;
        }
        this.camera.x = this.player.x;
        this.camera.y = this.player.y;
    }

    /**
     * Membangun Arsitektur Peta Markas Siber (Cyber HQ - 6 Ruangan)
     * Layout U-Shape dengan Koridor Penghubung:
     * Baris Atas: Ruang 0 (Lobby) -> Ruang 1 (Komunikasi) -> Ruang 2 (Server & Kripto)
     * Koridor Turun di Kanan
     * Baris Bawah: Ruang 3 (Arsip & DB) <- Ruang 4 (Analitik) <- Ruang 5 (Komando Utama)
     */
    setupHQMap() {
        // Ruang 0 (LOBBY & SECURITY GATE) dibaca dari modul maps/room-0-lobby.js.
        // Fallback inline dipakai bila window.GameMaps belum tersedia (mis. file gagal dimuat).
        const room0FromModule = window.GameMaps && window.GameMaps.room0 && window.GameMaps.room0.room
            ? window.GameMaps.room0.room
            : null;
        const room0 = room0FromModule || {
            id: 0,
            name: 'LOBBY & SECURITY GATE',
            subtitle: 'Prologue: Akses Masuk & 2FA',
            x: 80, y: 100, width: 700, height: 500,
            color: '#F8FAFC',
            accent: '#0284C7'
        };

        const room1FromModule = window.GameMaps && window.GameMaps.room1 && window.GameMaps.room1.room
            ? window.GameMaps.room1.room
            : null;
        const room1 = room1FromModule || {
            id: 1,
            name: 'RUANG KOMUNIKASI',
            subtitle: 'Chapter 1: The Inbox Anomaly',
            x: 880, y: 100, width: 700, height: 500,
            color: '#F8FAFC',
            accent: '#0284C7'
        };

        const room2FromModule = window.GameMaps && window.GameMaps.room2 && window.GameMaps.room2.room
            ? window.GameMaps.room2.room
            : null;
        const room2 = room2FromModule || {
            id: 2,
            name: 'RUANG SERVER & KRIPTO',
            subtitle: 'Chapter 2: Ciphered Secrets',
            x: 1680, y: 100, width: 700, height: 500,
            color: '#0F172A', // Suasana server agak gelap berlampu LED
            accent: '#38BDF8'
        };

        const room3FromModule = window.GameMaps && window.GameMaps.room3 && window.GameMaps.room3.room
            ? window.GameMaps.room3.room
            : null;
        const room3 = room3FromModule || {
            id: 3,
            name: 'RUANG ARSIP & DATABASE',
            subtitle: 'Chapter 3: Tracing Breadcrumbs',
            x: 1680, y: 700, width: 700, height: 500,
            color: '#F8FAFC',
            accent: '#0284C7'
        };

        const room4FromModule = window.GameMaps && window.GameMaps.room4 && window.GameMaps.room4.room
            ? window.GameMaps.room4.room
            : null;
        const room4 = room4FromModule || {
            id: 4,
            name: 'RUANG ANALITIK KEUANGAN',
            subtitle: 'Chapter 4: The Spreadsheet Matrix',
            x: 880, y: 700, width: 700, height: 500,
            color: '#F8FAFC',
            accent: '#0284C7'
        };

        const room5FromModule = window.GameMaps && window.GameMaps.room5 && window.GameMaps.room5.room
            ? window.GameMaps.room5.room
            : null;
        const room5 = room5FromModule || {
            id: 5,
            name: 'RUANG KOMANDO UTAMA',
            subtitle: 'Chapter 5: The Arrest Warrant (Boss Stage)',
            x: 80, y: 700, width: 700, height: 500,
            color: '#0F172A',
            accent: '#38BDF8'
        };

        this.rooms = [
            room0,
            room1,
            room2,
            room3,
            room4,
            room5
        ];

        // Sistem Pintu Antar-Ruangan dengan Lampu Indikator Merah/Hijau
        this.doors = [
            {
                id: 'door_0_1',
                fromRoom: 0, toRoom: 1,
                requiredChapter: 1,
                requiredLevel: 1,
                keycardName: 'Keycard Lv.1',
                x: 780, y: 320, width: 100, height: 80,
                indicatorX: 775, indicatorY: 300,
                isLocked: true
            },
            {
                id: 'door_1_2',
                fromRoom: 1, toRoom: 2,
                requiredChapter: 2,
                requiredLevel: 2,
                keycardName: 'Keycard Lv.2',
                x: 1580, y: 320, width: 100, height: 80,
                indicatorX: 1575, indicatorY: 300,
                isLocked: true
            },
            {
                id: 'door_2_3',
                fromRoom: 2, toRoom: 3,
                requiredChapter: 3,
                requiredLevel: 3,
                keycardName: 'Keycard Lv.3',
                x: 2000, y: 600, width: 80, height: 100,
                indicatorX: 1980, indicatorY: 645,
                isLocked: true
            },
            {
                id: 'door_3_4',
                fromRoom: 3, toRoom: 4,
                requiredChapter: 4,
                requiredLevel: 4,
                keycardName: 'Keycard Lv.4',
                x: 1580, y: 920, width: 100, height: 80,
                indicatorX: 1675, indicatorY: 900,
                isLocked: true
            },
            {
                id: 'door_4_5',
                fromRoom: 4, toRoom: 5,
                requiredChapter: 5,
                requiredLevel: 5,
                keycardName: 'Master Clearance',
                x: 780, y: 920, width: 100, height: 80,
                indicatorX: 875, indicatorY: 900,
                isLocked: true
            }
        ];

        // 6 NPC Pemberi Tugas Sesuai GDD Hal. 3
        // 6 NPC Pemberi Tugas Sesuai GDD Hal. 3
        // NPC ruang 0 (Officer Raka) diambil dari window.GameMaps.room0.npcs (modular),
        // NPC ruang 1-5 tetap hardcode di sini.
        const npcRoom0 = (window.GameMaps?.room0?.npcs) ? [...window.GameMaps.room0.npcs] : [
            {
                id: 'npc_raka',
                name: 'Officer Raka',
                role: 'Penjaga Gerbang',
                roomIndex: 0,
                x: 230, y: 248,
                color: '#0284C7',
                dialogues: [
                    'Selamat datang di Markas Intelijen Siber (Cyber HQ)! Saya Officer Raka.',
                    'Sebelum Anda diizinkan masuk ke Ruang Komunikasi, aktifkan ID Card dan verifikasi 2FA Anda di Terminal Registrasi sebelah kanan!',
                    'Gunakan kata sandi yang kuat agar firewall markas tidak memblokir akses Anda.'
                ],
                postDialogue: 'ID Card Anda sudah aktif. Silakan lewati gerbang menuju Ruang Komunikasi!'
            }
        ];
        const npcRoom1 = (window.GameMaps?.room1?.npcs) ? [...window.GameMaps.room1.npcs] : [
            {
                id: 'npc_maya',
                name: 'Analis Maya',
                role: 'Kepala Divisi Jaringan',
                roomIndex: 1,
                x: 1100, y: 260,
                color: '#06B6D4',
                dialogues: [
                    'Halo Agen! Kita mendeteksi puluhan email mencurigakan yang masuk ke server.',
                    'Pelaku menggunakan taktik rekayasa sosial (phishing) seperti hadiah diamond game palsu dan link beasiswa palsu.',
                    'Bantu saya menyortir kotak masuk di Meja Inbox. Temukan 1 file log asli untuk mendapatkan Keycard Level 2!'
                ],
                postDialogue: 'Kerja bagus! File log server berhasil diamankan dan Keycard Level 2 telah aktif.'
            }
        ];
        const npcRoom2 = (window.GameMaps?.room2?.npcs) ? [...window.GameMaps.room2.npcs] : [
            {
                id: 'npc_bima',
                name: 'Spesialis Bima',
                role: 'Teknisi Keamanan Kripto',
                roomIndex: 2,
                x: 1850, y: 318,
                color: '#8B5CF6',
                dialogues: [
                    'Ssst... lihat baris log obrolan ini. Teksnya tampak acak berantakan!',
                    'Pelaku menggunakan Caesar Cipher klasik untuk mengaburkan lokasi server peretasan.',
                    'Dekati Konsol Dekripsi di sisi kanan lorong ini. Putar roda sandi (Cipher Wheel) untuk memecahkan sandi abjad!'
                ],
                postDialogue: 'Luar biasa! Koordinat server terbaca jelas. Pintu Ruang Arsip kini terbuka untukmu.'
            }
        ];
        const npcRoom3 = (window.GameMaps?.room3?.npcs) ? [...window.GameMaps.room3.npcs] : [
            {
                id: 'npc_dira',
                name: 'Arsiparis Dira',
                role: 'Pengelola Data Digital',
                roomIndex: 3,
                x: 1882, y: 862,
                color: '#10B981',
                dialogues: [
                    'Selamat datang di ruang arsip. Log transaksi yang kita sita sangat berantakan.',
                    'Data transaksi digital tidak bisa diproses jika potongan teks bercampur aduk.',
                    'Gunakan Terminal Scraper untuk memindahkan potongan data ke kolom database yang tepat (Waktu, Pengirim, Nominal, Tujuan)!'
                ],
                postDialogue: 'Tabel database tersusun rapi dengan tipe data yang valid. Keycard Level 4 telah diberikan!'
            }
        ];
        const npcRoom4 = (window.GameMaps?.room4?.npcs) ? [...window.GameMaps.room4.npcs] : [
            {
                id: 'npc_sari',
                name: 'Lead Analyst Sari',
                role: 'Kepala Analis Data Keuangan',
                roomIndex: 4,
                x: 1118, y: 860,
                color: '#F59E0B',
                dialogues: [
                    'Agen, tabel transaksi dari Ruang Arsip memiliki banyak baris dana ilegal.',
                    'Kita harus menghitung total aliran dana menggunakan formula =SUM() dan menandai transaksi mencurigakan dengan logika =IF().',
                    'Buka Workstation Matrix di sebelah kanan lorong ini, susun formulanya hingga grafik identitas tersangka utama muncul!'
                ],
                postDialogue: 'Grafik transaksi telah mengungkap nama tersangka utama! Master Clearance menuju Ruang Komando telah diberikan.'
            }
        ];
        const npcRoom5 = (window.GameMaps?.room5?.npcs) ? [...window.GameMaps.room5.npcs] : [
            {
                id: 'npc_arya',
                name: 'Direktur Arya',
                role: 'Kepala Agensi Siber',
                roomIndex: 5,
                x: 312, y: 862,
                color: '#0F172A',
                dialogues: [
                    'Kerja investigasi yang sangat luar biasa, Agen!',
                    'Seluruh bukti digital telah terkumpul: log phishing, lokasi server, struktur database, dan bukti aliran dana.',
                    'Dekati Meja Hologram di sebelah kanan ruangan. Susun slide laporan bukti akhir lalu terbitkan Surat Penangkapan (WARRANT ISSUED)!'
                ],
                postDialogue: 'Surat penangkapan resmi telah diterbitkan. Tim lapangan sedang bergerak. Selamat atas kelulusan investigasimu!'
            }
        ];
        this.npcs = [
            ...npcRoom0,
            ...npcRoom1,
            ...npcRoom2,
            ...npcRoom3,
            ...npcRoom4,
            ...npcRoom5
        ];

        // 6 Terminal Komputer Misi Sesuai GDD Hal. 3
        // term_0 diambil dari window.GameMaps.room0.missionTrigger (modular)
        this.terminals = [
            {
                id: 'term_0',
                name: 'Orientasi & Registrasi Agen',
                chapter: 0,
                roomIndex: 0,
                x: (window.GameMaps?.room0?.missionTrigger?.x !== undefined) ? window.GameMaps.room0.missionTrigger.x : 260,
                y: (window.GameMaps?.room0?.missionTrigger?.y !== undefined) ? window.GameMaps.room0.missionTrigger.y : 218,
                width: (window.GameMaps?.room0?.missionTrigger?.width !== undefined) ? window.GameMaps.room0.missionTrigger.width : 152,
                height: (window.GameMaps?.room0?.missionTrigger?.height !== undefined) ? window.GameMaps.room0.missionTrigger.height : 62,
                prompt: (window.GameMaps?.room0?.missionTrigger?.prompt) ? window.GameMaps.room0.missionTrigger.prompt : '[E] Orientasi & Registrasi Agen',
                interactionRadius: (window.GameMaps?.room0?.missionTrigger?.interactionRadius !== undefined) ? window.GameMaps.room0.missionTrigger.interactionRadius : 95
            },
            {
                id: 'term_1',
                name: (window.GameMaps?.room1?.missionTrigger?.name) ? window.GameMaps.room1.missionTrigger.name : 'Meja Inbox (Email Sorter)',
                chapter: 1,
                roomIndex: 1,
                prop: (window.GameMaps?.room1?.missionTrigger?.prop) ? window.GameMaps.room1.missionTrigger.prop : 'inbox_station',
                x: (window.GameMaps?.room1?.missionTrigger?.x !== undefined) ? window.GameMaps.room1.missionTrigger.x : 1312,
                y: (window.GameMaps?.room1?.missionTrigger?.y !== undefined) ? window.GameMaps.room1.missionTrigger.y : 202,
                width: (window.GameMaps?.room1?.missionTrigger?.width !== undefined) ? window.GameMaps.room1.missionTrigger.width : 92,
                height: (window.GameMaps?.room1?.missionTrigger?.height !== undefined) ? window.GameMaps.room1.missionTrigger.height : 70,
                prompt: (window.GameMaps?.room1?.missionTrigger?.prompt) ? window.GameMaps.room1.missionTrigger.prompt : '[E] Akses Meja Inbox (Sortir Email Phishing)',
                interactionRadius: (window.GameMaps?.room1?.missionTrigger?.interactionRadius !== undefined) ? window.GameMaps.room1.missionTrigger.interactionRadius : 115
            },
            {
                id: 'term_2',
                name: (window.GameMaps?.room2?.missionTrigger?.name) ? window.GameMaps.room2.missionTrigger.name : 'Konsol Dekripsi',
                chapter: 2,
                roomIndex: 2,
                attachToFurniture: Boolean(window.GameMaps?.room2?.missionTrigger?.attachToFurniture ?? true),
                x: (window.GameMaps?.room2?.missionTrigger?.x !== undefined) ? window.GameMaps.room2.missionTrigger.x : 2142,
                y: (window.GameMaps?.room2?.missionTrigger?.y !== undefined) ? window.GameMaps.room2.missionTrigger.y : 300,
                width: (window.GameMaps?.room2?.missionTrigger?.width !== undefined) ? window.GameMaps.room2.missionTrigger.width : 86,
                height: (window.GameMaps?.room2?.missionTrigger?.height !== undefined) ? window.GameMaps.room2.missionTrigger.height : 66,
                prompt: (window.GameMaps?.room2?.missionTrigger?.prompt) ? window.GameMaps.room2.missionTrigger.prompt : '[E] Akses Konsol Dekripsi',
                interactionRadius: (window.GameMaps?.room2?.missionTrigger?.interactionRadius !== undefined) ? window.GameMaps.room2.missionTrigger.interactionRadius : 100
            },
            {
                id: 'term_3',
                name: (window.GameMaps?.room3?.missionTrigger?.name) ? window.GameMaps.room3.missionTrigger.name : 'Terminal Scraper',
                chapter: 3,
                roomIndex: 3,
                attachToFurniture: Boolean(window.GameMaps?.room3?.missionTrigger?.attachToFurniture ?? true),
                x: (window.GameMaps?.room3?.missionTrigger?.x !== undefined) ? window.GameMaps.room3.missionTrigger.x : 2158,
                y: (window.GameMaps?.room3?.missionTrigger?.y !== undefined) ? window.GameMaps.room3.missionTrigger.y : 826,
                width: (window.GameMaps?.room3?.missionTrigger?.width !== undefined) ? window.GameMaps.room3.missionTrigger.width : 88,
                height: (window.GameMaps?.room3?.missionTrigger?.height !== undefined) ? window.GameMaps.room3.missionTrigger.height : 66,
                prompt: (window.GameMaps?.room3?.missionTrigger?.prompt) ? window.GameMaps.room3.missionTrigger.prompt : '[E] Akses Terminal Scraper Basis Data',
                interactionRadius: (window.GameMaps?.room3?.missionTrigger?.interactionRadius !== undefined) ? window.GameMaps.room3.missionTrigger.interactionRadius : 110
            },
            {
                id: 'term_4',
                name: (window.GameMaps?.room4?.missionTrigger?.name) ? window.GameMaps.room4.missionTrigger.name : 'Workstation Matrix',
                chapter: 4,
                roomIndex: 4,
                attachToFurniture: Boolean(window.GameMaps?.room4?.missionTrigger?.attachToFurniture ?? true),
                x: (window.GameMaps?.room4?.missionTrigger?.x !== undefined) ? window.GameMaps.room4.missionTrigger.x : 1364,
                y: (window.GameMaps?.room4?.missionTrigger?.y !== undefined) ? window.GameMaps.room4.missionTrigger.y : 816,
                width: (window.GameMaps?.room4?.missionTrigger?.width !== undefined) ? window.GameMaps.room4.missionTrigger.width : 92,
                height: (window.GameMaps?.room4?.missionTrigger?.height !== undefined) ? window.GameMaps.room4.missionTrigger.height : 68,
                prompt: (window.GameMaps?.room4?.missionTrigger?.prompt) ? window.GameMaps.room4.missionTrigger.prompt : '[E] Akses Workstation Matrix (Formula =SUM & =IF)',
                interactionRadius: (window.GameMaps?.room4?.missionTrigger?.interactionRadius !== undefined) ? window.GameMaps.room4.missionTrigger.interactionRadius : 115
            },
            {
                id: 'term_5',
                name: (window.GameMaps?.room5?.missionTrigger?.name) ? window.GameMaps.room5.missionTrigger.name : 'Meja Hologram',
                chapter: 5,
                roomIndex: 5,
                attachToFurniture: Boolean(window.GameMaps?.room5?.missionTrigger?.attachToFurniture ?? true),
                x: (window.GameMaps?.room5?.missionTrigger?.x !== undefined) ? window.GameMaps.room5.missionTrigger.x : 542,
                y: (window.GameMaps?.room5?.missionTrigger?.y !== undefined) ? window.GameMaps.room5.missionTrigger.y : 822,
                width: (window.GameMaps?.room5?.missionTrigger?.width !== undefined) ? window.GameMaps.room5.missionTrigger.width : 94,
                height: (window.GameMaps?.room5?.missionTrigger?.height !== undefined) ? window.GameMaps.room5.missionTrigger.height : 74,
                prompt: (window.GameMaps?.room5?.missionTrigger?.prompt) ? window.GameMaps.room5.missionTrigger.prompt : '[E] Akses Meja Hologram Surat Penangkapan',
                interactionRadius: (window.GameMaps?.room5?.missionTrigger?.interactionRadius !== undefined) ? window.GameMaps.room5.missionTrigger.interactionRadius : 115
            }
        ];

        // 6 Objek Petunjuk Rahasia (Bonus Intel +50 Cyber Credits)
        // intel_0 (ruang 0) & intel_1 (ruang 1) diambil dari window.GameMaps (modular)
        const intelRoom0 = (window.GameMaps?.room0?.intel) ? [...window.GameMaps.room0.intel] : [];
        const intelRoom1 = (window.GameMaps?.room1?.intel) ? [...window.GameMaps.room1.intel] : [
            {
                id: 'intel_1',
                title: 'Daftar Domain Phishing',
                desc: 'Catatan alamat email penipu: waspadai domain palsu seperti @gmai1-support.com atau tautan login tidak resmi.',
                roomIndex: 1,
                x: 960, y: 160,
                isCollected: false
            }
        ];
        const intelRoom2 = (window.GameMaps?.room2?.intel) ? [...window.GameMaps.room2.intel] : [
            {
                id: 'intel_2',
                title: 'Tabel Sandi Caesar Cipher',
                desc: 'Prinsip kriptografi substitusi: setiap huruf alfabet digeser secara konstan (pergeseran kunci 3 langkah).',
                roomIndex: 2,
                x: 1732, y: 172,
                isCollected: false
            }
        ];
        const intelRoom3 = (window.GameMaps?.room3?.intel) ? [...window.GameMaps.room3.intel] : [
            {
                id: 'intel_3',
                title: 'Skema Atribut Database',
                desc: 'Struktur penyimpanan tabel relasional: pembagian field (kolom) dan record (baris) berdasarkan tipe data yang sesuai.',
                roomIndex: 3,
                x: 1762, y: 764,
                isCollected: false
            }
        ];
        const intelRoom4 = (window.GameMaps?.room4?.intel) ? [...window.GameMaps.room4.intel] : [
            {
                id: 'intel_4',
                title: 'Ringkasan Rumus Spreadsheet',
                desc: 'Sintaks fungsi agregasi =SUM(awal:akhir) dan fungsi logika =IF(kondisi; nilai_jika_benar; nilai_jika_salah).',
                roomIndex: 4,
                x: 962, y: 764,
                isCollected: false
            }
        ];
        const intelRoom5 = (window.GameMaps?.room5?.intel) ? [...window.GameMaps.room5.intel] : [
            {
                id: 'intel_5',
                title: 'Berkas Bukti Digital Final',
                desc: 'Studi kasus investigasi: menghubungkan anomali data numerik dengan identitas pelaku untuk penegakan hukum siber.',
                roomIndex: 5,
                x: 162, y: 764,
                isCollected: false
            }
        ];
        this.intelObjects = [
            ...intelRoom0,
            ...intelRoom1,
            ...intelRoom2,
            ...intelRoom3,
            ...intelRoom4,
            ...intelRoom5
        ].map(orb => ({
            ...orb,
            collected: Boolean(orb.collected || orb.isCollected)
        }));
        this.intelOrbs = this.intelObjects;

        // Furnitur Ruang 0 (LOBBY), 1 (KOMUNIKASI), 2 (SERVER), 3 (ARSIP), 4 (KEUANGAN), & 5 (KOMANDO UTAMA)
        this.lobbyFurniture = (window.GameMaps?.room0?.furniture) ? [...window.GameMaps.room0.furniture] : [];
        this.room1Furniture = (window.GameMaps?.room1?.furniture) ? [...window.GameMaps.room1.furniture] : [];
        this.room2Furniture = (window.GameMaps?.room2?.furniture) ? [...window.GameMaps.room2.furniture] : [];
        this.room3Furniture = (window.GameMaps?.room3?.furniture) ? [...window.GameMaps.room3.furniture] : [];
        this.room4Furniture = (window.GameMaps?.room4?.furniture) ? [...window.GameMaps.room4.furniture] : [];
        this.room5Furniture = (window.GameMaps?.room5?.furniture) ? [...window.GameMaps.room5.furniture] : [];

        // Bangun batas dinding & rintangan meja/server (Collision Boxes)
        this.rebuildObstacles();

        // Pre-sort renderables statis berdasarkan Y-sort satu kali saat peta diinisialisasi
        this.buildStaticRenderables();
    }

    /**
     * Menghitung tight hitbox alas bawah tiap prop/terminal (abaikan margin transparan PNG atas/samping)
     */
    getTightHitboxesForProp(item) {
        const w = item.w !== undefined ? item.w : item.width;
        const h = item.h !== undefined ? item.h : item.height;
        const propKey = item.prop || item.id || '';

        // 1. Sofa L (prop_19.png): bentuk L terbalik ke kanan-atas (Q(0,1) kosong)
        if (propKey === 'sofa_lounge') {
            return [
                {
                    x: item.x + w * 0.08,
                    y: item.y + h * 0.18,
                    width: w * 0.84,
                    height: h * 0.30
                },
                {
                    x: item.x + w * 0.52,
                    y: item.y + h * 0.42,
                    width: w * 0.40,
                    height: h * 0.52
                }
            ];
        }

        // 2. Pot tanaman (prop_01, prop_07, prop_08, prop_09, prop_28): hanya selebar alas pot di bagian bawah
        if (propKey.startsWith('decor_pot')) {
            return [
                {
                    x: item.x + w * 0.24,
                    y: item.y + h * 0.62,
                    width: w * 0.52,
                    height: h * 0.32
                }
            ];
        }

        // 3. Partisi pemisah zona (prop_10.png & prop_14.png)
        if (propKey === 'partition_01' || propKey === 'partition_02') {
            return [
                {
                    x: item.x + w * 0.16,
                    y: item.y + h * 0.50,
                    width: w * 0.68,
                    height: h * 0.44
                }
            ];
        }

        // 4a. Meja komando melengkung (command_desk / prop_11): alas lebar di bagian bawah tengah
        if (propKey === 'command_desk') {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.60,
                    width: w * 0.80,
                    height: h * 0.34
                }
            ];
        }

        // 4b. Meja kerja ganda (desk_double / prop_12): alas bawah penuh
        if (propKey === 'desk_double') {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.58,
                    width: w * 0.80,
                    height: h * 0.36
                }
            ];
        }

        // 4c. Konsol layar hologram besar (monitor_wall_02 / prop_05): alas bawah lebar
        if (propKey === 'monitor_wall_02') {
            return [
                {
                    x: item.x + w * 0.12,
                    y: item.y + h * 0.70,
                    width: w * 0.76,
                    height: h * 0.26
                }
            ];
        }

        // 4d. Terminal layar cyan (monitor_wall_03 / prop_17): alas bawah
        if (propKey === 'monitor_wall_03') {
            return [
                {
                    x: item.x + w * 0.15,
                    y: item.y + h * 0.68,
                    width: w * 0.70,
                    height: h * 0.28
                }
            ];
        }

        // 4e. Rak panel / server rack (server_rack_02, server_rack_04, server_rack_01): alas bawah
        if (propKey === 'server_rack_02' || propKey === 'server_rack_04' || propKey === 'server_rack_01') {
            return [
                {
                    x: item.x + w * 0.15,
                    y: item.y + h * 0.60,
                    width: w * 0.70,
                    height: h * 0.34
                }
            ];
        }

        // 4f. Scanner berdiri tinggi (server_rack_05 / prop_23): alas bawah sempit
        if (propKey === 'server_rack_05') {
            return [
                {
                    x: item.x + w * 0.20,
                    y: item.y + h * 0.72,
                    width: w * 0.60,
                    height: h * 0.24
                }
            ];
        }

        // 4g. Mesin kiosk berdiri (server_rack_03 / prop_15): alas bawah
        if (propKey === 'server_rack_03') {
            return [
                {
                    x: item.x + w * 0.18,
                    y: item.y + h * 0.65,
                    width: w * 0.64,
                    height: h * 0.30
                }
            ];
        }

        // 4h. Kabinet kompak (server_rack_06 / prop_27): alas bawah
        if (propKey === 'server_rack_06') {
            return [
                {
                    x: item.x + w * 0.15,
                    y: item.y + h * 0.60,
                    width: w * 0.70,
                    height: h * 0.34
                }
            ];
        }

        // 4i. Lemari arsip / loker (locker_arsip / prop_21): alas bawah
        if (propKey === 'locker_arsip') {
            return [
                {
                    x: item.x + w * 0.15,
                    y: item.y + h * 0.62,
                    width: w * 0.70,
                    height: h * 0.32
                }
            ];
        }

        // 4j. Rak Server, Mainframe, Cooling, & Firewall Ruang 2 (prop_31, 33, 34, 35, 37, 39, 40)
        if (
            propKey === 'prop_31_mainframe_front' ||
            propKey === 'prop_33_cryo_cooling_front' ||
            propKey === 'prop_34_firewall_tower_front' ||
            propKey === 'prop_35_fiber_switch_front' ||
            propKey === 'prop_37_mainframe_back' ||
            propKey === 'prop_39_cryo_cooling_back' ||
            propKey === 'prop_40_firewall_back'
        ) {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.58,
                    width: w * 0.80,
                    height: h * 0.36
                }
            ];
        }

        // 4k. Konsol Dekripsi & Diagnostic Cart Ruang 2 (prop_32, prop_36, prop_38)
        if (
            propKey === 'prop_32_decryption_console_front' ||
            propKey === 'prop_36_diagnostic_cart_front' ||
            propKey === 'prop_38_decryption_console_back'
        ) {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.56,
                    width: w * 0.80,
                    height: h * 0.38
                }
            ];
        }

        // 4l. Rak Database & Lemari Arsip Ruang 3 (prop_41, 43, 45, 46)
        if (
            propKey === 'prop_41_database_array_front' ||
            propKey === 'prop_43_archive_cabinet_front' ||
            propKey === 'prop_45_archive_cabinet_back' ||
            propKey === 'prop_46_database_array_back'
        ) {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.58,
                    width: w * 0.80,
                    height: h * 0.36
                }
            ];
        }

        // 4m. Meja Scraper Workstation & Kiosk Katalog Ruang 3 (prop_42, prop_44)
        if (
            propKey === 'prop_42_scraper_workstation_front' ||
            propKey === 'prop_44_catalog_kiosk_front'
        ) {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.56,
                    width: w * 0.80,
                    height: h * 0.38
                }
            ];
        }

        // 4n. Papan Grafik Ledger Ruang 4 (prop_48)
        if (propKey === 'prop_48_ledger_wall_board_front') {
            return [
                {
                    x: item.x + w * 0.12,
                    y: item.y + h * 0.60,
                    width: w * 0.76,
                    height: h * 0.34
                }
            ];
        }

        // 4o. Brankas Digital & Mesin Cetak Laporan Ruang 4 (prop_49, prop_52)
        if (
            propKey === 'prop_49_financial_vault_front' ||
            propKey === 'prop_52_document_printer_front'
        ) {
            return [
                {
                    x: item.x + w * 0.12,
                    y: item.y + h * 0.58,
                    width: w * 0.76,
                    height: h * 0.36
                }
            ];
        }

        // 4p. Workstation Matrix & Cubicle Analis Ruang 4 (prop_47, prop_50, prop_51)
        if (
            propKey === 'prop_47_matrix_workstation_front' ||
            propKey === 'prop_50_analyst_cubicle_front' ||
            propKey === 'prop_51_analyst_cubicle_back'
        ) {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.56,
                    width: w * 0.80,
                    height: h * 0.38
                }
            ];
        }

        // 4q. Layar Peta Ancaman Global Ruang Komando (prop_54)
        if (propKey === 'prop_54_threat_map_wall_screen_front') {
            return [
                {
                    x: item.x + w * 0.12,
                    y: item.y + h * 0.60,
                    width: w * 0.76,
                    height: h * 0.34
                }
            ];
        }

        // 4r. Pilar Pemindai Keamanan Ruang Komando (prop_58)
        if (propKey === 'prop_58_security_scanner_pillar_front') {
            return [
                {
                    x: item.x + w * 0.16,
                    y: item.y + h * 0.62,
                    width: w * 0.68,
                    height: h * 0.32
                }
            ];
        }

        // 4s. Meja Hologram, Meja Direktur, & Konsol Operator Taktis Ruang Komando (prop_53, 55, 56, 57)
        if (
            propKey === 'prop_53_hologram_command_table_front' ||
            propKey === 'prop_55_director_executive_desk_front' ||
            propKey === 'prop_56_tactical_operator_console_front' ||
            propKey === 'prop_57_tactical_operator_console_back'
        ) {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.56,
                    width: w * 0.80,
                    height: h * 0.38
                }
            ];
        }

        // 4j. Papan tulis dengan tanaman (whiteboard_presentasi / prop_20): alas bawah
        if (propKey === 'whiteboard_presentasi') {
            return [
                {
                    x: item.x + w * 0.12,
                    y: item.y + h * 0.58,
                    width: w * 0.76,
                    height: h * 0.36
                }
            ];
        }

        // 4k. Stasiun Meja Inbox (inbox_station / prop_29_inbox_station.svg): alas meja bawah
        if (propKey === 'inbox_station') {
            return [
                {
                    x: item.x + w * 0.10,
                    y: item.y + h * 0.52,
                    width: w * 0.80,
                    height: h * 0.40
                }
            ];
        }

        // 4l. Rak Switch Jaringan (network_switch / prop_30_network_switch.svg): alas rak bawah
        if (propKey === 'network_switch') {
            return [
                {
                    x: item.x + w * 0.16,
                    y: item.y + h * 0.58,
                    width: w * 0.68,
                    height: h * 0.36
                }
            ];
        }

        // 4. Rumus standar tight hitbox alas bawah untuk meja, terminal, dispenser, rak, dan kursi
        return [
            {
                x: item.x + w * 0.12,
                y: item.y + h * 0.55,
                width: w * 0.76,
                height: h * 0.38
            }
        ];
    }

    /**
     * Memotong interval [start, end] terhadap daftar celah pintu [{start, end}]
     */
    subtractWallCutouts(start, end, cutouts) {
        if (!cutouts || cutouts.length === 0) {
            return [{ start, end, cutStart: false, cutEnd: false }];
        }

        const sorted = cutouts
            .map(c => ({
                start: Math.max(start, c.start),
                end: Math.min(end, c.end)
            }))
            .filter(c => c.end > c.start)
            .sort((a, b) => a.start - b.start);

        const segments = [];
        let cursor = start;
        let cutPrev = false;

        for (const c of sorted) {
            if (c.start > cursor) {
                segments.push({
                    start: cursor,
                    end: c.start,
                    cutStart: cutPrev,
                    cutEnd: true
                });
            }
            if (c.end > cursor) {
                cursor = c.end;
                cutPrev = true;
            }
        }

        if (cursor < end) {
            segments.push({
                start: cursor,
                end,
                cutStart: cutPrev,
                cutEnd: false
            });
        }

        return segments;
    }

    /**
     * Menghitung segmen dinding perimeter (top, bottom, left, right) sebuah ruangan
     * yang otomatis terpotong pada posisi pintu di this.doors.
     */
    getRoomWallSegments(room) {
        const { top, side, bottom } = this.wallConfig || { top: 32, side: 20, bottom: 20 };
        const topCutouts = [];
        const bottomCutouts = [];
        const leftCutouts = [];
        const rightCutouts = [];

        for (const d of this.doors) {
            const overlapsX = d.x < room.x + room.width && (d.x + d.width) > room.x;
            const overlapsY = d.y < room.y + room.height && (d.y + d.height) > room.y;

            // Pintu di sisi atas ruangan
            if (overlapsX && ((d.y + d.height) === room.y || d.y === room.y)) {
                topCutouts.push({ start: d.x, end: d.x + d.width });
            }
            // Pintu di sisi bawah ruangan
            if (overlapsX && (d.y === (room.y + room.height) || (d.y + d.height) === (room.y + room.height))) {
                bottomCutouts.push({ start: d.x, end: d.x + d.width });
            }
            // Pintu di sisi kiri ruangan
            if (overlapsY && ((d.x + d.width) === room.x || d.x === room.x)) {
                leftCutouts.push({ start: d.y, end: d.y + d.height });
            }
            // Pintu di sisi kanan ruangan
            if (overlapsY && (d.x === (room.x + room.width) || (d.x + d.width) === (room.x + room.width))) {
                rightCutouts.push({ start: d.y, end: d.y + d.height });
            }
        }

        return {
            top: this.subtractWallCutouts(room.x, room.x + room.width, topCutouts).map(s => ({
                x: s.start,
                y: room.y,
                width: s.end - s.start,
                height: top,
                cutStart: s.cutStart,
                cutEnd: s.cutEnd
            })),
            bottom: this.subtractWallCutouts(room.x, room.x + room.width, bottomCutouts).map(s => ({
                x: s.start,
                y: room.y + room.height - bottom,
                width: s.end - s.start,
                height: bottom,
                cutStart: s.cutStart,
                cutEnd: s.cutEnd
            })),
            left: this.subtractWallCutouts(room.y, room.y + room.height, leftCutouts).map(s => ({
                x: room.x,
                y: s.start,
                width: side,
                height: s.end - s.start,
                cutStart: s.cutStart,
                cutEnd: s.cutEnd
            })),
            right: this.subtractWallCutouts(room.y, room.y + room.height, rightCutouts).map(s => ({
                x: room.x + room.width - side,
                y: s.start,
                width: side,
                height: s.end - s.start,
                cutStart: s.cutStart,
                cutEnd: s.cutEnd
            }))
        };
    }

    rebuildObstacles() {
        this.obstacles = [];

        // 1. Dinding perimeter sekeliling setiap ruangan (terpotong otomatis di celah pintu)
        this.rooms.forEach(r => {
            const segs = this.getRoomWallSegments(r);
            [...segs.top, ...segs.bottom, ...segs.left, ...segs.right].forEach(seg => {
                this.obstacles.push({
                    x: seg.x,
                    y: seg.y,
                    width: seg.width,
                    height: seg.height,
                    isWall: true
                });
            });
        });

        // 1b. Dinding pembatas samping koridor penghubung agar pemain tidak keluar jalur koridor
        this.doors.forEach(d => {
            if (d.width > d.height) {
                // Koridor horizontal: batas atas & bawah koridor
                const corridorWallThick = 16;
                this.obstacles.push({
                    x: d.x,
                    y: d.y - corridorWallThick,
                    width: d.width,
                    height: corridorWallThick,
                    isWall: true
                });
                this.obstacles.push({
                    x: d.x,
                    y: d.y + d.height,
                    width: d.width,
                    height: corridorWallThick,
                    isWall: true
                });
            } else {
                // Koridor vertikal: batas kiri & kanan koridor
                const corridorWallThick = 20;
                this.obstacles.push({
                    x: d.x - corridorWallThick,
                    y: d.y,
                    width: corridorWallThick,
                    height: d.height,
                    isWall: true
                });
                this.obstacles.push({
                    x: d.x + d.width,
                    y: d.y,
                    width: corridorWallThick,
                    height: d.height,
                    isWall: true
                });
            }
        });

        // 2. Rintangan Pintu Terkunci (jika pintu terkunci, tambahkan collider penghalang)
        this.doors.forEach(d => {
            if (d.isLocked) {
                this.obstacles.push({
                    x: d.x,
                    y: d.y,
                    width: d.width,
                    height: d.height,
                    isDoorCollider: true,
                    doorId: d.id
                });
            }
        });

        // 3. Rintangan Furnitur Meja & Komputer Terminal (tight hitbox alas bawah)
        this.terminals.forEach(t => {
            // Terminal yang menempel ke furnitur modular (mis. term_0 pada command_desk, term_2 pada prop_32)
            // menggunakan collider dari furnitur tersebut agar tidak menggandakan hitbox.
            if (t.attachToFurniture) return;
            const boxes = this.getTightHitboxesForProp(t);
            boxes.forEach(box => {
                this.obstacles.push({
                    x: box.x,
                    y: box.y,
                    width: box.width,
                    height: box.height,
                    isTerminal: true,
                    terminalId: t.id
                });
            });
        });

        // 4. Rintangan Kaki NPC (rapat di bagian kaki NPC)
        this.npcs.forEach(n => {
            this.obstacles.push({
                x: n.x - 11,
                y: n.y + 4,
                width: 22,
                height: 16
            });
        });

        // 5. Rintangan Furnitur Props Ruang 0..5 (tight hitbox per jenis prop)
        const allRoomFurniture = [
            ...(this.lobbyFurniture || []),
            ...(this.room1Furniture || []),
            ...(this.room2Furniture || []),
            ...(this.room3Furniture || []),
            ...(this.room4Furniture || []),
            ...(this.room5Furniture || [])
        ];
        allRoomFurniture.forEach(furn => {
            if (furn.collision) {
                const boxes = this.getTightHitboxesForProp(furn);
                boxes.forEach(box => {
                    this.obstacles.push({
                        x: box.x,
                        y: box.y,
                        width: box.width,
                        height: box.height,
                        isFurniture: true,
                        furnitureId: furn.id
                    });
                });
            }
        });

        // 6. Fallback Rak Server Ruang 2 & Rak Arsip Ruang 3 (hanya jika modul belum dimuat)
        if (!this.room2Furniture || this.room2Furniture.length === 0) {
            this.obstacles.push({ x: 1780, y: 350, width: 200, height: 40 });
            this.obstacles.push({ x: 2080, y: 350, width: 200, height: 40 });
        }
        if (!this.room3Furniture || this.room3Furniture.length === 0) {
            this.obstacles.push({ x: 1780, y: 950, width: 200, height: 40 });
            this.obstacles.push({ x: 2080, y: 950, width: 200, height: 40 });
        }
    }

    /**
     * Menghapus entri sprite offscreen cache ketika gambar selesai dimuat ulang.
     */
    invalidateSpriteCache(propKey) {
        if (!this.spriteCache || !propKey) return;
        const prefix = propKey + '|';
        for (const key of this.spriteCache.keys()) {
            if (key.startsWith(prefix)) {
                this.spriteCache.delete(key);
            }
        }
    }

    /**
     * Mengembalikan canvas offscreen yang sudah di-render dengan efek brightness(1.15)
     * dan ukuran target (targetW, targetH). Tidak pernah men-cache gambar yang belum
     * selesai dimuat atau memiliki dimensi <= 0.
     */
    getCachedSprite(propKey, w, h) {
        if (!propKey) return null;
        const img = this.terminalImages && this.terminalImages[propKey];
        if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
            return null;
        }

        const rawW = (w !== undefined && w !== null) ? Number(w) : img.naturalWidth;
        const rawH = (h !== undefined && h !== null) ? Number(h) : img.naturalHeight;
        const targetW = Math.round(rawW);
        const targetH = Math.round(rawH);
        if (!Number.isFinite(targetW) || !Number.isFinite(targetH) || targetW <= 0 || targetH <= 0) return null;

        const cacheKey = propKey + '|' + targetW + '|' + targetH;
        if (this.spriteCache.has(cacheKey)) {
            const cached = this.spriteCache.get(cacheKey);
            if (cached && cached.width > 0 && cached.height > 0) {
                return cached;
            }
            this.spriteCache.delete(cacheKey);
        }

        const offscreen = document.createElement('canvas');
        if (!offscreen || typeof offscreen.getContext !== 'function') return null;
        offscreen.width = targetW;
        offscreen.height = targetH;
        const octx = offscreen.getContext('2d');
        if (!octx) return null;

        octx.save();
        octx.filter = 'brightness(1.15)';
        octx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, targetW, targetH);
        octx.restore();

        // Simpan hasil ke cache hanya setelah gambar valid selesai dimuat
        if (img.complete && img.naturalWidth > 0 && offscreen.width > 0 && offscreen.height > 0) {
            this.spriteCache.set(cacheKey, offscreen);
        }
        return offscreen;
    }

    /**
     * Memperbarui posisi kamera mengikuti pemain (snap instan jika diminta atau belum valid).
     */
    updateCamera(snap = false) {
        if (!this.player) return;
        const px = Number(this.player.x);
        const py = Number(this.player.y);
        if (!Number.isFinite(px) || !Number.isFinite(py)) return;

        if (snap || !Number.isFinite(this.camera.x) || !Number.isFinite(this.camera.y)) {
            this.camera.x = px;
            this.camera.y = py;
            return;
        }

        this.camera.x += (px - this.camera.x) * 0.1;
        this.camera.y += (py - this.camera.y) * 0.1;
    }

    /**
     * Menghitung skala zoom kamera responsif pada layar HP/tablet sempit (< 768px)
     * atau landscape pendek agar area ruangan tetap luas terlihat tanpa mengubah
     * pengalaman standar desktop/PC (zoom === 1).
     */
    getCameraZoom() {
        const vw = Math.max(1, this.viewWidth || window.innerWidth || 1280);
        const vh = Math.max(1, this.viewHeight || window.innerHeight || 720);
        if (vw < 768) {
            return Math.max(0.58, Math.min(0.92, vw / 760));
        }
        if (vh < 500) {
            return Math.max(0.72, Math.min(0.95, vh / 520));
        }
        return 1;
    }

    /**
     * Cek apakah persegi panjang (x,y,w,h) berada di dalam viewport logis kamera dengan margin aman.
     * Menggunakan this.viewWidth dan this.viewHeight (bukan ukuran fisik canvas DPR).
     */
    isInViewport(x, y, w, h, margin = 350) {
        const vw = Math.max(1, this.viewWidth || window.innerWidth || 1280);
        const vh = Math.max(1, this.viewHeight || window.innerHeight || 720);
        const zoom = this.getCameraZoom();
        const effVw = vw / zoom;
        const effVh = vh / zoom;
        const cx = Number.isFinite(this.camera?.x) ? this.camera.x : (this.player?.x || 0);
        const cy = Number.isFinite(this.camera?.y) ? this.camera.y : (this.player?.y || 0);
        const screenX = x - cx + effVw / 2;
        const screenY = y - cy + effVh / 2;
        return (
            screenX + w + margin > 0 &&
            screenX - margin < effVw &&
            screenY + h + margin > 0 &&
            screenY - margin < effVh
        );
    }

    /**
     * Pre-sort seluruh renderables statis (furnitur, terminal, NPC, intel) berdasarkan
     * footY satu kali saat map diinisialisasi. Render loop hanya perlu men-sisipkan
     * pemain pada posisi Y yang benar tanpa memanggil .sort() pada ratusan objek.
     */
    buildStaticRenderables() {
        const renderables = [];

        const addFurniture = (furn) => {
            if (!furn || furn.isWallMounted) return;
            const propKey = furn.prop || furn.id || '';
            const w = furn.w !== undefined ? furn.w : furn.width;
            const h = furn.h !== undefined ? furn.h : furn.height;
            renderables.push({
                type: 'furniture',
                sortY: furn.y + h * 0.94,
                x: furn.x, y: furn.y, w: w, h: h,
                data: furn,
                propKey: propKey
            });
        };

        const addTerminal = (t) => {
            const w = t.width || 60;
            const h = t.height || 60;
            renderables.push({
                type: 'terminal',
                sortY: t.y + h * 0.94 + (t.attachToFurniture ? 1 : 0),
                x: t.x, y: t.y, w: w, h: h,
                data: t
            });
        };

        const addNPC = (npc) => {
            renderables.push({
                type: 'npc',
                sortY: npc.y + 18,
                x: npc.x - 20, y: npc.y - 30, w: 40, h: 60,
                data: npc
            });
        };

        const addIntel = (intel) => {
            renderables.push({
                type: 'intel',
                sortY: intel.y + 10,
                x: intel.x - 12, y: intel.y - 12, w: 24, h: 24,
                data: intel
            });
        };

        // Furnitur semua ruangan
        [
            ...(this.lobbyFurniture || []),
            ...(this.room1Furniture || []),
            ...(this.room2Furniture || []),
            ...(this.room3Furniture || []),
            ...(this.room4Furniture || []),
            ...(this.room5Furniture || [])
        ].forEach(addFurniture);

        // Terminal misi
        (this.terminals || []).forEach(addTerminal);

        // NPC
        (this.npcs || []).forEach(addNPC);

        // Objek Intel
        (this.intelObjects || []).forEach(addIntel);

        // Urutkan sekali berdasarkan sortY (terkecil ke terbesar)
        renderables.sort((a, b) => a.sortY - b.sortY);
        this.staticRenderables = renderables;
        this.staticRenderablesDirty = false;
    }


    getEffectiveClearanceLevel() {
        return Math.max(
            Number(this.unlockedLevel ?? 0) || 0,
            Number(this.keycardLevel ?? 0) || 0,
            Number(this.player?.clearanceLevel ?? 0) || 0,
            Number(this.currentChapter ?? 0) || 0
        );
    }

    getProgressStorageKey(userData = null) {
        const uid = userData?.id ?? this.userIdentity?.id ?? '';
        const nisn = userData?.nisn ?? this.userIdentity?.nisn ?? '';
        const safeUid = uid !== '' && uid !== null && uid !== undefined ? String(uid) : 'guest';
        const safeNisn = nisn ? String(nisn).replace(/[^a-zA-Z0-9_-]/g, '') : 'anon';
        return `cyber_sleuth_progress_v2_u_${safeUid}_n_${safeNisn}`;
    }

    loadLocalProgress(userData = null) {
        if (typeof localStorage === 'undefined') return null;
        try {
            const key = this.getProgressStorageKey(userData);
            const raw = localStorage.getItem(key);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return (parsed && typeof parsed === 'object') ? parsed : null;
        } catch (e) {
            return null;
        }
    }

    saveLocalProgress(userData = null) {
        if (typeof localStorage === 'undefined') return;
        try {
            const key = this.getProgressStorageKey(userData);
            const effectiveLevel = this.getEffectiveClearanceLevel();
            const payload = {
                userId: userData?.id ?? this.userIdentity?.id ?? null,
                nisn: userData?.nisn ?? this.userIdentity?.nisn ?? '',
                unlockedLevel: effectiveLevel,
                keycardLevel: effectiveLevel,
                completedMissions: [...new Set((this.completedMissions || []).map(n => Number(n)).filter(n => Number.isFinite(n) && n >= 0 && n <= 5))].sort((a, b) => a - b),
                roomClearances: { ...(this.roomClearances || {}) },
                pendingSyncChapters: [...new Set((this.pendingSyncChapters || []).map(n => Number(n)).filter(n => Number.isFinite(n) && n >= 0 && n <= 5))],
                credits: Math.max(0, Number(this.credits ?? 0) || 0),
                updatedAt: Date.now()
            };
            localStorage.setItem(key, JSON.stringify(payload));
        } catch (e) {
            // Abaikan error kuota/private browsing
        }
    }

    buildKeycardsArray(level) {
        const lvl = Math.max(0, Number(level) || 0);
        const cardNames = {
            1: 'Keycard Lv.1',
            2: 'Keycard Lv.2',
            3: 'Keycard Lv.3',
            4: 'Keycard Lv.4',
            5: 'Master Clearance'
        };
        const cards = [];
        for (let i = 1; i <= Math.min(lvl, 5); i++) {
            if (cardNames[i]) cards.push(cardNames[i]);
        }
        return cards;
    }

    reconcileProgressState(userData = null) {
        const local = this.loadLocalProgress(userData);

        const dbLevel = Math.max(
            Number(userData?.unlocked_level ?? 0) || 0,
            Number(userData?.keycard_level ?? 0) || 0,
            Number(userData?.current_chapter ?? 0) || 0
        );
        const localLevel = Math.max(
            Number(local?.unlockedLevel ?? 0) || 0,
            Number(local?.keycardLevel ?? 0) || 0
        );

        const mergedCompleted = new Set();
        const addCompletedList = (arr) => {
            if (!Array.isArray(arr)) return;
            arr.forEach(item => {
                const n = Number(item);
                if (Number.isFinite(n) && n >= 0 && n <= 5) {
                    mergedCompleted.add(n);
                }
            });
        };
        addCompletedList(this.completedMissions);
        addCompletedList(userData?.completed_missions);
        addCompletedList(local?.completedMissions);

        const mergedClearances = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, ...(this.roomClearances || {}) };
        if (local?.roomClearances && typeof local.roomClearances === 'object') {
            for (let r = 0; r <= 5; r++) {
                const val = Number(local.roomClearances[r] ?? local.roomClearances[String(r)] ?? 0) || 0;
                mergedClearances[r] = Math.max(Number(mergedClearances[r] || 0), val);
            }
        }
        if (userData?.room_clearances && typeof userData.room_clearances === 'object') {
            for (let r = 0; r <= 5; r++) {
                const val = Number(userData.room_clearances[r] ?? userData.room_clearances[String(r)] ?? 0) || 0;
                mergedClearances[r] = Math.max(Number(mergedClearances[r] || 0), val);
            }
        }

        // Rekonsiliasi: jika clearance ruangan >= 100% tercatat selesai, pastikan misi dianggap selesai
        for (let r = 0; r <= 5; r++) {
            if (Number(mergedClearances[r] || 0) >= 100) {
                mergedCompleted.add(r);
            }
        }

        // Sinkronkan misi sebelumnya berdasarkan dbLevel/localLevel
        const knownMaxLevel = Math.max(dbLevel, localLevel);
        for (let r = 0; r < Math.min(knownMaxLevel, 6); r++) {
            mergedCompleted.add(r);
            mergedClearances[r] = Math.max(Number(mergedClearances[r] || 0), 100);
        }

        let levelFromCompleted = 0;
        if (mergedCompleted.size > 0) {
            const maxDone = Math.max(...mergedCompleted);
            levelFromCompleted = (maxDone >= 5) ? 6 : (maxDone + 1);
        }

        const reconciledLevel = Math.max(
            dbLevel,
            localLevel,
            levelFromCompleted,
            this.getEffectiveClearanceLevel()
        );

        this.completedMissions = [...mergedCompleted].sort((a, b) => a - b);
        this.roomClearances = mergedClearances;
        this.unlockedLevel = reconciledLevel;
        this.keycardLevel = reconciledLevel;
        this.currentChapter = reconciledLevel;
        this.player.clearanceLevel = reconciledLevel;
        this.keycards = this.buildKeycardsArray(reconciledLevel);

        if (local?.credits !== undefined) {
            this.credits = Math.max(Number(this.credits ?? 0) || 0, Number(local.credits ?? 0) || 0);
            this.score = this.credits;
        }

        const pending = new Set(Array.isArray(local?.pendingSyncChapters) ? local.pendingSyncChapters.map(Number) : []);
        this.completedMissions.forEach(ch => {
            if (ch >= dbLevel) {
                pending.add(ch);
            }
        });
        this.pendingSyncChapters = [...pending].filter(n => Number.isFinite(n) && n >= 0 && n <= 5).sort((a, b) => a - b);

        this.saveLocalProgress(userData);

        if (this.pendingSyncChapters.length > 0 && (this.userIdentity?.id || userData?.id)) {
            this.flushPendingProgressSync();
        }

        return reconciledLevel;
    }

    async flushPendingProgressSync() {
        if (this._isFlushingSync || !this.pendingSyncChapters || this.pendingSyncChapters.length === 0) return;
        this._isFlushingSync = true;
        try {
            const chaptersToSync = [...this.pendingSyncChapters];
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
            for (const ch of chaptersToSync) {
                try {
                    const res = await fetch('/api/save-progress', {
                        method: 'POST',
                        credentials: 'same-origin',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': csrfToken
                        },
                        body: JSON.stringify({
                            chapter: ch,
                            unlocked_level: this.getEffectiveClearanceLevel(),
                            keycard_level: this.getEffectiveClearanceLevel(),
                            accuracy_score: Number(this.roomClearances?.[ch] || 100),
                            xp_earned: 0,
                            credits_earned: 0,
                            reconcile: true
                        })
                    });
                    if (res.ok) {
                        const data = await res.json();
                        if (data.success) {
                            this.pendingSyncChapters = this.pendingSyncChapters.filter(item => item !== ch);
                            if (data.data?.user && window.uiController) {
                                window.uiController.currentUser = data.data.user;
                                window.uiController.updateProfileCard(data.data.user);
                            }
                        }
                    }
                } catch (syncErr) {
                    console.warn('[WorldEngine] Gagal sinkronisasi ulang chapter', ch, syncErr);
                }
            }
            this.saveLocalProgress();
        } finally {
            this._isFlushingSync = false;
        }
    }

    updateDoorStates() {
        const clearance = this.getEffectiveClearanceLevel();
        this.doors.forEach(d => {
            const req = Number((d.requiredLevel !== undefined) ? d.requiredLevel : d.requiredChapter) || 0;
            d.isLocked = (clearance < req);
        });
        this.rebuildObstacles();
    }

    /**
     * Membuka pintu keluar dari sebuah ruangan (dipakai saat misi ruangan selesai).
     * Menghapus collider pintu sehingga pemain dapat melintas ke ruangan berikutnya.
     * @param {number} roomIndex - index ruangan asal pintu
     * @returns {boolean} true bila ada pintu yang berhasil dibuka
     */
    unlockDoorFromRoom(roomIndex) {
        const idx = Number(roomIndex);
        const door = this.doors.find(d => Number(d.fromRoom) === idx);
        if (!door) return false;
        const req = Number((door.requiredLevel !== undefined) ? door.requiredLevel : door.requiredChapter) || (idx + 1);
        const raisedLevel = Math.max(this.getEffectiveClearanceLevel(), req);
        this.unlockedLevel = raisedLevel;
        this.keycardLevel = raisedLevel;
        this.currentChapter = raisedLevel;
        this.player.clearanceLevel = raisedLevel;
        door.isLocked = false;
        this.updateDoorStates();
        if (typeof this.detectNearbyInteractables === 'function') {
            this.detectNearbyInteractables();
        }
        this.updateHUD();
        return true;
    }

    /**
     * Cek apakah pengguna sedang mengetik pada input/textarea/select/contentEditable
     */
    isTextInputFocused(target) {
        const el = target || (typeof document !== 'undefined' ? document.activeElement : null);
        if (!el || !el.tagName) return false;
        const tag = el.tagName.toUpperCase();
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
    }

    /**
     * Daftarkan Event Keyboard & Sentuh HP
     */
    bindInputEvents() {
        window.addEventListener('keydown', (e) => {
            if (this.isTextInputFocused(e.target)) return;

            if (this.isDialogueActive) {
                if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
                    this.advanceDialogue();
                }
                return;
            }

            const k = e.key.toLowerCase();
            if (k === 'w' || e.key === 'ArrowUp') this.keys.up = true;
            if (k === 's' || e.key === 'ArrowDown') this.keys.down = true;
            if (k === 'a' || e.key === 'ArrowLeft') this.keys.left = true;
            if (k === 'd' || e.key === 'ArrowRight') this.keys.right = true;
            if (e.key === 'Shift') this.keys.shift = true;

            // Tombol [E] / [Enter] / [Space] memicu interaksi
            if (k === 'e' || k === 'enter' || k === ' ') {
                this.handleInteractKey();
            }

            // Tombol [Tab] membuka Case Notebook
            if (e.key === 'Tab') {
                e.preventDefault();
                this.toggleCaseNotebook();
            }
        });

        window.addEventListener('keyup', (e) => {
            const k = e.key.toLowerCase();
            if (k === 'w' || e.key === 'ArrowUp') this.keys.up = false;
            if (k === 's' || e.key === 'ArrowDown') this.keys.down = false;
            if (k === 'a' || e.key === 'ArrowLeft') this.keys.left = false;
            if (k === 'd' || e.key === 'ArrowRight') this.keys.right = false;
            if (e.key === 'Shift') this.keys.shift = false;
        });

        // Handler global tombol interaksi mobile (#mobileControls / tap prompt [E])
        window.onMobileInteract = () => {
            if (this.isTextInputFocused()) return;
            if (this.isDialogueActive) {
                this.advanceDialogue();
                return;
            }
            this.handleInteractKey();
        };

        // Touch Virtual D-Pad Binding (fallback elemen vpad lama jika masih ada)
        this.bindTouchControls();
    }

    bindTouchControls() {
        const bindButton = (id, keyName) => {
            const btn = document.getElementById(id);
            if (!btn) return;

            const startHandler = (e) => {
                e.preventDefault();
                if (keyName === 'interact') {
                    this.handleInteractKey();
                } else {
                    this.keys[keyName] = true;
                }
            };

            const endHandler = (e) => {
                e.preventDefault();
                if (keyName !== 'interact') {
                    this.keys[keyName] = false;
                }
            };

            btn.addEventListener('touchstart', startHandler, { passive: false });
            btn.addEventListener('touchend', endHandler, { passive: false });
            btn.addEventListener('mousedown', startHandler);
            btn.addEventListener('mouseup', endHandler);
        };

        bindButton('vpad-up', 'up');
        bindButton('vpad-down', 'down');
        bindButton('vpad-left', 'left');
        bindButton('vpad-right', 'right');
        bindButton('vpad-sprint', 'shift');
        bindButton('vpad-action-e', 'interact');
    }

    /**
     * Game Loop Utama (Fisika, Update, & Rendering)
     */
    gameLoop(currentTime) {
        if (!this.isRunning) return;

        const dt = Math.min((currentTime - this.lastTime) / 1000, 0.05);
        this.lastTime = currentTime;

        this.update(dt);
        this.render();

        requestAnimationFrame((time) => this.gameLoop(time));
    }

    /**
     * Update Fisika Gerak & Deteksi Tabrakan
     */
    update(dt) {
        if (this.isDialogueActive) return;

        // Gabungkan input keyboard (WASD/Panah) dan kontrol sentuh virtual (window.MobileInput)
        const mi = (typeof window !== 'undefined' && window.MobileInput) ? window.MobileInput : {};

        // Kecepatan gerak
        const isSprinting = Boolean(this.keys.shift || mi.sprint);
        const speed = isSprinting ? this.player.sprintSpeed : this.player.speed;
        this.player.isSprinting = isSprinting;

        let moveX = 0;
        let moveY = 0;

        if (this.keys.up || mi.up) moveY -= 1;
        if (this.keys.down || mi.down) moveY += 1;
        if (this.keys.left || mi.left) moveX -= 1;
        if (this.keys.right || mi.right) moveX += 1;

        const isMoving = (moveX !== 0 || moveY !== 0);
        this.player.isMoving = isMoving;

        if (isMoving) {
            // Prioritas arah: dy > 0 -> front, dy < 0 -> back, dx > 0 -> right, dx < 0 -> left
            if (moveY > 0) this.player.direction = 'front';
            else if (moveY < 0) this.player.direction = 'back';
            else if (moveX > 0) this.player.direction = 'right';
            else if (moveX < 0) this.player.direction = 'left';

            // Normalisasi diagonal
            if (moveX !== 0 && moveY !== 0) {
                moveX *= 0.7071;
                moveY *= 0.7071;
            }

            // Akumulator waktu dalam detik & naikkan walkFrame setiap 0.14s (140ms)
            this.player.walkTimer = (this.player.walkTimer || 0) + dt;
            this.player.walkFrame = Math.floor(this.player.walkTimer / 0.14);

            this.player.animTimer += dt * (this.player.isSprinting ? 10 : 7);
            this.player.animFrame = Math.floor(this.player.animTimer) % 4;
        } else {
            this.player.walkTimer = 0;
            this.player.walkFrame = 0;
            this.player.animTimer = 0;
            this.player.animFrame = 0;
        }

        const newVx = moveX * speed;
        const newVy = moveY * speed;

        // Deteksi Tabrakan Sumbu X
        const nextX = this.player.x + newVx;
        if (!this.checkCollision(nextX, this.player.y)) {
            this.player.x = nextX;
        }

        // Deteksi Tabrakan Sumbu Y
        const nextY = this.player.y + newVy;
        if (!this.checkCollision(this.player.x, nextY)) {
            this.player.y = nextY;
        }

        // Kamera Halus Mengikuti Pemain (Smooth Lerp Follow)
        this.updateCamera(false);

        // Cek pengambilan otomatis orb INTEL +50 saat pemain berjalan melewati orb
        this.checkIntelPickup();

        // Update animasi teks mengambang (+50 INTEL CREDIT!)
        if (this.floatingTexts && this.floatingTexts.length > 0) {
            this.floatingTexts = this.floatingTexts.filter(ft => {
                ft.elapsed += dt;
                ft.y -= 28 * dt;
                return ft.elapsed < ft.duration;
            });
        }

        // Cari Objek Interaktif Terdekat
        this.detectNearbyInteractables();
    }

    /**
     * Memeriksa tabrakan kotak kaki pemain (tight foot hitbox) dengan seluruh obstacle
     */
    checkCollision(x, y) {
        const fh = this.player.footHitbox || { width: 18, height: 14, offsetY: 14 };
        const pLeft = x - fh.width / 2;
        const pRight = x + fh.width / 2;
        const pTop = y + fh.offsetY - fh.height / 2;
        const pBottom = y + fh.offsetY + fh.height / 2;

        // Ruangan aktif pemain untuk pembatasan cek tabrakan
        const currentRoom = this.getCurrentRoom();
        const rx = currentRoom ? currentRoom.x : 0;
        const ry = currentRoom ? currentRoom.y : 0;
        const rw = currentRoom ? currentRoom.width : 0;
        const rh = currentRoom ? currentRoom.height : 0;

        for (const obs of this.obstacles) {
            // Room-scoped: lewati obstacle yang jauh dari ruangan aktif dan dari pemain
            const ocx = obs.x + obs.width / 2;
            const ocy = obs.y + obs.height / 2;
            const inRoom = ocx >= rx && ocx <= rx + rw && ocy >= ry && ocy <= ry + rh;
            const nearPlayer = Math.hypot(ocx - x, ocy - y) < 250;
            if (!inRoom && !nearPlayer) continue;

            const oLeft = obs.x;
            const oRight = obs.x + obs.width;
            const oTop = obs.y;
            const oBottom = obs.y + obs.height;

            if (pRight > oLeft && pLeft < oRight && pBottom > oTop && pTop < oBottom) {
                // Jika menabrak pintu terkunci, mainkan audio peringatan ringan
                if (obs.isDoorCollider) {
                    // Penanda tabrakan pintu
                }
                return true;
            }
        }
        return false;
    }

    /**
     * Mendeteksi objek yang berada dalam radius interaksi (E)
     */
    detectNearbyInteractables() {
        const px = this.player.x;
        const py = this.player.y;
        const interactRadius = 95;

        this.nearbyInteractable = null;

        // 1. Cek NPC
        for (const npc of this.npcs) {
            const dist = Math.hypot(px - npc.x, py - npc.y);
            if (dist < interactRadius) {
                this.nearbyInteractable = {
                    type: 'npc',
                    data: npc,
                    prompt: `[E] Bicara dengan ${npc.name}`,
                    x: npc.x,
                    y: npc.y - 35
                };
                this.showInteractionBubble(this.nearbyInteractable.prompt);
                return;
            }
        }

        // 2. Cek Terminal Komputer Misi
        for (const term of this.terminals) {
            const centerX = term.x + term.width / 2;
            const centerY = term.y + term.height / 2;
            const dist = Math.hypot(px - centerX, py - centerY);
            const termRadius = term.interactionRadius || (interactRadius + 15);
            if (dist < termRadius) {
                // Prompt modul sudah menyertakan prefix [E]; jangan digandakan.
                const terminalPrompt = /^\[E\]/i.test(term.prompt)
                    ? term.prompt
                    : `[E] ${term.prompt}`;
                this.nearbyInteractable = {
                    type: 'terminal',
                    data: term,
                    prompt: terminalPrompt,
                    x: centerX,
                    y: term.y - 20
                };
                this.showInteractionBubble(this.nearbyInteractable.prompt);
                return;
            }
        }

        // 3. Cek Objek Intel Rahasia
        for (const intel of this.intelObjects) {
            if (intel.collected || intel.isCollected || this.collectedIntel.includes(intel.id)) continue;
            const dist = Math.hypot(px - intel.x, py - intel.y);
            if (dist < interactRadius) {
                this.nearbyInteractable = {
                    type: 'intel',
                    data: intel,
                    prompt: `[E] Periksa Intel: ${intel.title} (+50 Credits)`,
                    x: intel.x,
                    y: intel.y - 25
                };
                this.showInteractionBubble(this.nearbyInteractable.prompt);
                return;
            }
        }

        // 4. Cek Pintu Terkunci
        for (const door of this.doors) {
            const centerX = door.x + door.width / 2;
            const centerY = door.y + door.height / 2;
            const dist = Math.hypot(px - centerX, py - centerY);
            if (dist < interactRadius + 10) {
                const promptText = door.isLocked
                    ? `[E] Pintu Terkunci (${door.keycardName} Diperlukan)`
                    : `[E] Pintu Terbuka (Lewati)`;
                this.nearbyInteractable = {
                    type: 'door',
                    data: door,
                    prompt: promptText,
                    x: centerX,
                    y: door.y - 15
                };
                this.showInteractionBubble(this.nearbyInteractable.prompt);
                return;
            }
        }

        this.hideInteractionBubble();
    }

    showInteractionBubble(text) {
        const bubble = document.getElementById('world-interaction-prompt');
        if (bubble) {
            bubble.textContent = text;
            bubble.classList.remove('hidden');
        }
    }

    hideInteractionBubble() {
        const bubble = document.getElementById('world-interaction-prompt');
        if (bubble) {
            bubble.classList.add('hidden');
        }
    }

    /**
     * Aksi Interaksi Kontekstual [E]
     */
    handleInteractKey() {
        if (!this.nearbyInteractable) return;

        window.soundEngine.playClick();
        const item = this.nearbyInteractable;

        if (item.type === 'npc') {
            this.startNPCDialogue(item.data);
        } else if (item.type === 'terminal') {
            this.accessTerminal(item.data);
        } else if (item.type === 'intel') {
            this.collectSecretIntel(item.data);
        } else if (item.type === 'door') {
            this.interactWithDoor(item.data);
        }
    }

    /**
     * Memulai Percakapan RPG dengan NPC
     */
    startNPCDialogue(npc) {
        this.isDialogueActive = true;
        const isCompleted = (this.currentChapter > npc.roomIndex);
        const dialogueList = isCompleted 
            ? [npc.postDialogue] 
            : npc.dialogues;

        this.currentDialogue = {
            npc: npc,
            lines: dialogueList,
            lineIndex: 0
        };

        this.showDialogueLine();
    }

    showDialogueLine() {
        const diagBox = document.getElementById('rpg-dialog-box');
        const nameEl = document.getElementById('dialog-speaker-name');
        const roleEl = document.getElementById('dialog-speaker-role');
        const textEl = document.getElementById('dialog-speech-text');
        const avatarEl = document.getElementById('dialog-speaker-avatar');

        if (!diagBox || !this.currentDialogue) return;

        diagBox.classList.remove('hidden');
        nameEl.textContent = this.currentDialogue.npc.name;
        roleEl.textContent = this.currentDialogue.npc.role;
        avatarEl.style.borderColor = this.currentDialogue.npc.color;
        avatarEl.textContent = this.currentDialogue.npc.name.charAt(0);

        const fullText = this.currentDialogue.lines[this.currentDialogue.lineIndex];
        textEl.textContent = '';
        this.dialogueCharIndex = 0;

        if (this.dialogueTimer) clearInterval(this.dialogueTimer);

        // Efek Ketikan Teks Berjalan (Typewriter Effect)
        this.dialogueTimer = setInterval(() => {
            if (this.dialogueCharIndex < fullText.length) {
                textEl.textContent += fullText.charAt(this.dialogueCharIndex);
                if (this.dialogueCharIndex % 3 === 0) {
                    window.soundEngine.playType();
                }
                this.dialogueCharIndex++;
            } else {
                clearInterval(this.dialogueTimer);
            }
        }, 22);
    }

    advanceDialogue() {
        if (!this.currentDialogue) return;

        const fullText = this.currentDialogue.lines[this.currentDialogue.lineIndex];
        // Jika teks belum selesai mengetik, tampilkan langsung seluruh kalimat
        if (this.dialogueCharIndex < fullText.length) {
            clearInterval(this.dialogueTimer);
            document.getElementById('dialog-speech-text').textContent = fullText;
            this.dialogueCharIndex = fullText.length;
            return;
        }

        // Lanjut ke kalimat berikutnya
        this.currentDialogue.lineIndex++;
        if (this.currentDialogue.lineIndex < this.currentDialogue.lines.length) {
            this.showDialogueLine();
        } else {
            this.closeDialogue();
        }
    }

    closeDialogue() {
        this.isDialogueActive = false;
        this.currentDialogue = null;
        if (this.dialogueTimer) clearInterval(this.dialogueTimer);
        const diagBox = document.getElementById('rpg-dialog-box');
        if (diagBox) diagBox.classList.add('hidden');
    }

    /**
     * Interaksi Akses Terminal Misi (Tahap 4 Overlay Mini-Game)
     */
    accessTerminal(term) {
        const roomChapter = Number(term.chapter);
        const clearance = this.getEffectiveClearanceLevel();

        // Misi Prologue (Chapter 0) ditangani modul minigames/mission-0-prologue.js
        if (roomChapter === 0) {
            if (window.GameMissions && window.GameMissions.mission0) {
                window.GameMissions.mission0.openModal();
            } else {
                window.soundEngine.playBuzzer();
                console.warn('[WorldEngine] Modul misi 0 (mission-0-prologue.js) belum dimuat.');
            }
            return;
        }

        if (clearance < roomChapter) {
            window.soundEngine.playBuzzer();
            alert(`Akses Ditolak: Anda harus menyelesaikan Chapter ${clearance} (Keycard Lv.${roomChapter} diperlukan) terlebih dahulu.`);
            return;
        }

        // Misi Chapter 1 (Meja Inbox) ditangani modul minigames/mission-1-communication.js
        if (roomChapter === 1 && window.GameMissions && window.GameMissions.mission1) {
            window.soundEngine.playSuccess();
            window.GameMissions.mission1.openModal();
            return;
        }

        window.soundEngine.playSuccess();

        // Buka Overlay Mini-Game Interaktif Tanpa Pindah Halaman
        if (window.minigames) {
            window.minigames.openChapter(roomChapter);
        }
    }

    /**
     * Memeriksa setiap frame apakah pemain berada dalam jarak <= 50px dari orb INTEL +50
     */
    checkIntelPickup() {
        if (!this.intelObjects || !this.player) return;

        for (const orb of this.intelObjects) {
            if (orb.collected || orb.isCollected || this.collectedIntel.includes(orb.id)) continue;

            const dist = Math.hypot(this.player.x - orb.x, this.player.y - orb.y);
            if (dist <= 50) {
                this.collectIntelOrb(orb);
            }
        }
    }

    /**
     * Mengambil orb INTEL +50, menambah kredit, memunculkan floating text,
     * memutar suara, memperbarui HUD, dan menyimpan ke /api/save-progress.
     */
    async collectIntelOrb(orb) {
        if (!orb || orb.collected || orb.isCollected || this.collectedIntel.includes(orb.id)) {
            return;
        }

        // 1. Tandai orb sudah diambil agar langsung hilang dari kanvas
        orb.collected = true;
        orb.isCollected = true;
        this.collectedIntel.push(orb.id);

        // 2. Tambah +50 ke poin / credits pemain
        const rewardCredits = 50;
        this.credits = (parseInt(this.credits, 10) || 0) + rewardCredits;
        this.score = this.credits;

        // 3. Notifikasi mengambang di atas karakter
        this.floatingTexts.push({
            x: this.player.x,
            y: this.player.y - 52,
            text: '+50 INTEL CREDIT!',
            color: '#FBBF24',
            elapsed: 0,
            duration: 1.6
        });

        // 4. Putar efek suara pickup
        if (window.AudioManager && typeof window.AudioManager.playPickup === 'function') {
            window.AudioManager.playPickup();
        } else if (window.soundEngine && typeof window.soundEngine.playSuccess === 'function') {
            window.soundEngine.playSuccess();
        }

        // 5. Perbarui HUD & UIController
        if (window.uiController && typeof window.uiController.updateCreditsHUD === 'function') {
            window.uiController.updateCreditsHUD(this.credits);
        }
        this.updateHUD();

        // 6. Simpan progres ke POST /api/save-progress
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
        try {
            const res = await fetch('/api/save-progress', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify({
                    type: 'intel',
                    intel_id: orb.id,
                    credits_earned: rewardCredits
                })
            });
            const data = await res.json();
            if (data.success && data.data && data.data.user) {
                this.credits = parseInt(data.data.user.cyber_credits, 10) || this.credits;
                this.score = this.credits;
                if (window.uiController) {
                    window.uiController.currentUser = data.data.user;
                    window.uiController.updateProfileCard(data.data.user);
                    if (window.uiController.updateCreditsHUD) {
                        window.uiController.updateCreditsHUD(this.credits);
                    }
                }
            }
        } catch (e) {
            console.warn('[WorldEngine] Gagal menyimpan bonus intel ke server:', e);
        }
    }

    /**
     * Single Source of Truth untuk unlock level berikutnya (Level 0 -> 1 -> 2 -> 3 -> 4 -> 5).
     * Memastikan progres tidak pernah mundur (Math.max), pintu & collider langsung terbuka
     * pada frame yang sama, status tersimpan di localStorage per-akun, dan disinkronkan ke API.
     */
    async unlockNextLevel(completedLevel, options = {}) {
        const lvl = Number(completedLevel);
        const safeCompletedLevel = Number.isFinite(lvl) ? Math.max(0, Math.min(5, lvl)) : 0;
        const chapter = (options.chapter !== undefined) ? Number(options.chapter) : safeCompletedLevel;
        const targetUnlocked = (safeCompletedLevel >= 5) ? 6 : (safeCompletedLevel + 1);
        const serverUserLevel = options.user
            ? Math.max(Number(options.user.unlocked_level ?? 0) || 0, Number(options.user.keycard_level ?? 0) || 0, Number(options.user.current_chapter ?? 0) || 0)
            : 0;
        const nextLevel = Math.max(this.getEffectiveClearanceLevel(), targetUnlocked, serverUserLevel);

        // 1. Tandai misi Level N selesai & naikkan clearance/keycard secara konsisten
        const missionSet = new Set((this.completedMissions || []).map(n => Number(n)).filter(n => Number.isFinite(n) && n >= 0));
        missionSet.add(safeCompletedLevel);
        this.completedMissions = [...missionSet].sort((a, b) => a - b);

        this.roomClearances = this.roomClearances || {};
        this.roomClearances[safeCompletedLevel] = Math.max(
            Number(this.roomClearances[safeCompletedLevel] || 0),
            Number(options.accuracy ?? 100) || 100,
            100
        );

        this.unlockedLevel = nextLevel;
        this.keycardLevel = nextLevel;
        this.currentChapter = nextLevel;
        this.player.clearanceLevel = nextLevel;
        this.systemClearance = 100;

        // 2. Berikan Keycard sesuai level berikutnya
        const keycardMap = {
            1: { name: 'Keycard Lv.1', icon: '/images/ui/03_keycard_lv1.png' },
            2: { name: 'Keycard Lv.2', icon: '/images/ui/04_keycard_lv2.png' },
            3: { name: 'Keycard Lv.3', icon: '/images/ui/05_keycard_lv3.png' },
            4: { name: 'Keycard Lv.4', icon: '/images/ui/05_keycard_lv3.png' },
            5: { name: 'Master Clearance', icon: '/images/ui/05_keycard_lv3.png' },
            6: { name: 'Master Clearance', icon: '/images/ui/05_keycard_lv3.png' }
        };
        const grantedCard = keycardMap[nextLevel] || { name: `Keycard Lv.${nextLevel}`, icon: '/images/ui/05_keycard_lv3.png' };
        this.keycards = this.buildKeycardsArray(nextLevel);

        // 3. Sinkronkan data user bila sudah dikirim oleh pemanggil (mis. minigames.js)
        if (options.user) {
            this.credits = Math.max(Number(this.credits ?? 0) || 0, Number(options.user.cyber_credits ?? 0) || 0);
            this.score = this.credits;
        } else {
            this.credits = (parseInt(this.credits, 10) || 0) + (parseInt(options.credits, 10) || 0);
            this.score = this.credits;
        }

        // 4. Buka pintu stage berikutnya, hapus collider pintu, & segarkan interaksi seketika
        this.updateDoorStates();
        this.unlockDoorFromRoom(safeCompletedLevel);
        if (typeof this.detectNearbyInteractables === 'function') {
            this.detectNearbyInteractables();
        }

        // 5. Simpan progres ke cache localStorage terikat akun segera
        this.saveLocalProgress(options.user || null);

        // 6. Audio sukses + unlock
        if (window.soundEngine) {
            try {
                if (typeof window.soundEngine.playUnlock === 'function') window.soundEngine.playUnlock();
                if (typeof window.soundEngine.playSuccess === 'function') window.soundEngine.playSuccess();
            } catch (audioErr) {}
        }

        // 7. Perbarui HUD & render ulang di frame yang sama
        this.updateHUD();
        if (window.uiController && typeof window.uiController.updateCreditsHUD === 'function') {
            window.uiController.updateCreditsHUD(this.credits);
        }
        if (this.ctx && typeof this.render === 'function') {
            try {
                this.render();
            } catch (renderErr) {}
        }

        // 8. Tampilkan notifikasi banner yang jelas
        if (!options.silentToast) {
            const stageNames = {
                0: 'Ruang Komunikasi',
                1: 'Ruang Server & Kripto',
                2: 'Ruang Arsip & Database',
                3: 'Ruang Analitik Keuangan',
                4: 'Ruang Komando Utama',
                5: 'Epilogue Cyber HQ'
            };
            const stageText = stageNames[safeCompletedLevel] || 'Stage Berikutnya';
            this.showMissionBanner(`MISI SELESAI! ${grantedCard.name} Diperoleh — Akses ke ${stageText} Terbuka`);
        }

        // 9. Simpan ke /api/save-progress jika belum disimpan oleh pemanggil
        if (options.save !== false) {
            return this.syncProgressToServer(chapter, nextLevel, options);
        }
        return { success: true, unlocked_level: nextLevel };
    }

    async syncProgressToServer(chapter, nextLevel, options = {}) {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
        const payload = {
            chapter: Number(chapter),
            unlocked_level: Number(nextLevel),
            keycard_level: Number(nextLevel),
            badge_name: options.badgeName || '',
            accuracy_score: options.accuracy !== undefined ? Number(options.accuracy) : 100,
            xp_earned: options.xp !== undefined ? Number(options.xp) : 150,
            credits_earned: options.credits !== undefined ? Number(options.credits) : 100
        };

        let lastError = null;
        for (let attempt = 1; attempt <= 2; attempt++) {
            try {
                const res = await fetch('/api/save-progress', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': csrfToken
                    },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (res.ok && data && data.success) {
                    if (data.data?.user) {
                        const srvLvl = Math.max(
                            Number(data.data.user.unlocked_level ?? 0) || 0,
                            Number(data.data.user.current_chapter ?? 0) || 0,
                            this.getEffectiveClearanceLevel()
                        );
                        this.unlockedLevel = srvLvl;
                        this.keycardLevel = srvLvl;
                        this.currentChapter = srvLvl;
                        this.player.clearanceLevel = srvLvl;
                        this.credits = Math.max(Number(this.credits ?? 0) || 0, Number(data.data.user.cyber_credits ?? 0) || 0);
                        this.score = this.credits;
                        this.pendingSyncChapters = (this.pendingSyncChapters || []).filter(c => c !== Number(chapter));
                        this.updateDoorStates();
                        this.updateHUD();
                        this.saveLocalProgress(data.data.user);

                        if (window.uiController) {
                            window.uiController.currentUser = data.data.user;
                            window.uiController.updateProfileCard(data.data.user);
                            if (window.uiController.updateCreditsHUD) {
                                window.uiController.updateCreditsHUD(this.credits);
                            }
                        }
                    }
                    return data;
                }
                lastError = new Error(data?.message || `HTTP ${res.status}`);
            } catch (e) {
                lastError = e;
            }
        }

        console.error('[WorldEngine] Gagal menyimpan progres misi ke server setelah 2 percobaan:', lastError);
        const pendingSet = new Set(this.pendingSyncChapters || []);
        pendingSet.add(Number(chapter));
        this.pendingSyncChapters = [...pendingSet];
        this.saveLocalProgress();
        return { success: false, error: lastError ? lastError.message : 'Network error' };
    }

    /**
     * Alias kompatibel untuk penyelesaian misi ruangan: mendelegasikan ke unlockNextLevel.
     */
    async completeRoomMission(roomId, options = {}) {
        const chapter = (options.chapter !== undefined) ? Number(options.chapter) : Number(roomId);
        return this.unlockNextLevel(chapter, options);
    }

    /**
     * Menampilkan banner/toast notifikasi saat misi selesai atau keycard diterima
     */
    showMissionBanner(message) {
        if (!document || !document.body) return;
        const prev = document.getElementById('world-mission-banner');
        if (prev) prev.remove();

        const banner = document.createElement('div');
        banner.id = 'world-mission-banner';
        banner.className = 'fixed top-4 right-4 z-[60] px-4 py-3 rounded-xl bg-slate-900/95 border border-emerald-400/60 text-emerald-300 font-cyber font-bold text-xs sm:text-sm shadow-2xl shadow-emerald-950/60 flex items-center gap-2.5 backdrop-blur-md';
        banner.innerHTML = `
            <i class="fas fa-key text-emerald-400"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(banner);

        setTimeout(() => {
            banner.style.transition = 'opacity 0.5s ease';
            banner.style.opacity = '0';
            setTimeout(() => banner.remove(), 500);
        }, 3800);
    }

    async simulateCompleteMission(chapter) {
        return this.completeRoomMission(chapter, {
            chapter: chapter,
            accuracy: 95.0,
            xp: 250,
            credits: 100
        });
    }

    /**
     * Interaksi [E] dengan Objek Intel Rahasia (+50 Cyber Credits)
     */
    async collectSecretIntel(intel) {
        await this.collectIntelOrb(intel);
    }

    /**
     * Interaksi dengan Pintu
     */
    interactWithDoor(door) {
        if (door.isLocked) {
            window.soundEngine.playBuzzer();
            alert(
                `[AKSES DITOLAK // PINTU TERKUNCI]\n\n` +
                `Pintu ini memerlukan verifikasi: ${door.keycardName}.\n` +
                `Selesaikan tugas investigasi pada terminal komputer di ruangan aktif untuk membuka akses pintu.`
            );
        } else {
            window.soundEngine.playUnlock();
            // Geser sedikit posisi pemain melewati pintu
            if (door.id === 'door_2_3') {
                this.player.y += 120;
            } else if (door.id === 'door_0_1' || door.id === 'door_1_2') {
                this.player.x += 120;
            } else {
                this.player.x -= 120;
            }
        }
    }

    /**
     * Toggle Modal Case Notebook (Buku Catatan Detektif)
     */
    toggleCaseNotebook() {
        const modal = document.getElementById('modal-case-notebook');
        if (!modal) return;
        window.soundEngine.playClick();
        if (modal.classList.contains('hidden')) {
            this.populateCaseNotebook();
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        } else {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    }

    populateCaseNotebook() {
        const listEl = document.getElementById('notebook-intel-list');
        const objEl = document.getElementById('notebook-current-objective');
        if (!listEl) return;

        // Current Objective
        const currentRoom = this.rooms[Math.min(this.currentChapter, 5)];
        if (objEl) {
            objEl.textContent = `Selesaikan investigasi di ${currentRoom.name} (${currentRoom.subtitle})`;
        }

        listEl.innerHTML = '';
        this.intelObjects.forEach(intel => {
            const isFound = this.collectedIntel.includes(intel.id);
            const item = document.createElement('div');
            item.className = `p-3 rounded-lg border text-xs font-code transition ${
                isFound 
                    ? 'bg-slate-900 border-sky-500/50 text-slate-200' 
                    : 'bg-slate-950/60 border-slate-800 text-slate-500'
            }`;
            item.innerHTML = `
                <div class="flex items-center justify-between mb-1">
                    <span class="font-bold ${isFound ? 'text-sky-400 font-cyber' : 'text-slate-600'}">
                        ${isFound ? '<i class="fas fa-file-shield mr-1"></i>' : '<i class="fas fa-lock mr-1"></i>'} 
                        ${isFound ? intel.title : 'Berkas Rahasia Terkunci'}
                    </span>
                    <span class="text-[10px] px-1.5 py-0.5 rounded ${isFound ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-500'}">
                        ${isFound ? 'TERUNGKAP' : 'BELUM DITEMUKAN'}
                    </span>
                </div>
                <p class="text-[11px] leading-relaxed">${isFound ? intel.desc : 'Eksplorasi sudut ruangan markas siber untuk menemukan potongan berkas ini.'}</p>
            `;
            listEl.appendChild(item);
        });
    }

    updateHUD() {
        // Tentukan ruangan saat ini berdasarkan posisi pemain
        const currentRoom = this.getCurrentRoom();
        const roomNameEl = document.getElementById('hud-room-name');
        const clearanceEl = document.getElementById('hud-clearance-bar');
        const keycardEl = document.getElementById('hud-keycard-badge');

        if (roomNameEl && currentRoom) {
            roomNameEl.textContent = currentRoom.name;
        }

        if (clearanceEl) {
            clearanceEl.style.width = `${this.systemClearance}%`;
        }

        // Level clearance aktif (mengambil nilai tertinggi dari seluruh state progres)
        const level = this.getEffectiveClearanceLevel();

        // Teks level ditulis ke span khusus agar <img> ikon keycard tidak terhapus
        const keycardLevelEl = document.getElementById('hud-keycard-level-text');
        const keycardIconEl = document.getElementById('hud-keycard-icon');
        if (keycardLevelEl) {
            keycardLevelEl.textContent = `Level ${level}`;
        } else if (keycardEl) {
            keycardEl.textContent = `Level ${level}`;
        }

        // Update Keycard Icon berdasarkan Level Clearance
        if (window.uiController && typeof window.uiController.updateKeycardIcon === 'function') {
            window.uiController.updateKeycardIcon(level);
        } else if (keycardIconEl) {
            if (level <= 0) {
                keycardIconEl.classList.add('hidden');
            } else {
                const iconMap = {
                    1: '/images/ui/03_keycard_lv1.png',
                    2: '/images/ui/04_keycard_lv2.png',
                    3: '/images/ui/05_keycard_lv3.png'
                };
                keycardIconEl.src = iconMap[Math.min(level, 3)] || '/images/ui/05_keycard_lv3.png';
                keycardIconEl.classList.remove('hidden');
            }
        }

        // Update Padlock Status berdasarkan pintu keluar ruangan saat ini (fallback level <= 0)
        const currentRoomId = currentRoom ? Number(currentRoom.id) : 0;
        const roomExitDoor = this.doors.find(d => Number(d.fromRoom) === currentRoomId);
        const isLocked = roomExitDoor ? Boolean(roomExitDoor.isLocked) : (level <= 0);
        if (window.uiController && typeof window.uiController.updatePadlockStatus === 'function') {
            window.uiController.updatePadlockStatus(isLocked);
        }

        // Update HUD Credits
        const creditsVal = Math.max(0, Number(this.credits ?? this.score ?? 0) || 0);
        const creditsEl = document.getElementById('hud-credits-text');
        if (creditsEl) {
            creditsEl.textContent = String(creditsVal);
        }
        if (window.uiController && typeof window.uiController.updateCreditsHUD === 'function') {
            window.uiController.updateCreditsHUD(creditsVal);
        }

        // Show/Hide Quest Icon (tampilkan di chapter 1)
        if (window.uiController && window.uiController.setQuestIcon) {
            window.uiController.setQuestIcon(this.currentChapter >= 1);
        }

        // Show/Hide Intel Icon (tampilkan di chapter 2+)
        if (window.uiController && window.uiController.setIntelIcon) {
            window.uiController.setIntelIcon(this.currentChapter >= 2);
        }

        // Rotate Drone Icon for animation
        const angle = (this.frameCount || 0) * 10;
        if (window.uiController && window.uiController.updateDroneIcon) {
            window.uiController.updateDroneIcon(angle);
        }
    }

    getCurrentRoom() {
        const px = this.player.x;
        const py = this.player.y;
        for (const r of this.rooms) {
            if (px >= r.x && px <= r.x + r.width && py >= r.y && py <= r.y + r.height) {
                return r;
            }
        }
        return this.rooms[0];
    }

    // =========================================================================
    // RENDERING ENGINE (HTML5 CANVAS 2D)
    // =========================================================================
    render() {
        const ctx = this.ctx;
        if (!ctx || !this.canvas) return;

        // Sinkronkan ulang ukuran jika clientWidth/clientHeight berubah (mis. buka DevTools Inspect)
        const cw = this.canvas.clientWidth;
        const ch = this.canvas.clientHeight;
        if (cw > 0 && ch > 0 && (cw !== this.viewWidth || ch !== this.viewHeight)) {
            this.resize();
        }

        const dpr = this._dpr || Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
        const vw = Math.max(1, this.viewWidth || window.innerWidth || 1280);
        const vh = Math.max(1, this.viewHeight || window.innerHeight || 720);

        // Terapkan transformasi DPR di setiap awal render agar state kanvas selalu konsisten
        if (typeof ctx.setTransform === 'function') {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        // Pastikan posisi kamera diperbarui/valid sebelum pengecekan isInViewport()
        if (!Number.isFinite(this.camera?.x) || !Number.isFinite(this.camera?.y)) {
            this.updateCamera(true);
        } else if (!this.isRunning) {
            this.updateCamera(true);
        }

        if (!this.terminalImagesLoaded) {
            this.loadTerminalImages();
            this.terminalImagesLoaded = true;
        }

        // Reset layar ke background gelap markas
        ctx.fillStyle = '#060A12';
        ctx.fillRect(0, 0, vw, vh);

        ctx.save();
        try {
            // Transformasi Kamera + Zoom Responsif untuk Layar HP/Tablet (< 768px)
            const zoom = this.getCameraZoom();
            ctx.translate(vw / 2, vh / 2);
            if (zoom !== 1 && typeof ctx.scale === 'function') {
                ctx.scale(zoom, zoom);
            }
            ctx.translate(-this.camera.x, -this.camera.y);

            // 1. Gambar Koridor & Lantai 6 Ruangan (dengan viewport culling per ruangan)
            this.renderFloors(ctx);

            // 2. Gambar Dinding Perimeter Berbasis prop_21.png (dengan viewport culling)
            this.renderRoomWalls(ctx);

            // 3. Gambar Panel & Monitor yang Menempel di Dinding Atas (jika ada)
            this.renderWallMountedFurniture(ctx);

            // 4. Gambar Pintu dengan Lampu Indikator Merah/Hijau (dengan viewport culling)
            this.renderDoors(ctx);

            // 5. Gambar renderables statis yang sudah di-pre-sort berdasarkan Y-sort,
            //    sisipkan pemain pada posisi Y yang benar tanpa .sort() per frame.
            const playerSortY = this.player.y + 18;
            let playerDrawn = false;
            const now = Date.now();

            for (const r of this.staticRenderables) {
                // Sisipkan pemain sebelum renderable yang memiliki sortY >= pemain
                if (!playerDrawn && r.sortY >= playerSortY) {
                    this.renderPlayer(ctx);
                    playerDrawn = true;
                }
                // Viewport culling dengan margin aman 350px
                if (!this.isInViewport(r.x, r.y, r.w, r.h, 350)) continue;

                switch (r.type) {
                    case 'furniture':
                        this.drawSingleFurnitureProp(ctx, r.data);
                        break;
                    case 'terminal':
                        this.drawSingleTerminal(ctx, r.data);
                        break;
                    case 'npc':
                        this.drawSingleNPC(ctx, r.data);
                        break;
                    case 'intel':
                        if (!r.data.collected && !r.data.isCollected && !this.collectedIntel.includes(r.data.id)) {
                            this.drawSingleSecretIntel(ctx, r.data, now);
                        }
                        break;
                }
            }

            if (!playerDrawn) {
                this.renderPlayer(ctx);
            }

            // Floating feedback text (+50 INTEL CREDIT!, dll.) di atas karakter
            this.renderFloatingTexts(ctx);
        } finally {
            ctx.restore();
        }
    }

    drawContactShadow(ctx, cx, baseY, rx, ry) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.beginPath();
        ctx.ellipse(cx, baseY, Math.max(4, rx), Math.max(2.5, ry), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Gambar panel/papan yang menempel di permukaan dinding atas
    renderWallMountedFurniture(ctx) {
        if (!this.lobbyFurniture || !this.terminalImages) return;

        this.lobbyFurniture.forEach(furn => {
            if (!furn.isWallMounted) return;
            const imgKey = furn.prop || furn.id;
            const img = this.terminalImages[imgKey];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.save();
                ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
                ctx.fillRect(furn.x + 2, furn.y + 3, furn.w, furn.h);
                ctx.drawImage(
                    img,
                    0, 0, img.width, img.height,
                    furn.x, furn.y, furn.w, furn.h
                );
                ctx.restore();
            }
        });
    }

    // Gambar satu unit furnitur lantai + bayangan kontak
    // Gambar satu unit furnitur lantai + bayangan kontak (menggunakan offscreen cache, tanpa ctx.filter per-frame)
    drawSingleFurnitureProp(ctx, furn) {
        if (!this.terminalImages) return;
        const imgKey = furn.prop || furn.id;
        const img = this.terminalImages[imgKey];
        if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) return;
        const w = furn.w !== undefined ? furn.w : furn.width;
        const h = furn.h !== undefined ? furn.h : furn.height;

        // Bayangan kontak alas prop
        if (imgKey === 'sofa_lounge') {
            this.drawContactShadow(ctx, furn.x + furn.w * 0.50, furn.y + furn.h * 0.44, furn.w * 0.44, 6);
            this.drawContactShadow(ctx, furn.x + furn.w * 0.72, furn.y + furn.h * 0.90, furn.w * 0.22, 6);
        } else if (imgKey.startsWith('decor_pot')) {
            this.drawContactShadow(ctx, furn.x + furn.w * 0.50, furn.y + furn.h * 0.90, furn.w * 0.30, 4.5);
        } else {
            this.drawContactShadow(ctx, furn.x + furn.w * 0.50, furn.y + furn.h * 0.92, furn.w * 0.42, 5.5);
        }

        // Gunakan offscreen cache (brightness sudah diterapkan sekali saat pembuatan cache)
        const cached = this.getCachedSprite(imgKey, w, h);
        if (cached) {
            ctx.drawImage(cached, furn.x, furn.y);
        } else {
            // Fallback jika cache belum tersedia (gambar belum load)
            ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, furn.x, furn.y, w, h);
        }
    }


    // Fungsi render furnitur props di Ruang 0 (dipertahankan untuk kompatibilitas jika dipanggil langsung)
    renderRoomFurniture(ctx) {
        if (!this.lobbyFurniture || !this.terminalImages) return;
        this.renderWallMountedFurniture(ctx);
        this.lobbyFurniture.forEach(furn => {
            if (!furn.isWallMounted) {
                this.drawSingleFurnitureProp(ctx, furn);
            }
        });
    }


    renderFloors(ctx) {
        // Gambar koridor penghubung (selalu gambar karena menghubungkan ruangan)
        ctx.fillStyle = '#1E293B';
        // Koridor horizontal atas (0 -> 1 -> 2)
        ctx.fillRect(780, 320, 900, 80);
        // Koridor vertikal kanan (2 -> 3)
        ctx.fillRect(1980, 600, 120, 100);
        // Koridor horizontal bawah (3 -> 4 -> 5)
        ctx.fillRect(780, 920, 900, 80);

        // Gambar masing-masing ruangan (dengan viewport culling aman 350px)
        this.rooms.forEach(r => {
            if (!this.isInViewport(r.x, r.y, r.width, r.height, 350)) return;

            // Lantai utama putih bersih (#F8FAFC) atau biru gelap (#0F172A)
            ctx.fillStyle = r.color;
            ctx.fillRect(r.x, r.y, r.width, r.height);

            // Garis grid ubin laboratorium futuristik
            ctx.strokeStyle = (r.color === '#F8FAFC') ? 'rgba(2, 132, 199, 0.12)' : 'rgba(56, 189, 248, 0.15)';
            ctx.lineWidth = 1;

            const tileSize = 40;
            ctx.beginPath();
            for (let x = r.x; x <= r.x + r.width; x += tileSize) {
                ctx.moveTo(x, r.y);
                ctx.lineTo(x, r.y + r.height);
            }
            for (let y = r.y; y <= r.y + r.height; y += tileSize) {
                ctx.moveTo(r.x, y);
                ctx.lineTo(r.x + r.width, y);
            }
            ctx.stroke();

            // Zona lantai berwarna lembut + label kecil dari modul window.GameMaps (room0, room1, room2, dst.)
            // Digambar setelah grid lantai, sebelum dinding & furnitur
            const roomModule = window.GameMaps && window.GameMaps[`room${r.id}`];
            const floorZones = (roomModule && roomModule.floorZones) ? roomModule.floorZones : [];
            floorZones.forEach(z => {
                if (z.fillStyle) {
                    ctx.fillStyle = z.fillStyle;
                    ctx.fillRect(z.x, z.y, z.w, z.h);
                }
                if (z.strokeStyle) {
                    ctx.strokeStyle = z.strokeStyle;
                    ctx.strokeRect(z.x, z.y, z.w, z.h);
                }
                if (z.label && z.labelX !== undefined && z.labelY !== undefined) {
                    ctx.fillStyle = z.labelColor || (r.color === '#0F172A' ? 'rgba(103, 232, 249, 0.85)' : 'rgba(15, 23, 42, 0.6)');
                    ctx.font = 'bold 11px "Chakra Petch", sans-serif';
                    ctx.textAlign = 'left';
                    ctx.fillText(z.label, z.labelX, z.labelY);
                }
            });

            // Garis jalur kabel lantai tipis cyan (mis. divider rak server back-to-back di Ruang 2)
            const cableLines = (roomModule && roomModule.cableLines) ? roomModule.cableLines : [];
            cableLines.forEach(line => {
                ctx.save();
                ctx.fillStyle = line.glow || 'rgba(56, 189, 248, 0.35)';
                ctx.fillRect(line.x, line.y - 1, line.w, (line.h || 3) + 2);
                ctx.fillStyle = line.color || '#38BDF8';
                ctx.fillRect(line.x, line.y, line.w, line.h || 2);
                ctx.restore();
            });

            // Label nama ruangan di lantai
            ctx.fillStyle = (r.color === '#F8FAFC') ? 'rgba(15, 23, 42, 0.1)' : 'rgba(255, 255, 255, 0.08)';
            ctx.font = 'bold 36px "Chakra Petch", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(r.name, r.x + r.width / 2, r.y + r.height / 2 + 10);
        });
    }


    /**
     * Menggambar satu deret tile prop_21.png secara rapat tanpa celah pada area persegi panjang
     */
    drawWallTileStrip(ctx, x, y, width, height, isHorizontal, accentColor) {
        const wallImg = this.terminalImages && this.terminalImages['locker_arsip'];
        const hasImg = wallImg && wallImg.complete && wallImg.naturalWidth > 0;
        const length = isHorizontal ? width : height;
        const tileCount = Math.max(1, Math.round(length / 40));
        const step = length / tileCount;

        // Latar dasar dinding agar tidak pernah terlihat celah antar-tile
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(x, y, width, height);

        for (let i = 0; i < tileCount; i++) {
            const tx = isHorizontal ? (x + i * step) : x;
            const ty = isHorizontal ? y : (y + i * step);
            const tw = isHorizontal ? (step + 0.5) : width;
            const th = isHorizontal ? height : (step + 0.5);

            if (hasImg) {
                // Crop margin transparan bawaan prop_21.png (5% kiri/kanan, 4% atas, 5% bawah) agar menempel rapat
                const sx = wallImg.width * 0.05;
                const sy = wallImg.height * 0.04;
                const sw = wallImg.width * 0.88;
                const sh = wallImg.height * 0.91;
                ctx.drawImage(wallImg, sx, sy, sw, sh, tx, ty, tw, th);
            } else {
                ctx.fillStyle = '#334155';
                ctx.fillRect(tx + 1, ty + 1, tw - 2, th - 2);
                ctx.strokeStyle = '#64748B';
                ctx.lineWidth = 1;
                ctx.strokeRect(tx + 1.5, ty + 1.5, tw - 3, th - 3);
            }
        }

        // Garis aksen LED tipis di pinggiran bingkai dinding
        ctx.strokeStyle = accentColor || '#0284C7';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 0.75, y + 0.75, Math.max(0, width - 1.5), Math.max(0, height - 1.5));
    }

    /**
     * Men-tile gambar prop_21.png mengelilingi keempat sisi perimeter seluruh ruangan (this.rooms)
     * serta melewati celah bukaan pintu di this.doors secara otomatis.
     */
    renderRoomWalls(ctx) {
        const { top, side, bottom } = this.wallConfig || { top: 40, side: 40, bottom: 40 };

        // 1. Dinding samping koridor penghubung antar-ruangan (menggunakan prop_21.png)
        this.doors.forEach(d => {
            if (!this.isInViewport(d.x, d.y, d.width, d.height, 350)) return;
            ctx.save();
            if (d.width > d.height) {
                const cw = 16;
                this.drawWallTileStrip(ctx, d.x, d.y - cw, d.width, cw, true, '#38BDF8');
                this.drawWallTileStrip(ctx, d.x, d.y + d.height, d.width, cw, true, '#38BDF8');
            } else {
                const cw = 20;
                this.drawWallTileStrip(ctx, d.x - cw, d.y, cw, d.height, false, '#38BDF8');
                this.drawWallTileStrip(ctx, d.x + d.width, d.y, cw, d.height, false, '#38BDF8');
            }
            ctx.restore();
        });

        // 2. Dinding perimeter prop_21.png mengelilingi seluruh 6 ruangan (otomatis terbuka di celah pintu)
        this.rooms.forEach(r => {
            if (!this.isInViewport(r.x, r.y, r.width, r.height, 350)) return;

            const segs = this.getRoomWallSegments(r);
            const accent = (r.color === '#0F172A') ? '#38BDF8' : (r.accent || '#0284C7');

            ctx.save();

            // Dinding Atas
            segs.top.forEach(seg => {
                if (!this.isInViewport(seg.x, seg.y, seg.width, seg.height, 350)) return;
                ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
                ctx.fillRect(seg.x, seg.y + seg.height, seg.width, 6);
                this.drawWallTileStrip(ctx, seg.x, seg.y, seg.width, seg.height, true, accent);
            });

            // Dinding Bawah
            segs.bottom.forEach(seg => {
                if (!this.isInViewport(seg.x, seg.y, seg.width, seg.height, 350)) return;
                this.drawWallTileStrip(ctx, seg.x, seg.y, seg.width, seg.height, true, accent);
            });

            // Dinding Kiri & Kanan
            const clipVerticalSeg = (seg) => {
                if (!this.isInViewport(seg.x, seg.y, seg.width, seg.height, 350)) return;
                const yStart = Math.max(seg.y, r.y + top);
                const yEnd = Math.min(seg.y + seg.height, r.y + r.height - bottom);
                if (yEnd <= yStart) return;
                this.drawWallTileStrip(ctx, seg.x, yStart, seg.width, yEnd - yStart, false, accent);
            };

            segs.left.forEach(clipVerticalSeg);
            segs.right.forEach(clipVerticalSeg);

            ctx.restore();
        });
    }


    renderWalls(ctx) {
        this.renderRoomWalls(ctx);
    }

    renderDoors(ctx) {
        const activeClearance = this.getEffectiveClearanceLevel();
        this.doors.forEach(d => {
            // Viewport culling untuk pintu (margin aman 350px)
            if (!this.isInViewport(d.x, d.y, d.width, d.height, 350)) return;

            const req = Number(d.requiredLevel ?? d.requiredChapter ?? 0) || 0;
            const isLocked = activeClearance < req;
            d.isLocked = isLocked;
            const lampColor = isLocked ? '#EF4444' : '#10B981'; // Merah vs Hijau Mint

            // Gambar ambang pintu
            ctx.fillStyle = isLocked ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.15)';
            ctx.fillRect(d.x, d.y, d.width, d.height);

            // Garis pembatas laser pintu
            ctx.strokeStyle = lampColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(d.x, d.y, d.width, d.height);

            // Lampu Indikator Bulat (tanpa shadowBlur untuk menghindari overhead per-frame)
            ctx.save();
            ctx.fillStyle = lampColor;
            ctx.beginPath();
            ctx.arc(d.indicatorX, d.indicatorY, 8, 0, Math.PI * 2);
            ctx.fill();

            // Lingkaran luar berdenyut
            ctx.strokeStyle = lampColor;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();

            // Label Status di dekat lampu
            ctx.fillStyle = lampColor;
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(isLocked ? 'TERKUNCI' : 'TERBUKA', d.indicatorX, d.indicatorY - 14);
        });
    }


    drawSingleTerminal(ctx, t) {
        // Terminal Prologue (chapter 0) menempel langsung pada meja komando prop_11.png.
        // Tidak ada sprite tambahan (prop_24.png) yang menutupi meja � hanya penanda [E].
        if (t.chapter === 0) {
            this.drawMissionTriggerMarker(ctx, t);
            return;
        }

        // Terminal yang menempel langsung pada furnitur modular (seperti Konsol Dekripsi -> prop_32)
        // Tidak menggambar sprite prop_05.png terpisah; hanya label & sorotan halus pada konsol.
        if (t.attachToFurniture) {
            const room = this.rooms[t.roomIndex];
            const isDarkRoom = room && room.color === '#0F172A';
            const cx = t.x + t.width / 2;
            const pulse = 0.55 + 0.45 * Math.sin(Date.now() * 0.005);

            ctx.save();
            ctx.strokeStyle = `rgba(56, 189, 248, ${(0.30 + pulse * 0.35).toFixed(2)})`;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(cx, t.y + t.height * 0.88, t.width * 0.44, 7, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.font = 'bold 10px "Chakra Petch", sans-serif';
            ctx.textAlign = 'center';
            ctx.lineWidth = 3;
            ctx.strokeStyle = isDarkRoom ? 'rgba(15, 23, 42, 0.9)' : 'rgba(248, 250, 252, 0.9)';
            const labelText = t.name.split(' (')[0];
            ctx.strokeText(labelText, cx, t.y + t.height + 14);
            ctx.fillStyle = isDarkRoom ? '#67E8F9' : '#0F172A';
            ctx.fillText(labelText, cx, t.y + t.height + 14);
            ctx.restore();
            return;
        }

        // Bayangan kontak di alas terminal
        this.drawContactShadow(ctx, t.x + t.width / 2, t.y + t.height * 0.92, t.width * 0.44, 6);

        const img = this.terminalImages[t.id];
        if (img && img.complete && img.naturalWidth > 0) {
            // Gunakan offscreen cache (brightness sudah diterapkan sekali)
            const cached = this.getCachedSprite(t.id, t.width, t.height);
            if (cached) {
                ctx.drawImage(cached, t.x, t.y);
            } else {
                ctx.save();
                ctx.translate(t.x, t.y);
                ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, t.width, t.height);
                ctx.restore();
            }
        } else {
            // Fallback ke rendering solid warna jika gambar belum dimuat
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(t.x, t.y, t.width, t.height);

            ctx.fillStyle = '#0284C7';
            ctx.fillRect(t.x + 10, t.y + 10, t.width - 20, 24);

            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(t.x + 14, t.y + 16, t.width - 28, 3);
            ctx.fillRect(t.x + 14, t.y + 22, (t.width - 28) * 0.7, 3);

            ctx.fillStyle = '#475569';
            ctx.fillRect(t.x + 15, t.y + 40, t.width - 30, 10);

            // Hapus ctx.shadowBlur agar tidak ada overhead per-frame
            ctx.fillStyle = '#38BDF8';
            ctx.beginPath();
            ctx.arc(t.x + t.width / 2, t.y - 8, 5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Label Terminal (adaptif warna latar ruangan)
        const room = this.rooms[t.roomIndex];
        const isDarkRoom = room && room.color === '#0F172A';
        ctx.fillStyle = isDarkRoom ? '#E2E8F0' : '#0F172A';
        ctx.font = 'bold 10px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.name.split(' (')[0], t.x + t.width / 2, t.y + t.height + 14);
    }


    /**
     * Penanda interaksi Misi Prologue yang menempel langsung pada meja komando (prop_11.png).
     * Hanya menggambar label mengambang "[E] Orientasi & Registrasi Agen" — tanpa sprite
     * penutup, sehingga permukaan meja tetap terlihat utuh.
     */
    drawMissionTriggerMarker(ctx, term) {
        const cx = term.x + term.width / 2;
        const now = Date.now();
        const bob = Math.sin(now * 0.003) * 2;
        const pulse = 0.55 + 0.45 * Math.sin(now * 0.005);
        const label = term.prompt || '[E] Orientasi & Registrasi Agen';

        ctx.save();

        // Cincin sorot tipis di permukaan meja (bukan blok penutup)
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.25 + pulse * 0.35})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, term.y + term.height * 0.80, term.width * 0.32, term.height * 0.14, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Label mengambang di ATAS meja: tidak menimpa nama karakter pemain
        // maupun label NPC Officer Raka di sisi kiri meja.
        ctx.font = 'bold 11px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const textWidth = ctx.measureText(label).width;
        const pillWidth = textWidth + 24;
        const pillHeight = 20;
        const pillX = cx - pillWidth / 2;
        const pillY = term.y - 50 + bob;

        // Garis penghubung tipis: menegaskan label menempel pada meja komando
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.35 + pulse * 0.3})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, pillY + pillHeight);
        ctx.lineTo(cx, term.y + 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(56, 189, 248, ${0.5 + pulse * 0.4})`;
        ctx.beginPath();
        ctx.arc(cx, term.y + 2, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        this.roundRectPath(ctx, pillX, pillY, pillWidth, pillHeight, 11);
        ctx.fill();

        ctx.strokeStyle = `rgba(56, 189, 248, ${0.55 + pulse * 0.45})`;
        ctx.lineWidth = 1.5;
        this.roundRectPath(ctx, pillX, pillY, pillWidth, pillHeight, 11);
        ctx.stroke();

        ctx.fillStyle = '#E0F2FE';
        ctx.fillText(label, cx, pillY + pillHeight / 2 + 0.5);

        ctx.restore();
    }

    /**
     * Path persegi panjang bersudut tumpul untuk label mengambang.
     */
    roundRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        ctx.lineTo(x + radius, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    renderTerminalsAndFurniture(ctx) {
        if (!this.terminalImagesLoaded) {
            this.loadTerminalImages();
            this.terminalImagesLoaded = true;
        }

        this.terminals.forEach(t => this.drawSingleTerminal(ctx, t));

        // Fallback Rak Server Ruang 2 & Rak Arsip Ruang 3 jika modul map belum ada
        if (!this.room2Furniture || this.room2Furniture.length === 0) {
            this.renderServerRacks(ctx, 1780, 350, 200, 40);
            this.renderServerRacks(ctx, 2080, 350, 200, 40);
        }
        if (!this.room3Furniture || this.room3Furniture.length === 0) {
            this.renderArchiveCabinets(ctx, 1780, 950, 200, 40);
            this.renderArchiveCabinets(ctx, 2080, 950, 200, 40);
        }
    }

    /** Load terminal and furniture images from asset config */
    loadTerminalImages() {
        this.terminalImages = {};

        // Safe access to AssetConfig - mungkin belum terload atau undefined
        const getPropPath = window.AssetConfig?.getPropPath || ((name) => `images/props/${name}.png`);

        // Mapping terminal ke path gambar props (prioritaskan term.prop jika ditentukan modul map)
        const getTerminalPropPath = (term) => {
          if (term.prop) {
              const directPath = getPropPath(term.prop);
              if (directPath) return directPath;
          }
          const lower = term.name.toLowerCase();
          // Mapping berdasarkan keyword nama terminal
          if (lower.includes('registrasi') || lower.includes('2fa')) return getPropPath('terminal_kecil');
          if (lower.includes('inbox') || lower.includes('email')) return getPropPath('inbox_station');
          if (lower.includes('kripto') || lower.includes('cipher') || lower.includes('caesar')) return getPropPath('monitor_wall_02');
          if (lower.includes('server') || lower.includes('database') || lower.includes('arsip')) return getPropPath('server_rack_01');
          if (lower.includes('formula') || lower.includes('spreadsheet') || lower.includes('matrix')) return getPropPath('monitor_wall_03');
          if (lower.includes('hologram') || lower.includes('slide')) return getPropPath('command_desk');
          // Default ke decor pot
          return getPropPath('decor_pot');
        };

        // Load terminals images
        // Terminal yang menempel ke furnitur (chapter 0 atau attachToFurniture) tidak memuat
        // sprite prop tersendiri agar tidak menutupi furnitur di bawahnya.
        this.terminals.forEach(term => {
            if (term.chapter === 0 || term.attachToFurniture) return;
            const img = new Image();
            img.onload = () => {
                this.terminalImages[term.id] = img;
                this.invalidateSpriteCache(term.id);
                // Re-render after images load
                if (this.isRunning) {
                    this.render();
                }
            };
            img.onerror = () => {
                console.warn(`Failed to load terminal image for ${term.id}: ${term.name}`);
                // Mark as loaded with empty image to prevent repeated attempts
                this.terminalImages[term.id] = new Image();
            };
            // Path dari asset config dengan mapping nama terminal ke prop
            img.src = getTerminalPropPath(term) || `images/props/${term.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.png`;
        });

        // Preload seluruh props furnitur dari window.AssetConfig.props (termasuk prop_31..prop_40)
        const configPropKeys = Object.keys(window.AssetConfig?.props || {});
        const fallbackPropKeys = [
            'command_desk', 'desk_double', 'chair_01', 'chair_02', 'chair_03',
            'server_rack_01', 'server_rack_02', 'server_rack_03', 'server_rack_04',
            'server_rack_05', 'server_rack_06', 'water_dispenser_01', 'water_dispenser_02',
            'partition_01', 'partition_02', 'monitor_wall_01', 'monitor_wall_02',
            'monitor_wall_03', 'monitor_wall_04', 'decor_pot', 'decor_pot_02',
            'decor_pot_03', 'decor_pot_04', 'decor_pot_05', 'sofa_lounge',
            'whiteboard_presentasi', 'locker_arsip', 'terminal_kecil',
            'inbox_station', 'network_switch',
            'prop_31_mainframe_front', 'prop_32_decryption_console_front',
            'prop_33_cryo_cooling_front', 'prop_34_firewall_tower_front',
            'prop_35_fiber_switch_front', 'prop_36_diagnostic_cart_front',
            'prop_37_mainframe_back', 'prop_38_decryption_console_back',
            'prop_39_cryo_cooling_back', 'prop_40_firewall_back'
        ];
        const propKeysToLoad = configPropKeys.length > 0 ? configPropKeys : fallbackPropKeys;

        propKeysToLoad.forEach(propKey => {
            const img = new Image();
            this.terminalImages[propKey] = img;
            img.onload = () => {
                this.invalidateSpriteCache(propKey);
                if (this.isRunning) {
                    this.render();
                }
            };
            img.onerror = () => {
                console.warn(`Failed to load furniture prop image: ${propKey}`);
            };
            img.src = getPropPath(propKey) || `images/props/${propKey}.png`;
        });
    }

    renderServerRacks(ctx, x, y, w, h) {
        ctx.fillStyle = '#0B1120';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, w, h);

        // Lampu LED Server Berkedip
        const now = Date.now();
        const leds = 12;
        const ledW = w / leds;
        for (let i = 0; i < leds; i++) {
            const blink = Math.sin(now * 0.005 + i) > 0;
            ctx.fillStyle = blink ? '#38BDF8' : '#10B981';
            ctx.fillRect(x + i * ledW + 4, y + 10, 4, 6);
            ctx.fillRect(x + i * ledW + 4, y + 24, 4, 6);
        }
    }

    renderArchiveCabinets(ctx, x, y, w, h) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#0284C7';
        ctx.strokeRect(x, y, w, h);

        // Laci arsip digital
        const drawers = 8;
        const dW = w / drawers;
        for (let i = 0; i < drawers; i++) {
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(x + i * dW + 3, y + 6, dW - 6, h - 12);
            ctx.fillStyle = '#94A3B8';
            ctx.fillRect(x + i * dW + dW / 2 - 3, y + h / 2 - 2, 6, 4);
        }
    }

    drawSingleSecretIntel(ctx, intel, now = Date.now()) {
        // Efek Melayang & Berdenyut (Floating Amber Disk)
        const floatY = intel.y + Math.sin(now * 0.006) * 5;

        // Bayangan kontak di lantai
        this.drawContactShadow(ctx, intel.x, intel.y + 12, 8, 3.5);

        ctx.save();
        ctx.shadowColor = '#F59E0B';
        ctx.shadowBlur = 14;

        // Gambar Berkas Dokumen Hologram Emas
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(intel.x, floatY, 9, 0, Math.PI * 2);
        ctx.fill();

        // Ikon Bintang/Berkas
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', intel.x, floatY);

        ctx.restore();

        // Label Hint Kecil
        ctx.fillStyle = '#D97706';
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('INTEL +50', intel.x, floatY + 18);
    }

    renderSecretIntel(ctx) {
        const now = Date.now();
        this.intelObjects.forEach(intel => {
            if (intel.collected || intel.isCollected || this.collectedIntel.includes(intel.id)) return;
            this.drawSingleSecretIntel(ctx, intel, now);
        });
    }

    renderFloatingTexts(ctx) {
        if (!Array.isArray(this.floatingTexts) || this.floatingTexts.length === 0) return;

        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = 'bold 12px "Orbitron", monospace';

        this.floatingTexts.forEach(ft => {
            const alpha = Math.max(0, Math.min(1, ft.alpha ?? 1));
            ctx.globalAlpha = alpha;
            ctx.lineWidth = 3;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.strokeText(ft.text, ft.x, ft.y);
            ctx.fillStyle = ft.color || '#F59E0B';
            ctx.fillText(ft.text, ft.x, ft.y);
        });

        ctx.restore();
    }

    preloadCharacterSprites() {
        const characters = window.AssetConfig?.characters;
        const basePath = window.AssetConfig?.characterBasePath || '/images/characters/';
        if (!characters) return;

        const collectFiles = (node) => {
            if (!node) return;
            if (Array.isArray(node)) {
                node.forEach(file => {
                    if (typeof file === 'string' && file.endsWith('.png')) {
                        const fullPath = file.startsWith('/') ? file : `${basePath}${file}`;
                        if (!this.characterImages[fullPath]) {
                            const img = new Image();
                            img.onload = () => {
                                if (this.isRunning) {
                                    this.render();
                                }
                            };
                            img.onerror = () => {
                                img.__loadFailed = true;
                            };
                            img.src = fullPath;
                            this.characterImages[fullPath] = img;
                        }
                    }
                });
            } else if (typeof node === 'object') {
                Object.values(node).forEach(val => collectFiles(val));
            }
        };

        collectFiles(characters);
        this.characterImagesLoaded = true;
    }

    getNPCSpriteKey(npc) {
        if (!npc) return null;
        if (npc.spriteKey) return npc.spriteKey;
        const map = {
            npc_raka: 'officer_raka',
            npc_maya: 'analis_maya',
            npc_bima: 'spesialis_bima',
            npc_dira: 'arsiparis_dira',
            npc_sari: 'sari_batik',
            npc_arya: 'direktur_arya'
        };
        return map[npc.id] || null;
    }

    getCharacterSpriteInfo(charKey, direction = 'front', frameIndex = 0) {
        const resolver = window.AssetConfig?.getCharacterFrameInfo;
        const info = typeof resolver === 'function'
            ? resolver(charKey, direction, frameIndex)
            : null;
        if (!info || !info.path) return null;

        let img = this.characterImages[info.path];
        if (!img && typeof Image !== 'undefined') {
            img = new Image();
            img.onerror = () => { img.__loadFailed = true; };
            img.src = info.path;
            this.characterImages[info.path] = img;
        }

        const isLoaded = Boolean(img && !img.__loadFailed && img.complete && img.naturalWidth > 0);
        return {
            img,
            path: info.path,
            flipX: Boolean(info.flipX),
            frameCount: info.frameCount || 1,
            isLoaded
        };
    }

    drawSpriteStanding(ctx, img, cx, baseY, flipX = false, maxW = 44, maxH = 56, bobOffsetY = 0, tiltAngle = 0) {
        const ratio = (img.naturalWidth && img.naturalHeight)
            ? (img.naturalWidth / img.naturalHeight)
            : (maxW / maxH);
        const drawH = maxH;
        const drawW = Math.min(maxW, Math.max(24, Math.round(drawH * ratio)));
        const footX = cx;
        const footY = baseY;

        ctx.save();
        ctx.translate(footX, footY + bobOffsetY);
        if (tiltAngle !== 0) {
            ctx.rotate(tiltAngle);
        }
        if (flipX) {
            ctx.scale(-1, 1);
        }
        ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
        ctx.restore();

        return { width: drawW, height: drawH, topY: footY + bobOffsetY - drawH };
    }

    drawSingleNPC(ctx, npc) {
        // Bayangan elips lembut di bawah kaki NPC
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.beginPath();
        ctx.ellipse(npc.x, npc.y + 18, 15, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const spriteKey = this.getNPCSpriteKey(npc);
        const idleFrame = Math.floor((Date.now() + (npc.roomIndex || 0) * 350) / 850);
        const spriteInfo = spriteKey
            ? this.getCharacterSpriteInfo(spriteKey, npc.direction || 'front', idleFrame)
            : null;

        let headTopY;
        if (spriteInfo && spriteInfo.isLoaded) {
            const drawn = this.drawSpriteStanding(
                ctx,
                spriteInfo.img,
                npc.x,
                npc.y + 19,
                spriteInfo.flipX,
                44,
                56,
                0
            );
            headTopY = drawn.topY;
        } else {
            // Fallback bentuk default hanya jika sprite PNG belum selesai dimuat
            ctx.fillStyle = npc.color;
            ctx.beginPath();
            ctx.arc(npc.x, npc.y, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = '#FDE047';
            ctx.beginPath();
            ctx.arc(npc.x, npc.y - 12, 9, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 10px "Chakra Petch", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(npc.name.charAt(0), npc.x, npc.y);

            headTopY = npc.y - 21;
        }

        // Nama & Peran NPC Mengambang Rapi di Atas Kepala Sprite
        const room = this.rooms[npc.roomIndex];
        const isDarkRoom = room && room.color === '#0F172A';

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = 'bold 11px "Chakra Petch", sans-serif';
        ctx.lineWidth = 3;
        ctx.strokeStyle = isDarkRoom ? 'rgba(15, 23, 42, 0.85)' : 'rgba(248, 250, 252, 0.9)';
        ctx.strokeText(npc.name, npc.x, headTopY - 17);
        ctx.fillStyle = isDarkRoom ? '#F8FAFC' : '#0F172A';
        ctx.fillText(npc.name, npc.x, headTopY - 17);

        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.strokeText(npc.role, npc.x, headTopY - 6);
        ctx.fillStyle = isDarkRoom ? '#38BDF8' : '#0284C7';
        ctx.fillText(npc.role, npc.x, headTopY - 6);
        ctx.restore();
    }

    renderNPCs(ctx) {
        this.npcs.forEach(npc => this.drawSingleNPC(ctx, npc));
    }

    renderPlayer(ctx) {
        const p = this.player;
        const px = p.x;
        const py = p.y;
        const frame = p.animFrame;
        const charKey = p.characterCode || p.characterId || p.avatarCode || 'AG-01';

        // Hitung fase langkah prosedural (walk bounce, tilt, & shadow scale)
        const phase = p.isMoving ? ((p.walkTimer || 0) * 14) : 0;
        const bobOffsetY = p.isMoving ? (-Math.abs(Math.sin(phase)) * 4.5) : 0;
        const tiltAngle = p.isMoving ? (Math.sin(phase) * 0.06) : 0;
        const shadowScale = p.isMoving ? (1 - Math.abs(Math.sin(phase)) * 0.18) : 1;

        // Aura partikel untuk AG-05 (Cyber Phantom Elite)
        if (charKey === 'AG-05') {
            ctx.save();
            ctx.shadowColor = '#38BDF8';
            ctx.shadowBlur = 18;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(px, py + 18, 22 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // 1. Bayangan Elips Lembut di Bawah Kaki (mengecil saat langkah memantul naik)
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
        ctx.beginPath();
        ctx.ellipse(px, py + 18, 15 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 2. Render Sprite PNG Karakter Aktif
        const spriteInfo = this.getCharacterSpriteInfo(charKey, p.direction, p.walkFrame || 0);
        let headTopY;

        if (spriteInfo && spriteInfo.isLoaded) {
            const drawn = this.drawSpriteStanding(
                ctx,
                spriteInfo.img,
                px,
                py + 19,
                spriteInfo.flipX,
                44,
                56,
                bobOffsetY,
                tiltAngle
            );
            headTopY = drawn.topY;
        } else {
            // Fallback bentuk default hanya jika sprite belum selesai dimuat
            const legOffset = (frame === 1) ? 3 : (frame === 3) ? -3 : 0;
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(px - 9, py + 10 + legOffset, 7, 10);
            ctx.fillRect(px + 2, py + 10 - legOffset, 7, 10);

            ctx.fillStyle = p.accentColor;
            ctx.beginPath();
            ctx.roundRect(px - 13, py - 6, 26, 20, 5);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = '#F8FAFC';
            ctx.fillRect(px - 4, py - 4, 8, 16);

            ctx.fillStyle = '#FCD34D';
            ctx.beginPath();
            ctx.arc(px, py - 16, 11, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = (charKey === 'AG-02') ? '#E2E8F0' : '#1E293B';
            ctx.beginPath();
            ctx.arc(px, py - 20, 11, Math.PI, Math.PI * 2);
            ctx.fill();

            if (charKey === 'AG-02') {
                ctx.fillStyle = '#06B6D4';
                ctx.fillRect(px - 7, py - 18, 14, 4);
            } else {
                ctx.fillStyle = '#0F172A';
                let eyeX1 = px - 4, eyeX2 = px + 2, eyeY = py - 16;
                if (p.direction === 'left') { eyeX1 = px - 8; eyeX2 = px - 3; }
                if (p.direction === 'right') { eyeX1 = px + 1; eyeX2 = px + 6; }
                if (p.direction === 'back' || p.direction === 'up') { eyeY = py - 20; }

                ctx.fillRect(eyeX1, eyeY, 2.5, 3);
                ctx.fillRect(eyeX2, eyeY, 2.5, 3);
            }

            headTopY = py - 27;
        }

        // 3. Label Kode Agen & Nama Pemain di Atas Kepala Sprite (tanpa tertutup gambar)
        const currentRoom = this.getCurrentRoom();
        const isDarkRoom = currentRoom && currentRoom.color === '#0F172A';

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3;
        ctx.strokeStyle = isDarkRoom ? 'rgba(15, 23, 42, 0.85)' : 'rgba(248, 250, 252, 0.92)';

        ctx.font = 'bold 10px "Chakra Petch", sans-serif';
        ctx.strokeText(p.name, px, headTopY - 7);
        ctx.fillStyle = isDarkRoom ? '#F8FAFC' : '#0F172A';
        ctx.fillText(p.name, px, headTopY - 7);

        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.strokeText(charKey, px, headTopY - 18);
        ctx.fillStyle = (charKey === 'AG-05' && !isDarkRoom) ? '#0284C7' : (charKey === 'AG-05' ? '#38BDF8' : p.accentColor);
        ctx.fillText(charKey, px, headTopY - 18);
        ctx.restore();
    }
}
// Inisialisasi Instance Global
window.worldEngine = null;



