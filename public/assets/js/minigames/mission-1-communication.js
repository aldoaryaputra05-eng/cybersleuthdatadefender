/**
 * ==============================================================================
 * File: assets/js/minigames/mission-1-communication.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Modul Misi Chapter 1 "The Inbox Anomaly (Email Sorter)" di
 *            RUANG KOMUNIKASI (room.id === 1).
 *
 *            Tanggung jawab modul:
 *            1. Menyediakan daftar email phishing vs email resmi/aman.
 *            2. Merender UI Email Sorter & bimbingan pedagogis AI Assistant.
 *            3. Saat selesai, memanggil WorldEngine.completeRoomMission(1) untuk
 *               memberikan Keycard Lv.2, membuka pintu Ruang 2, memperbarui HUD,
 *               dan menyimpan progres ke POST /api/save-progress.
 *
 *            Didaftarkan ke window.GameMissions.mission1 agar dibaca oleh
 *            world-engine.js dan minigames.js.
 * ==============================================================================
 */

(function () {
    'use strict';

    const MISSION_1 = {
        id: 'mission-1',
        chapter: 1,
        roomId: 1,
        title: 'THE INBOX ANOMALY (EMAIL SORTER)',
        subtitle: 'Pilah kotak masuk siswa: Geser KANAN untuk email AMAN, Geser KIRI untuk email PHISHING.',
        badgeName: 'Phishing Hunter',
        xpReward: 250,
        creditsReward: 100,
        keycardLevel: 2,
        nextChapter: 2
    };

    const EMAIL_DATASET = [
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

    const state = {
        currentIndex: 0,
        mistakesCount: 0,
        currentAccuracy: 100,
        isCompleted: false,
        isSubmitting: false
    };

    function getContainer() {
        return document.getElementById('minigame-content-area');
    }

    function openMissionModal() {
        const overlay = document.getElementById('modal-minigame-overlay');
        const titleEl = document.getElementById('minigame-title');
        const descEl = document.getElementById('minigame-desc');
        const container = getContainer();

        if (!overlay || !container) return;

        state.currentIndex = 0;
        state.mistakesCount = 0;
        state.currentAccuracy = 100;
        state.isSubmitting = false;

        if (window.minigames) {
            window.minigames.activeChapter = 1;
            window.minigames.mistakesCount = 0;
            window.minigames.currentAccuracy = 100;
            window.minigames.hideAIAssistant();
        }

        if (titleEl) titleEl.textContent = `CHAPTER 1 // ${MISSION_1.title}`;
        if (descEl) descEl.textContent = MISSION_1.subtitle;

        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        container.innerHTML = '';

        renderEmailSorterCard(container);

        if (window.soundEngine && window.soundEngine.playClick) {
            window.soundEngine.playClick();
        }
    }

    function renderEmailSorterCard(container) {
        if (!container) return;

        if (state.currentIndex >= EMAIL_DATASET.length) {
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
            const finishBtn = document.getElementById('btn-finish-ch1');
            if (finishBtn) {
                finishBtn.addEventListener('click', completeMission1);
            }
            return;
        }

        const email = EMAIL_DATASET[state.currentIndex];
        const progress = `${state.currentIndex + 1} / ${EMAIL_DATASET.length}`;

        container.innerHTML = `
            <div class="max-w-xl mx-auto space-y-4">
                <!-- Bar Progres & Indikator -->
                <div class="flex items-center justify-between text-xs font-code text-slate-400">
                    <span>Surat ke: <strong class="text-sky-400">${progress}</strong></span>
                    <span>Akurasi Sementara: <strong class="text-emerald-400">${state.currentAccuracy}%</strong></span>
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

        document.getElementById('btn-sort-phishing').addEventListener('click', () => handleAnswer(false));
        document.getElementById('btn-sort-safe').addEventListener('click', () => handleAnswer(true));
    }

    function handleAnswer(userChoseSafe) {
        const email = EMAIL_DATASET[state.currentIndex];
        const isCorrect = (userChoseSafe === email.isSafe);

        if (isCorrect) {
            if (window.soundEngine && window.soundEngine.playSuccess) {
                window.soundEngine.playSuccess();
            }
            if (window.minigames && window.minigames.hideAIAssistant) {
                window.minigames.hideAIAssistant();
            }
            state.currentIndex++;
            renderEmailSorterCard(getContainer());
        } else {
            state.mistakesCount++;
            state.currentAccuracy = Math.max(50, 100 - (state.mistakesCount * 10));
            if (window.minigames && window.minigames.triggerError) {
                window.minigames.triggerError(
                    `<span class="text-rose-400 font-bold"><i class="fas fa-triangle-exclamation mr-1"></i> Analisis Salah:</span> ${email.aiHint}`
                );
                state.currentAccuracy = window.minigames.currentAccuracy;
            }
        }
    }

    async function completeMission1() {
        if (state.isSubmitting) return;
        state.isSubmitting = true;
        state.isCompleted = true;

        if (window.minigames) {
            window.minigames.closeOverlay();
        } else {
            const overlay = document.getElementById('modal-minigame-overlay');
            if (overlay) {
                overlay.classList.add('hidden');
                overlay.classList.remove('flex');
            }
        }

        if (window.worldEngine && typeof window.worldEngine.completeRoomMission === 'function') {
            await window.worldEngine.completeRoomMission(MISSION_1.roomId, {
                chapter: MISSION_1.chapter,
                badgeName: MISSION_1.badgeName,
                accuracy: state.currentAccuracy,
                xp: MISSION_1.xpReward,
                credits: MISSION_1.creditsReward
            });
        }

        state.isSubmitting = false;
    }

    window.GameMissions = window.GameMissions || {};
    window.GameMissions.mission1 = {
        config: MISSION_1,
        emails: EMAIL_DATASET,
        state: state,
        openModal: openMissionModal,
        renderInto: renderEmailSorterCard,
        isCompleted: () => state.isCompleted
    };
})();
