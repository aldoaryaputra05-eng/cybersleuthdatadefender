/**
 * ==============================================================================
 * File: assets/js/minigames.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Modul Overlay Simulasi Mini-Game Interaktif (Chapter 0 s.d. 5),
 *            AI Assistant Scaffolding, System Clearance, & Unduh ID Card PNG
 * Sesuai Dokumen GDD v2.0: Bagian 2, Bagian 4 (SC-01C s.d. SC-05B), & Bagian 5
 * ==============================================================================
 */

class MiniGameEngine {
    constructor() {
        this.activeChapter = null;
        this.currentAccuracy = 100;
        this.mistakesCount = 0;
        this.isProcessing = false;

        // Data State Mini-Game
        this.ch1CurrentIndex = 0;
        this.ch1Emails = [];
        this.ch2Shift = 0;
        this.ch3Slots = {};
        this.ch4SumFormula = '';
        this.ch4IfFormula = '';
        this.ch5PlacedItems = [];

        this.init();
    }

    init() {
        this.bindGlobalEvents();
    }

    bindGlobalEvents() {
        // Tombol tutup modal mini-game jika diizinkan
        const closeBtn = document.getElementById('btn-close-minigame');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                window.soundEngine.playClick();
                this.closeOverlay();
            });
        }
    }

    /**
     * Membuka Overlay Mini-Game berdasarkan Chapter
     */
    openChapter(chapter) {
        this.activeChapter = parseInt(chapter, 10);
        this.mistakesCount = 0;
        this.currentAccuracy = 100;
        this.isProcessing = false;

        const overlay = document.getElementById('modal-minigame-overlay');
        const titleEl = document.getElementById('minigame-title');
        const descEl = document.getElementById('minigame-desc');
        const container = document.getElementById('minigame-content-area');

        if (!overlay || !container) return;

        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        container.innerHTML = '';

        // Reset dialog AI Assistant
        this.hideAIAssistant();

        switch (this.activeChapter) {
            case 0:
                titleEl.textContent = 'PROLOGUE // TERMINAL REGISTRASI & 2FA';
                descEl.textContent = 'Aktivasi ID Card resmi Cyber HQ dengan verifikasi dua langkah (Two-Factor Authentication).';
                this.renderPrologue2FA(container);
                break;
            case 1:
                titleEl.textContent = 'CHAPTER 1 // THE INBOX ANOMALY (EMAIL SORTER)';
                descEl.textContent = 'Pilah kotak masuk siswa: Geser KANAN untuk email AMAN, Geser KIRI untuk email PHISHING.';
                this.renderChapter1EmailSorter(container);
                break;
            case 2:
                titleEl.textContent = 'CHAPTER 2 // CIPHERED SECRETS (CIPHER WHEEL)';
                descEl.textContent = 'Putar roda sandi Caesar Cipher untuk mendekripsi log lokasi server target.';
                this.renderChapter2CipherWheel(container);
                break;
            case 3:
                titleEl.textContent = 'CHAPTER 3 // TRACING BREADCRUMBS (DATA SCRAPER)';
                descEl.textContent = 'Pindahkan 8 potongan jejak data acak ke kolom tabel database yang sesuai.';
                this.renderChapter3DataScraper(container);
                break;
            case 4:
                titleEl.textContent = 'CHAPTER 4 // SPREADSHEET MATRIX (FORMULA BUILDER)';
                descEl.textContent = 'Gunakan rumus =SUM() untuk total aliran dana dan =IF() untuk menyaring tersangka utama.';
                this.renderChapter4FormulaBuilder(container);
                break;
            case 5:
                titleEl.textContent = 'CHAPTER 5 // THE ARREST WARRANT (SLIDE CONSTRUCTOR)';
                descEl.textContent = 'Susun bukti digital final ke slide laporan dan terbitkan Surat Penangkapan resmi!';
                this.renderChapter5SlideConstructor(container);
                break;
            default:
                this.closeOverlay();
                break;
        }
    }

    closeOverlay() {
        const overlay = document.getElementById('modal-minigame-overlay');
        if (overlay) {
            overlay.classList.add('hidden');
            overlay.classList.remove('flex');
        }
        this.activeChapter = null;
        this.isProcessing = false;
    }

    // =========================================================================
    // SISTEM PEDAGOGIS: SYSTEM CLEARANCE & AI ASSISTANT (SAFE TO FAIL)
    // =========================================================================
    triggerError(conceptualExplanation) {
        window.soundEngine.playBuzzer();

        // 1. Efek Screen Glitch & Flash Merah
        const box = document.getElementById('minigame-card-box');
        if (box) {
            box.classList.add('shake-error', 'cyber-border-red');
            setTimeout(() => {
                box.classList.remove('shake-error', 'cyber-border-red');
            }, 500);
        }

        // 2. Pengurangan Akurasi & System Clearance
        this.mistakesCount++;
        this.currentAccuracy = Math.max(50, 100 - (this.mistakesCount * 10));

        if (window.worldEngine) {
            window.worldEngine.systemClearance = Math.max(20, window.worldEngine.systemClearance - 10);
            window.worldEngine.updateHUD();
        }

        // 3. Tampilkan AI Assistant Pop-Up dengan Bimbingan Konsep
        this.showAIAssistant(conceptualExplanation);
    }

    showAIAssistant(explanation) {
        const aiCard = document.getElementById('minigame-ai-assistant-box');
        const textEl = document.getElementById('minigame-ai-message');
        if (aiCard && textEl) {
            textEl.innerHTML = explanation;
            aiCard.classList.remove('hidden');
            aiCard.classList.add('flex');
        }
    }

    hideAIAssistant() {
        const aiCard = document.getElementById('minigame-ai-assistant-box');
        if (aiCard) {
            aiCard.classList.add('hidden');
            aiCard.classList.remove('flex');
        }
    }

    // =========================================================================
    // 1. PROLOGUE: REGISTRASI & 2FA (SC-01C)
    // =========================================================================
    renderPrologue2FA(container) {
        container.innerHTML = `
            <div class="max-w-md mx-auto space-y-4 text-center py-2">
                <div class="w-16 h-16 mx-auto rounded-2xl bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-sky-400 text-2xl shadow-lg shadow-sky-500/30">
                    <i class="fas fa-shield-halved"></i>
                </div>
                <div>
                    <h4 class="font-cyber font-bold text-lg text-white">AKTIVASI IDENTITAS AGEN DIGITAL</h4>
                    <p class="text-xs font-code text-slate-400 mt-1">
                        Sistem keamanan Cyber HQ menerapkan kontrol akses ketat menggunakan prinsip Autentikasi Dua Langkah (2FA).
                    </p>
                </div>

                <div class="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-left space-y-3 font-code text-xs">
                    <div class="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span class="text-slate-400">Tingkat Keamanan 1:</span>
                        <span class="text-emerald-400 font-bold"><i class="fas fa-check-circle mr-1"></i> Kata Sandi Kuat (Aktif)</span>
                    </div>
                    <div>
                        <span class="text-slate-400 block mb-1">Pilih Metode Verifikasi Kedua (Faktor Kepemilikan):</span>
                        <select id="prologue-2fa-method" class="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-sky-400">
                            <option value="app">Aplikasi Authenticator (TOTP Code)</option>
                            <option value="token">Kunci Keamanan Fisik (Security Key USB)</option>
                            <option value="sms">Kode OTP Terverifikasi</option>
                        </select>
                    </div>
                    <div class="p-2.5 rounded bg-sky-950/40 border border-sky-500/30 text-sky-300 text-[11px] leading-relaxed">
                        <i class="fas fa-info-circle mr-1 text-sky-400"></i>
                        <strong>Prinsip 2FA:</strong> Menggabungkan <em>sesuatu yang Anda ketahui</em> (kata sandi) dengan <em>sesuatu yang Anda miliki</em> (kode dinamis/perangkat).
                    </div>
                </div>

                <button id="btn-submit-prologue" class="w-full py-3 px-4 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold text-sm flex items-center justify-center shadow-lg shadow-sky-600/30">
                    <i class="fas fa-key mr-2"></i> AKTIFKAN ID CARD & BUKA GERBANG
                </button>
            </div>
        `;

        document.getElementById('btn-submit-prologue').addEventListener('click', () => {
            window.soundEngine.playSuccess();
            this.finishChapter(0, 'Gatekeeper', 100, 150, 50);
        });
    }

    // =========================================================================
    // 2. CHAPTER 1: EMAIL SORTER (Didelegasikan ke mission-1-communication.js)
    // =========================================================================
    renderChapter1EmailSorter(container) {
        if (window.GameMissions && window.GameMissions.mission1) {
            window.GameMissions.mission1.state.currentIndex = 0;
            window.GameMissions.mission1.state.mistakesCount = 0;
            window.GameMissions.mission1.state.currentAccuracy = 100;
            window.GameMissions.mission1.renderInto(container);
            return;
        }

        this.ch1CurrentIndex = 0;
        this.ch1Emails = [
            {
                id: 1,
                sender: 'promo-diamond@ff-garena-event.xyz',
                senderName: 'Garena Free Diamond Event',
                subject: '🎁 KLAIM 10.000 DIAMOND GRATIS SEKARANG!',
                body: 'Selamat! Akun Anda terpilih menerima hadiah 10.000 Diamond. Klik tautan verifikasi akun: http://ff-free-diamond-garena.xyz/claim dan masukkan kata sandi Anda.',
                isSafe: false,
                aiHint: 'Domain pengirim bukan domain resmi (@garena.com), melainkan domain gratisan (.xyz). Jangan pernah memasukkan kata sandi ke tautan yang mencurigakan!'
            },
            {
                id: 2,
                sender: 'beasiswa-prestasi@gmai1-kemdikbud.com',
                senderName: 'Panitia Beasiswa Talenta',
                subject: 'Pengumuman Kelulusan Beasiswa Prestasi SMA 2026',
                body: 'Selamat! Anda berhak atas dana bantuan pendidikan 5 juta rupiah. Segera kirimkan foto identitas KTP dan biaya administrasi 150rb ke rekening terlampir.',
                isSafe: false,
                aiHint: 'Perhatikan penulisan domain! Pengirim menggunakan "@gmai1" (angka 1 menggantikan huruf l). Lembaga beasiswa resmi tidak pernah memungut biaya administrasi lewat rekening pribadi.'
            },
            {
                id: 3,
                sender: 'kurikulum@sman1padang.sch.id',
                senderName: 'Bagian Kurikulum SMA Negeri 1',
                subject: 'Pemberitahuan Jadwal Asesmen Akhir Semester',
                body: 'Diberitahukan kepada seluruh siswa/i Kelas 10 bahwa jadwal ujian semester telah dapat diunduh pada portal resmi sekolah. Belajarlah dengan tekun.',
                isSafe: true,
                aiHint: 'Domain pengirim adalah .sch.id resmi sekolah, bahasanya sopan dan tidak meminta data sensitif atau uang.'
            },
            {
                id: 4,
                sender: 'alert-security@bca-klik-secure-verify.top',
                senderName: 'Pusat Keamanan Perbankan',
                subject: 'PERINGATAN: Rekening Anda Akan Diblokir dalam 24 Jam!',
                body: 'Sistem kami mendeteksi transaksi anomali. Segera klik http://bca-klik-secure-verify.top untuk verifikasi nomor kartu dan PIN Anda agar rekening tidak dibekukan!',
                isSafe: false,
                aiHint: 'Email ini menggunakan taktik rekayasa sosial berupa rasa takut (urgensi 24 jam) dan domain spoofing (.top). Pihak bank resmi tidak pernah meminta PIN via link email!'
            },
            {
                id: 5,
                sender: 'teknisi_resmi@cyberhq.gov.id',
                senderName: 'Tim Teknisi Server Cyber HQ',
                subject: 'File Log Pemeliharaan Server Minggu Ke-4',
                body: 'Halo Agen, ini adalah file log autentikasi asli yang diminta untuk investigasi peretasan. Kami melampirkan log_server.txt.',
                isSafe: true,
                aiHint: 'Domain berakhiran resmi .gov.id milik instansi dan isi email konsisten dengan instruksi Analis Maya.'
            }
        ];

        this.renderCh1Card(container);
    }

    renderCh1Card(container) {
        if (this.ch1CurrentIndex >= this.ch1Emails.length) {
            // Selesai seluruh email!
            container.innerHTML = `
                <div class="text-center py-8 space-y-3">
                    <div class="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 text-3xl">
                        <i class="fas fa-check-double"></i>
                    </div>
                    <h4 class="text-lg font-cyber font-bold text-white">SELURUH EMAIL BERHASIL DISORTIR!</h4>
                    <p class="text-xs font-code text-slate-300">File log server asli berhasil diselamatkan dari serangan phishing.</p>
                    <button id="btn-finish-ch1" class="mt-4 px-6 py-2.5 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold text-sm">
                        KLAIM KEYCARD LEVEL 2 &amp; LENCANA
                    </button>
                </div>
            `;
            document.getElementById('btn-finish-ch1').addEventListener('click', () => {
                this.finishChapter(1, 'Phishing Hunter', this.currentAccuracy, 250, 100);
            });
            return;
        }

        const email = this.ch1Emails[this.ch1CurrentIndex];
        const progress = `${this.ch1CurrentIndex + 1} / ${this.ch1Emails.length}`;

        container.innerHTML = `
            <div class="max-w-xl mx-auto space-y-4">
                <!-- Bar Progres & Indikator -->
                <div class="flex items-center justify-between text-xs font-code text-slate-400">
                    <span>Surat ke: <strong class="text-sky-400">${progress}</strong></span>
                    <span>Akurasi Sementara: <strong class="text-emerald-400">${this.currentAccuracy}%</strong></span>
                </div>

                <!-- Tampilan Kartu Email Sorter -->
                <div class="p-5 rounded-2xl bg-slate-950/80 border border-slate-700 shadow-xl space-y-3 font-code">
                    <div class="border-b border-slate-800 pb-2.5">
                        <div class="text-xs text-slate-400">Dari: <strong class="text-white">${email.senderName}</strong> &lt;${email.sender}&gt;</div>
                        <div class="text-xs text-slate-400 mt-1">Perihal: <strong class="text-sky-300 font-cyber">${email.subject}</strong></div>
                    </div>
                    <div class="py-2 text-xs text-slate-200 leading-relaxed min-h-[70px]">
                        ${email.body}
                    </div>
                </div>

                <!-- Tombol Pilah: PHISHING vs AMAN -->
                <div class="grid grid-cols-2 gap-4 pt-2">
                    <button id="btn-sort-phishing" class="py-3 px-4 rounded-xl bg-rose-600/80 hover:bg-rose-500 active:bg-rose-700 text-white font-cyber font-bold text-xs sm:text-sm flex items-center justify-center border border-rose-400/50 shadow-lg shadow-rose-600/30 transition cyber-btn">
                        <i class="fas fa-triangle-exclamation mr-2"></i> PHISHING / MALWARE (KIRI)
                    </button>
                    <button id="btn-sort-safe" class="py-3 px-4 rounded-xl bg-emerald-600/80 hover:bg-emerald-500 active:bg-emerald-700 text-white font-cyber font-bold text-xs sm:text-sm flex items-center justify-center border border-emerald-400/50 shadow-lg shadow-emerald-600/30 transition cyber-btn">
                        <i class="fas fa-shield-check mr-2"></i> RESMI / AMAN (KANAN)
                    </button>
                </div>
            </div>
        `;

        document.getElementById('btn-sort-phishing').addEventListener('click', () => {
            this.handleCh1Answer(false);
        });

        document.getElementById('btn-sort-safe').addEventListener('click', () => {
            this.handleCh1Answer(true);
        });
    }

    handleCh1Answer(userChoseSafe) {
        const email = this.ch1Emails[this.ch1CurrentIndex];
        const isCorrect = (userChoseSafe === email.isSafe);

        if (isCorrect) {
            window.soundEngine.playSuccess();
            this.hideAIAssistant();
            this.ch1CurrentIndex++;
            this.renderCh1Card(document.getElementById('minigame-content-area'));
        } else {
            this.triggerError(
                `<span class="text-rose-400 font-bold"><i class="fas fa-triangle-exclamation mr-1"></i> Analisis Salah:</span> ${email.aiHint}`
            );
        }
    }

    // =========================================================================
    // 3. CHAPTER 2: CIPHER WHEEL (SC-03)
    // =========================================================================
    renderChapter2CipherWheel(container) {
        this.ch2Shift = 0;
        const cipherText = 'VhuYhu ORFDWLRQ: Udn_04';

        container.innerHTML = `
            <div class="max-w-xl mx-auto space-y-4 py-1">
                <!-- Panel Teks Enkripsi vs Hasil Dekripsi -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-code">
                    <div class="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                        <span class="text-[10px] text-slate-500 uppercase block mb-1">Teks Tersandi (Ch. 1 Log):</span>
                        <div class="text-amber-400 font-bold tracking-wider text-sm">${cipherText}</div>
                    </div>
                    <div class="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                        <span class="text-[10px] text-slate-500 uppercase block mb-1">Hasil Dekripsi Real-time:</span>
                        <div id="cipher-decrypted-output" class="text-white font-bold tracking-wider text-sm">...</div>
                    </div>
                </div>

                <!-- Kontrol Roda Sandi Caesar Cipher -->
                <div class="p-5 rounded-2xl bg-slate-950/80 border border-sky-500/40 text-center space-y-4 shadow-xl">
                    <div class="text-xs font-cyber text-sky-300">
                        PENGATURAN PERGESERAN ABJAD (CAESAR SHIFT):
                    </div>

                    <!-- Indikator Angka Kunci Geser -->
                    <div class="flex items-center justify-center space-x-4">
                        <button id="btn-shift-minus" class="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg flex items-center justify-center transition">
                            <i class="fas fa-minus"></i>
                        </button>
                        <div class="w-24 py-2 rounded-xl bg-slate-900 border-2 border-sky-400 text-sky-300 font-cyber font-bold text-2xl" id="cipher-shift-display">
                            0
                        </div>
                        <button id="btn-shift-plus" class="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg flex items-center justify-center transition">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>

                    <!-- Slider Pergeseran -->
                    <input id="slider-cipher" type="range" min="0" max="25" step="1" value="0" 
                        class="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400">

                    <!-- Visual Alfabet Abjad -->
                    <div class="text-[11px] font-code text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-800 overflow-x-auto flex justify-between">
                        <span>A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</span>
                    </div>
                </div>

                <!-- Tombol Ekstrak Data -->
                <button id="btn-extract-cipher" class="w-full py-3 px-4 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold text-sm flex items-center justify-center shadow-lg shadow-sky-600/30">
                    <i class="fas fa-unlock mr-2"></i> EKSTRAK DATA SERVER TARGET
                </button>
            </div>
        `;

        const updateDecryption = () => {
            const shift = this.ch2Shift;
            document.getElementById('cipher-shift-display').textContent = shift;
            document.getElementById('slider-cipher').value = shift;

            // Logika dekripsi Caesar Cipher (geser mundur sebanyak shift)
            const decrypted = this.caesarDecrypt(cipherText, shift);
            const outEl = document.getElementById('cipher-decrypted-output');
            outEl.textContent = decrypted;

            // Target valid: "Server LOCATION: Rak_04" (Kunci pergeseran 3)
            if (shift === 3) {
                outEl.className = 'text-emerald-400 font-bold tracking-wider text-sm glow-text-green';
            } else {
                outEl.className = 'text-slate-300 font-bold tracking-wider text-sm';
            }
        };

        document.getElementById('btn-shift-plus').addEventListener('click', () => {
            window.soundEngine.playClick();
            this.ch2Shift = (this.ch2Shift + 1) % 26;
            updateDecryption();
        });

        document.getElementById('btn-shift-minus').addEventListener('click', () => {
            window.soundEngine.playClick();
            this.ch2Shift = (this.ch2Shift - 1 + 26) % 26;
            updateDecryption();
        });

        document.getElementById('slider-cipher').addEventListener('input', (e) => {
            this.ch2Shift = parseInt(e.target.value, 10);
            updateDecryption();
        });

        document.getElementById('btn-extract-cipher').addEventListener('click', () => {
            if (this.isProcessing) return;
            if (this.ch2Shift === 3) {
                window.soundEngine.playSuccess();
                this.hideAIAssistant();
                this.finishChapter(2, 'Crypto Breaker', this.currentAccuracy, 300, 100);
            } else {
                this.triggerError(
                    '<span class="text-rose-400 font-bold">Enkripsi Belum Terpecahkan:</span> Kalimat belum terbaca dengan benar. Caesar Cipher menggunakan pergeseran abjad tetap (Coba periksa selisih huruf "V" ke "S" pada alfabet: V -> U -> T -> S = 3 langkah!).'
                );
            }
        });

        updateDecryption();
    }

    caesarDecrypt(str, shift) {
        return str.replace(/[a-zA-Z]/g, (c) => {
            const code = c.charCodeAt(0);
            const isUpper = code >= 65 && code <= 90;
            const base = isUpper ? 65 : 97;
            return String.fromCharCode(((code - base - shift + 26) % 26) + base);
        });
    }

    // =========================================================================
    // 4. CHAPTER 3: DATA SCRAPER (SC-03B)
    // =========================================================================
    renderChapter3DataScraper(container) {
        // 8 Potongan Data Mentah dengan Tipe Data masing-masing
        const fragments = [
            { id: 'frag_1', text: '2026-11-24 14:32:05', type: 'time' },
            { id: 'frag_2', text: 'USR-HACK-9921', type: 'sender' },
            { id: 'frag_3', text: 'Rp 15.000.000', type: 'nominal' },
            { id: 'frag_4', text: '192.168.1.105', type: 'target' },
            { id: 'frag_5', text: '2026-11-24 14:35:12', type: 'time' },
            { id: 'frag_6', text: 'AGENT-X-SHADOW', type: 'sender' },
            { id: 'frag_7', text: 'Rp 8.500.000', type: 'nominal' },
            { id: 'frag_8', text: '10.200.55.12', type: 'target' }
        ];

        this.ch3Slots = {
            'slot_time_1': null, 'slot_sender_1': null, 'slot_nominal_1': null, 'slot_target_1': null,
            'slot_time_2': null, 'slot_sender_2': null, 'slot_nominal_2': null, 'slot_target_2': null
        };

        this.ch3SelectedFrag = null;

        container.innerHTML = `
            <div class="max-w-2xl mx-auto space-y-4 py-1">
                <p class="text-xs font-code text-slate-300">
                    Klik salah satu <strong>Potongan Data Mentah</strong> di bawah, lalu klik <strong>Kolom Database</strong> yang sesuai tipe datanya!
                </p>

                <!-- Pool Potongan Data Mentah -->
                <div class="p-3.5 rounded-xl bg-slate-950/80 border border-slate-700">
                    <span class="text-[10px] font-cyber text-sky-400 uppercase tracking-widest block mb-2 font-bold">Potongan Data Mentah (Klik untuk Memilih):</span>
                    <div id="scraper-fragments-pool" class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <!-- Render tombol fragmen -->
                    </div>
                </div>

                <!-- Struktur Tabel Database Kosong -->
                <div class="rounded-xl border border-sky-500/40 overflow-x-auto shadow-lg bg-slate-900">
                    <table class="w-full min-w-[460px] text-xs font-code text-left border-collapse">
                        <thead>
                            <tr class="bg-sky-950/80 text-sky-300 border-b border-sky-500/30 font-cyber">
                                <th class="p-2.5 text-center">WAKTU (Timestamp)</th>
                                <th class="p-2.5 text-center">PENGIRIM (ID Akun)</th>
                                <th class="p-2.5 text-center">NOMINAL (Mata Uang)</th>
                                <th class="p-2.5 text-center">TUJUAN (IP Target)</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-800">
                            <tr>
                                <td id="slot_time_1" data-type="time" class="p-2.5 border-r border-slate-800 text-center scraper-slot cursor-pointer bg-slate-950/40 hover:bg-slate-800/40">[ Kosong ]</td>
                                <td id="slot_sender_1" data-type="sender" class="p-2.5 border-r border-slate-800 text-center scraper-slot cursor-pointer bg-slate-950/40 hover:bg-slate-800/40">[ Kosong ]</td>
                                <td id="slot_nominal_1" data-type="nominal" class="p-2.5 border-r border-slate-800 text-center scraper-slot cursor-pointer bg-slate-950/40 hover:bg-slate-800/40">[ Kosong ]</td>
                                <td id="slot_target_1" data-type="target" class="p-2.5 text-center scraper-slot cursor-pointer bg-slate-950/40 hover:bg-slate-800/40">[ Kosong ]</td>
                            </tr>
                            <tr>
                                <td id="slot_time_2" data-type="time" class="p-2.5 border-r border-slate-800 text-center scraper-slot cursor-pointer bg-slate-950/40 hover:bg-slate-800/40">[ Kosong ]</td>
                                <td id="slot_sender_2" data-type="sender" class="p-2.5 border-r border-slate-800 text-center scraper-slot cursor-pointer bg-slate-950/40 hover:bg-slate-800/40">[ Kosong ]</td>
                                <td id="slot_nominal_2" data-type="nominal" class="p-2.5 border-r border-slate-800 text-center scraper-slot cursor-pointer bg-slate-950/40 hover:bg-slate-800/40">[ Kosong ]</td>
                                <td id="slot_target_2" data-type="target" class="p-2.5 text-center scraper-slot cursor-pointer bg-slate-950/40 hover:bg-slate-800/40">[ Kosong ]</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Tombol Simpan ke Database -->
                <button id="btn-save-database" class="w-full py-3 px-4 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold text-xs sm:text-sm flex items-center justify-center shadow-lg shadow-sky-600/30 text-center">
                    <i class="fas fa-database mr-2 flex-shrink-0"></i> <span>SIMPAN STRUKTUR KE DATABASE &amp; BUKA KEYCARD LV. 4</span>
                </button>
            </div>
        `;

        const pool = document.getElementById('scraper-fragments-pool');
        fragments.forEach(f => {
            const btn = document.createElement('button');
            btn.id = f.id;
            btn.className = 'p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-[11px] font-code hover:border-sky-400 transition';
            btn.textContent = f.text;
            btn.addEventListener('click', () => {
                window.soundEngine.playClick();
                // Tandai fragmen aktif
                document.querySelectorAll('#scraper-fragments-pool button').forEach(b => b.classList.remove('ring-2', 'ring-sky-400', 'bg-sky-950'));
                btn.classList.add('ring-2', 'ring-sky-400', 'bg-sky-950');
                this.ch3SelectedFrag = f;
            });
            pool.appendChild(btn);
        });

        // Event listener slot tabel
        document.querySelectorAll('.scraper-slot').forEach(slot => {
            slot.addEventListener('click', () => {
                if (!this.ch3SelectedFrag) return;

                const expectedType = slot.getAttribute('data-type');
                if (this.ch3SelectedFrag.type === expectedType) {
                    window.soundEngine.playSuccess();
                    this.hideAIAssistant();
                    slot.textContent = this.ch3SelectedFrag.text;
                    slot.className = 'p-2.5 text-center scraper-slot bg-emerald-950/40 text-emerald-300 font-bold border border-emerald-500/40';
                    this.ch3Slots[slot.id] = this.ch3SelectedFrag.id;

                    // Hapus tombol dari pool
                    const btn = document.getElementById(this.ch3SelectedFrag.id);
                    if (btn) btn.classList.add('hidden');
                    this.ch3SelectedFrag = null;
                } else {
                    this.triggerError(
                        '<span class="text-rose-400 font-bold">Tipe Data Tidak Sesuai Kolom:</span> Perhatikan tipe data! Format mata uang (Rp) harus masuk ke kolom Nominal, format waktu (YYYY-MM-DD HH:mm:ss) ke kolom Waktu, dan alamat IP ke kolom Tujuan.'
                    );
                }
            });
        });

        document.getElementById('btn-save-database').addEventListener('click', () => {
            if (this.isProcessing) return;
            // Cek apakah seluruh 8 slot sudah terisi
            const isAllFilled = Object.values(this.ch3Slots).every(val => val !== null);
            if (isAllFilled) {
                window.soundEngine.playSuccess();
                this.finishChapter(3, 'Data Collector', this.currentAccuracy, 350, 100);
            } else {
                this.triggerError('Tabel database belum terisi lengkap! Masukkan seluruh 8 potongan data ke kolom yang tepat.');
            }
        });
    }

    // =========================================================================
    // 5. CHAPTER 4: FORMULA BUILDER (SC-04)
    // =========================================================================
    renderChapter4FormulaBuilder(container) {
        container.innerHTML = `
            <div class="max-w-2xl mx-auto space-y-4 py-1">
                <!-- Data Spreadsheet Singkat -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div class="rounded-xl border border-slate-700 overflow-hidden bg-slate-950 text-xs font-code">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="bg-slate-800 text-slate-300 border-b border-slate-700">
                                    <th class="p-1.5 text-center">Sel</th>
                                    <th class="p-1.5">Entitas / Akun</th>
                                    <th class="p-1.5 text-right">Nominal (D)</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-800/60">
                                <tr><td class="p-1.5 text-center text-slate-500">D2</td><td class="p-1.5 text-rose-300">Cyber Shadow</td><td class="p-1.5 text-right font-bold">15.000.000</td></tr>
                                <tr><td class="p-1.5 text-center text-slate-500">D3</td><td class="p-1.5">Client-Alpha</td><td class="p-1.5 text-right">1.200.000</td></tr>
                                <tr><td class="p-1.5 text-center text-slate-500">D4</td><td class="p-1.5 text-rose-300">Cyber Shadow</td><td class="p-1.5 text-right font-bold">8.500.000</td></tr>
                                <tr><td class="p-1.5 text-center text-slate-500">D5</td><td class="p-1.5">Client-Beta</td><td class="p-1.5 text-right">850.000</td></tr>
                                <tr><td class="p-1.5 text-center text-slate-500">D6</td><td class="p-1.5 text-rose-300">Cyber Shadow</td><td class="p-1.5 text-right font-bold">12.000.000</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Panel Grafik Muncul Saat Rumus Valid -->
                    <div id="formula-chart-panel" class="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                        <span class="text-[10px] font-cyber text-sky-400 uppercase tracking-widest block font-bold">Visualisasi Grafik Tersangka:</span>
                        <div id="formula-chart-content" class="h-28 flex items-center justify-center text-xs text-slate-500 font-code text-center">
                            Menunggu kalkulasi rumus yang valid...
                        </div>
                    </div>
                </div>

                <!-- Input Rumus 1: =SUM(D2:D6) -->
                <div class="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <label class="block text-xs font-cyber font-bold text-sky-300">
                        1. Rumus Total Aliran Dana Sel D2 s.d. D6:
                    </label>
                    <div class="flex space-x-2">
                        <input id="formula-sum-input" type="text" placeholder="=SUM(D2:D6)" 
                            class="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-code text-xs uppercase focus:outline-none focus:border-sky-400">
                        <button id="btn-insert-sum-chip" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-code">
                            Contoh: =SUM(D2:D6)
                        </button>
                    </div>
                </div>

                <!-- Input Rumus 2: =IF(D2>5000000,"CURIGA","AMAN") -->
                <div class="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <label class="block text-xs font-cyber font-bold text-sky-300">
                        2. Rumus Logika Tandai Transaksi &gt; 5.000.000:
                    </label>
                    <div class="flex space-x-2">
                        <input id="formula-if-input" type="text" placeholder='=IF(D2>5000000,"CURIGA","AMAN")' 
                            class="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-code text-xs uppercase focus:outline-none focus:border-sky-400">
                        <button id="btn-insert-if-chip" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-code">
                            Bantuan Rumus
                        </button>
                    </div>
                </div>

                <!-- Tombol Verifikasi Rumus -->
                <button id="btn-verify-formula" class="w-full py-3 px-4 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold text-sm flex items-center justify-center shadow-lg shadow-sky-600/30">
                    <i class="fas fa-calculator mr-2"></i> JALANKAN KALKULASI & UNGKAP TERSANGKA
                </button>
            </div>
        `;

        document.getElementById('btn-insert-sum-chip').addEventListener('click', () => {
            document.getElementById('formula-sum-input').value = '=SUM(D2:D6)';
        });

        document.getElementById('btn-insert-if-chip').addEventListener('click', () => {
            document.getElementById('formula-if-input').value = '=IF(D2>5000000,"CURIGA","AMAN")';
        });

        document.getElementById('btn-verify-formula').addEventListener('click', () => {
            const sumVal = document.getElementById('formula-sum-input').value.trim().toUpperCase().replace(/\s+/g, '');
            const ifVal = document.getElementById('formula-if-input').value.trim().toUpperCase().replace(/\s+/g, '');

            const isSumValid = (sumVal === '=SUM(D2:D6)');
            const isIfValid = (ifVal.includes('=IF(D2>5000000') && ifVal.includes('CURIGA') && ifVal.includes('AMAN'));

            if (!isSumValid) {
                this.triggerError(
                    '<span class="text-rose-400 font-bold">Sintaks =SUM() Belum Tepat:</span> Rumus fungsi penjumlahan harus diawali tanda sama dengan (=), nama fungsi SUM, serta rentang sel awal dan akhir yang dipisahkan titik dua. Contoh: <code>=SUM(D2:D6)</code>.'
                );
                return;
            }

            if (!isIfValid) {
                this.triggerError(
                    '<span class="text-rose-400 font-bold">Sintaks =IF() Belum Tepat:</span> Fungsi logika memerlukan struktur: <code>=IF(syarat_kondisi, nilai_jika_benar, nilai_jika_salah)</code>. Gunakan: <code>=IF(D2>5000000,"CURIGA","AMAN")</code>.'
                );
                return;
            }

            // Sukses! Gambar animasi diagram batang tersangka
            window.soundEngine.playSuccess();
            this.hideAIAssistant();

            const chartContent = document.getElementById('formula-chart-content');
            chartContent.innerHTML = `
                <div class="w-full space-y-2 py-1">
                    <div class="flex items-center justify-between text-[11px] font-cyber text-rose-400 font-bold">
                        <span>Cyber Shadow (Total 35.5 Jt)</span>
                        <span>85% Aliran Dana</span>
                    </div>
                    <div class="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                        <div class="h-full bg-rose-500 rounded-full transition-all duration-1000 ease-out" style="width: 85%"></div>
                    </div>
                    <p class="text-[10px] text-emerald-400 font-code font-bold mt-1 text-center">
                        IDENTITAS TERUNGKAP: TERSANGKA UTAMA 'CYBER SHADOW'
                    </p>
                </div>
            `;

            setTimeout(() => {
                this.finishChapter(4, 'Spreadsheet Master', this.currentAccuracy, 400, 100);
            }, 1200);
        });
    }

    // =========================================================================
    // 6. CHAPTER 5: SLIDE CONSTRUCTOR & EPILOGUE (SC-05 & SC-05B)
    // =========================================================================
    renderChapter5SlideConstructor(container) {
        this.ch5PlacedItems = [];

        container.innerHTML = `
            <div class="max-w-2xl mx-auto space-y-4 py-1">
                <p class="text-xs font-code text-slate-300">
                    Langkah Terakhir: Tempatkan 3 bukti digital ke placeholder slide laporan untuk menerbitkan <strong>Surat Penangkapan (Arrest Warrant)</strong>!
                </p>

                <!-- Pilihan 3 Bukti Digital -->
                <div class="grid grid-cols-3 gap-2 text-xs font-code">
                    <button id="evidence-1" class="p-2.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-left space-y-1 transition">
                        <span class="text-sky-400 font-bold block text-[10px]">BUKTI #1:</span>
                        <div class="text-[11px] text-white">Grafik Aliran Dana 35.5 Juta (Ch 4)</div>
                    </button>
                    <button id="evidence-2" class="p-2.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-left space-y-1 transition">
                        <span class="text-sky-400 font-bold block text-[10px]">BUKTI #2:</span>
                        <div class="text-[11px] text-white">Log Server & IP 192.168.1.105 (Ch 2-3)</div>
                    </button>
                    <button id="evidence-3" class="p-2.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-left space-y-1 transition">
                        <span class="text-sky-400 font-bold block text-[10px]">BUKTI #3:</span>
                        <div class="text-[11px] text-white">Identitas: 'CYBER SHADOW' (Ch 5)</div>
                    </button>
                </div>

                <!-- Template Slide Laporan -->
                <div class="relative p-6 rounded-2xl bg-slate-950 border-2 border-sky-500/50 min-h-[200px] flex flex-col justify-between shadow-2xl">
                    <div class="flex justify-between items-center border-b border-slate-800 pb-2">
                        <span class="text-xs font-cyber font-bold text-white tracking-wider">BERKAS PENYIDIKAN SIBER // SURAT PERINTAH PENINDAKAN</span>
                        <span class="text-[10px] font-code text-sky-400">KLASIFIKASI: RAHASIA NEGARA</span>
                    </div>

                    <div id="slide-placed-content" class="space-y-2 py-3 text-xs font-code text-slate-400">
                        <p class="italic text-center py-4">[ Klik ketiga bukti di atas untuk menyematkannya ke slide ]</p>
                    </div>

                    <!-- Stempel Merah Animasi (WARRANT ISSUED) -->
                    <div id="stamp-warrant-issued" class="hidden absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div class="px-8 py-4 border-4 border-rose-500 rounded-2xl text-rose-500 font-cyber font-extrabold text-3xl sm:text-4xl tracking-widest uppercase transform -rotate-12 bg-rose-950/80 shadow-2xl shadow-rose-600/50 backdrop-blur-sm animate-bounce">
                            WARRANT ISSUED
                        </div>
                    </div>
                </div>

                <!-- Tombol Terbitkan Surat Penangkapan -->
                <button id="btn-issue-warrant" class="w-full py-3.5 px-4 rounded-xl cyber-btn cyber-btn-primary font-cyber font-bold text-sm sm:text-base flex items-center justify-center shadow-lg shadow-sky-600/40">
                    <i class="fas fa-stamp mr-2 text-lg"></i> TERBITKAN SURAT PENANGKAPAN (WARRANT ISSUED)
                </button>
            </div>
        `;

        const bindEvidence = (id, text) => {
            const btn = document.getElementById(id);
            btn.addEventListener('click', () => {
                window.soundEngine.playClick();
                if (!this.ch5PlacedItems.includes(id)) {
                    this.ch5PlacedItems.push(id);
                    btn.classList.add('bg-emerald-950', 'border-emerald-500', 'text-emerald-300');
                    this.updateSlideEvidenceDisplay();
                }
            });
        };

        bindEvidence('evidence-1', 'Grafik Aliran Dana 35.5 Juta');
        bindEvidence('evidence-2', 'Log Server & IP Target');
        bindEvidence('evidence-3', 'Identitas Tersangka Cyber Shadow');

        document.getElementById('btn-issue-warrant').addEventListener('click', () => {
            if (this.ch5PlacedItems.length >= 3) {
                // Mainkan suara stempel 'THUD' dan jingle kemenangan
                window.soundEngine.playSuccess();
                window.soundEngine.playType();

                // Tampilkan stempel merah
                const stamp = document.getElementById('stamp-warrant-issued');
                if (stamp) stamp.classList.remove('hidden');

                // Simpan ke database dan masuk ke Epilogue Report Card
                setTimeout(() => {
                    this.finishChapter(5, 'Cyber Sleuth Elite', this.currentAccuracy, 500, 200, true);
                }, 1500);
            } else {
                this.triggerError('Sematkan seluruh 3 bukti digital ke slide sebelum menerbitkan surat penangkapan!');
            }
        });
    }

    updateSlideEvidenceDisplay() {
        const area = document.getElementById('slide-placed-content');
        if (!area) return;
        area.innerHTML = `
            <div class="space-y-1.5">
                <div class="p-2 rounded bg-slate-900 border border-slate-800 text-xs text-emerald-400 font-bold">
                    ✓ BUKTI 1: Total kerugian aliran dana ilegal sebesar Rp 35.500.000 terverifikasi valid.
                </div>
                ${this.ch5PlacedItems.includes('evidence-2') ? `
                <div class="p-2 rounded bg-slate-900 border border-slate-800 text-xs text-emerald-400 font-bold">
                    ✓ BUKTI 2: Jejak IP 192.168.1.105 dan Server Rak_04 telah dikunci.
                </div>` : ''}
                ${this.ch5PlacedItems.includes('evidence-3') ? `
                <div class="p-2 rounded bg-slate-900 border border-slate-800 text-xs text-rose-400 font-bold">
                    ✓ KESIMPULAN: Tersangka utama adalah 'CYBER SHADOW' (ID: USR-HACK-9921).
                </div>` : ''}
            </div>
        `;
    }

    // =========================================================================
    // FINALISASI CHAPTER & SINKRONISASI DATABASE (SINGLE SOURCE OF TRUTH)
    // =========================================================================
    async finishChapter(chapter, badgeName, accuracy, xp, credits, isEpilogue = false) {
        if (this.isProcessing) return;
        this.isProcessing = true;

        const completedLevel = Number(chapter);
        const safeAccuracy = Number(accuracy ?? 100) || 100;
        const safeXp = Number(xp ?? 100) || 100;
        const safeCredits = Number(credits ?? 50) || 50;
        const targetUnlocked = completedLevel >= 5 ? 6 : (completedLevel + 1);
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

        // 1. Buka level berikutnya & pintu SEKETIKA pada frame yang sama agar tidak tergantung latensi API
        if (window.worldEngine && typeof window.worldEngine.unlockNextLevel === 'function') {
            await window.worldEngine.unlockNextLevel(completedLevel, {
                save: false,
                silentToast: isEpilogue,
                chapter: completedLevel,
                badgeName: badgeName,
                accuracy: safeAccuracy,
                xp: safeXp,
                credits: safeCredits
            });
        } else if (window.worldEngine) {
            window.worldEngine.currentChapter = Math.max(Number(window.worldEngine.currentChapter || 0), targetUnlocked);
            if (window.worldEngine.player) {
                window.worldEngine.player.clearanceLevel = window.worldEngine.currentChapter;
            }
            window.worldEngine.updateDoorStates();
            window.worldEngine.updateHUD();
        }

        // 2. Sinkronkan progres ke backend (/api/save-progress) dengan retry otomatis
        let apiData = null;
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
                    body: JSON.stringify({
                        chapter: completedLevel,
                        unlocked_level: targetUnlocked,
                        keycard_level: targetUnlocked,
                        badge_name: badgeName,
                        accuracy_score: safeAccuracy,
                        xp_earned: safeXp,
                        credits_earned: safeCredits
                    })
                });
                const parsed = await res.json();
                if (res.ok && parsed && parsed.success) {
                    apiData = parsed;
                    break;
                }
                lastError = new Error(parsed?.message || `HTTP ${res.status}`);
            } catch (e) {
                lastError = e;
            }
        }

        try {
            if (apiData && apiData.success) {
                if (window.worldEngine) {
                    window.worldEngine.pendingSyncChapters = (window.worldEngine.pendingSyncChapters || []).filter(c => c !== completedLevel);
                    if (apiData.data?.user && typeof window.worldEngine.reconcileProgressState === 'function') {
                        window.worldEngine.reconcileProgressState(apiData.data.user);
                        window.worldEngine.updateDoorStates();
                        window.worldEngine.updateHUD();
                    }
                }

                if (window.uiController && apiData.data?.user) {
                    window.uiController.currentUser = apiData.data.user;
                    window.uiController.updateProfileCard(apiData.data.user);
                    if (window.uiController.updateCreditsHUD) {
                        window.uiController.updateCreditsHUD(apiData.data.user.cyber_credits);
                    }
                }

                if (isEpilogue) {
                    this.renderEpilogueReportCard(apiData.data?.user || window.uiController?.currentUser, apiData.data?.collected_badges || []);
                } else {
                    this.closeOverlay();
                }
            } else {
                console.error('[MiniGames] Gagal sinkronisasi progres ke server (pintu tetap dibuka secara lokal & antre sinkronisasi ulang):', lastError);
                if (window.worldEngine) {
                    const pending = new Set(window.worldEngine.pendingSyncChapters || []);
                    pending.add(completedLevel);
                    window.worldEngine.pendingSyncChapters = [...pending];
                    if (typeof window.worldEngine.saveLocalProgress === 'function') {
                        window.worldEngine.saveLocalProgress();
                    }
                    if (typeof window.worldEngine.showMissionBanner === 'function' && !isEpilogue) {
                        window.worldEngine.showMissionBanner('Pintu terbuka! Sinkronisasi server tertunda dan akan dilanjutkan otomatis.');
                    }
                }
                if (isEpilogue) {
                    this.renderEpilogueReportCard(window.uiController?.currentUser || {}, []);
                } else {
                    this.closeOverlay();
                }
            }
        } finally {
            this.isProcessing = false;
        }
    }

    // =========================================================================
    // 7. EPILOGUE & REPORT CARD (SC-05B)
    // =========================================================================
    renderEpilogueReportCard(user, badges) {
        const overlay = document.getElementById('modal-minigame-overlay');
        const titleEl = document.getElementById('minigame-title');
        const descEl = document.getElementById('minigame-desc');
        const container = document.getElementById('minigame-content-area');

        titleEl.textContent = 'EPILOGUE // LAPORAN EVALUASI AKHIR INVESTIGASI (REPORT CARD)';
        descEl.textContent = 'Selamat atas kelulusan Anda sebagai Agen Pertahanan Data Resmi di Cyber HQ!';

        const badgeList = [
            { ch: 0, name: 'Gatekeeper', topic: 'Keamanan Akses & 2FA' },
            { ch: 1, name: 'Phishing Hunter', topic: 'Identifikasi Phishing' },
            { ch: 2, name: 'Crypto Breaker', topic: 'Kriptografi Caesar' },
            { ch: 3, name: 'Data Collector', topic: 'Struktur Basis Data' },
            { ch: 4, name: 'Spreadsheet Master', topic: 'Pengolahan Angka (=SUM/=IF)' },
            { ch: 5, name: 'Cyber Sleuth Elite', topic: 'Presentasi Berbasis Bukti' }
        ];

        container.innerHTML = `
            <div class="max-w-2xl mx-auto space-y-5 py-2">
                <!-- Rangkuman Hasil Belajar & Skor Akhir -->
                <div class="p-5 rounded-2xl bg-slate-950 border border-sky-400 shadow-xl space-y-3 font-code">
                    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div>
                            <span class="text-xs text-slate-400">Identitas Agen:</span>
                            <h4 class="text-base font-cyber font-bold text-white">${user.nama_lengkap} (NISN: ${user.nisn})</h4>
                        </div>
                        <div class="text-right">
                            <span class="text-xs text-slate-400">Pangkat Baru:</span>
                            <div class="text-sm font-cyber font-bold text-sky-400">${user.rank_info?.name || 'Cyber Investigator'}</div>
                        </div>
                    </div>

                    <!-- Statistik Nilai -->
                    <div class="grid grid-cols-3 gap-3 text-center py-2">
                        <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
                            <span class="text-[10px] text-slate-400 block mb-1">Total Sleuth XP</span>
                            <strong class="text-amber-400 font-cyber text-lg">${Number(user.sleuth_xp).toLocaleString()}</strong>
                        </div>
                        <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
                            <span class="text-[10px] text-slate-400 block mb-1">Cyber Credits</span>
                            <strong class="text-sky-400 font-cyber text-lg">${Number(user.cyber_credits).toLocaleString()}</strong>
                        </div>
                        <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
                            <span class="text-[10px] text-slate-400 block mb-1">Rata-rata Akurasi</span>
                            <strong class="text-emerald-400 font-cyber text-lg">${Number(user.accuracy_avg).toFixed(1)}%</strong>
                        </div>
                    </div>
                </div>

                <!-- Showcase 6 Lencana Penghargaan -->
                <div>
                    <h4 class="text-xs font-cyber font-bold text-amber-400 mb-2 uppercase tracking-wider">
                        Koleksi 6 Lencana Kompetensi (Topic Mastery):
                    </h4>
                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        ${badgeList.map(b => `
                            <div class="p-2.5 rounded-xl bg-slate-950/80 border border-emerald-500/40 flex items-center space-x-2.5">
                                <div class="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-400 text-xs">
                                    <i class="fas fa-medal"></i>
                                </div>
                                <div class="overflow-hidden">
                                    <div class="text-xs font-cyber font-bold text-white truncate">${b.name}</div>
                                    <div class="text-[10px] font-code text-slate-400 truncate">${b.topic}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Tombol Aksi: Unduh ID Card PNG & Kembali ke Title/Leaderboard -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button id="btn-download-id-card" class="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-cyber font-bold text-sm flex items-center justify-center shadow-lg shadow-emerald-600/30 transition cyber-btn">
                        <i class="fas fa-download mr-2"></i> UNDUH DIGITAL AGENT ID CARD (PNG)
                    </button>
                    <button id="btn-back-to-title" class="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-cyber font-semibold text-sm flex items-center justify-center border border-slate-700 transition">
                        <i class="fas fa-trophy mr-2 text-amber-400"></i> KEMBALI KE LEADERBOARD
                    </button>
                </div>
            </div>
        `;

        document.getElementById('btn-download-id-card').addEventListener('click', () => {
            window.soundEngine.playSuccess();
            this.generateAgentIDCardPNG(user);
        });

        document.getElementById('btn-back-to-title').addEventListener('click', () => {
            this.closeOverlay();
            if (window.uiController) {
                window.uiController.handleExitToTitle();
                window.uiController.openLeaderboardModal();
            }
        });
    }

    /**
     * Menghasilkan Digital Agent ID Card Resmi (Format PNG) menggunakan HTML5 Canvas
     */
    generateAgentIDCardPNG(user) {
        const cardCanvas = document.createElement('canvas');
        cardCanvas.width = 900;
        cardCanvas.height = 540;
        const ctx = cardCanvas.getContext('2d');

        // 1. Background Kartu Biru Gelap Futuristik
        const grad = ctx.createLinearGradient(0, 0, 900, 540);
        grad.addColorStop(0, '#0F172A');
        grad.addColorStop(1, '#021B35');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 900, 540);

        // 2. Garis Grid Digital
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
        ctx.lineWidth = 1;
        for (let x = 0; x < 900; x += 30) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 540); ctx.stroke();
        }
        for (let y = 0; y < 540; y += 30) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(900, y); ctx.stroke();
        }

        // 3. Border Luar Bercahaya
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 4;
        ctx.strokeRect(15, 15, 870, 510);

        // 4. Header Kartu
        ctx.fillStyle = '#0284C7';
        ctx.fillRect(17, 17, 866, 75);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px "Chakra Petch", sans-serif';
        ctx.fillText('CYBER DEFENSE INTELLIGENCE AGENCY (CYBER HQ)', 40, 55);

        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.fillText('OFFICIAL DIGITAL AGENT CREDENTIAL // CLASS FASE-E', 40, 75);

        // 5. Foto / Avatar Agen
        ctx.fillStyle = '#021020';
        ctx.fillRect(45, 120, 200, 240);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2;
        ctx.strokeRect(45, 120, 200, 240);

        // Siluet Karakter Agen
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(145, 200, 50, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(145, 330, 80, Math.PI, 0);
        ctx.fill();

        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 20px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(user.selected_character || 'AG-01', 145, 208);

        // 6. Data Diri Agen (Teks)
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94A3B8';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText('NAMA LENGKAP AGEN:', 280, 145);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 26px "Chakra Petch", sans-serif';
        ctx.fillText(user.nama_lengkap.toUpperCase(), 280, 180);

        ctx.fillStyle = '#94A3B8';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText('NISN SISWA:', 280, 220);
        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.fillText(user.nisn, 280, 245);

        ctx.fillStyle = '#94A3B8';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText('PANGKAT & SLEUTH XP:', 280, 285);
        ctx.fillStyle = '#F59E0B';
        ctx.font = 'bold 20px "Chakra Petch", sans-serif';
        ctx.fillText(`${user.rank_info?.name || 'Cyber Investigator'} (${Number(user.sleuth_xp).toLocaleString()} XP)`, 280, 310);

        ctx.fillStyle = '#94A3B8';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText('RATA-RATA AKURASI PENYELIDIKAN:', 280, 350);
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.fillText(`${Number(user.accuracy_avg).toFixed(1)}%`, 280, 375);

        // 7. Stempel Merah Verifikasi 'VERIFIED AGENT'
        ctx.save();
        ctx.translate(720, 250);
        ctx.rotate(-15 * Math.PI / 180);
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 4;
        ctx.strokeRect(-110, -35, 220, 70);
        ctx.fillStyle = '#EF4444';
        ctx.font = 'bold 22px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VERIFIED AGENT', 0, -8);
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText('WARRANT ISSUED // 2026', 0, 16);
        ctx.restore();

        // 8. Footer Baris Lencana
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(17, 430, 866, 95);
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 1;
        ctx.strokeRect(17, 430, 866, 95);

        ctx.fillStyle = '#94A3B8';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText('KOMPETENSI LENCANA TERVERIFIKASI:', 40, 455);

        const badgesText = ['Gatekeeper', 'Phishing Hunter', 'Crypto Breaker', 'Data Collector', 'Spreadsheet Master', 'Cyber Sleuth Elite'];
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#10B981';
        badgesText.forEach((b, i) => {
            ctx.fillText(`★ ${b}`, 40 + (i % 3) * 280, 480 + Math.floor(i / 3) * 22);
        });

        // 9. Picu Unduh Otomatis File PNG
        const dataUrl = cardCanvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `Agent_ID_${user.nisn}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Inisialisasi Instance Global
window.minigames = new MiniGameEngine();
