/**
 * ==============================================================================
 * File: assets/js/maps/room-1-command.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Konfigurasi interior modular untuk RUANG KOMANDO UTAMA
 *            (id: 5 / Chapter 5: The Arrest Warrant Boss Stage).
 *            Menggunakan 6 aset komando baru (prop_53 s.d. prop_58): 2 layar
 *            peta ancaman global di dinding atas diapit rak firewall, meja
 *            eksekutif Direktur Arya di kiri-tengah, Meja Hologram (term_5)
 *            menempel langsung ke prop_53 di kanan-tengah, sepasang pilar
 *            pemindai mengapit pintu keluar kanan, serta 2 blok stasiun taktis
 *            back-to-back di area bawah dengan lorong tengah vertikal yang lega.
 * ==============================================================================
 */

(function () {
    'use strict';

    // ============================================================================
    // 1. KONFIGURASI RUANGAN: RUANG KOMANDO UTAMA (Room ID 5 di peta U-Shape)
    // ============================================================================
    const room5 = {
        id: 5,
        name: 'RUANG KOMANDO UTAMA',
        subtitle: 'Chapter 5: The Arrest Warrant (Boss Stage)',
        x: 80, y: 700, width: 700, height: 500,
        color: '#0F172A',
        accent: '#38BDF8',
        wallConfig: { top: 28, side: 22, bottom: 22 }
    };

    // ============================================================================
    // 2. ZONA LANTAI BERWARNA LEMBUT + GARIS JALUR KABEL LANTAI CYAN
    //    Interior bersih: x: 102..758, y: 728..1178
    //    Pintu kanan (door_4_5): x: 780, y: 920..1000
    //    Lorong utama horizontal: y: 916..1006 | Lorong tengah vertikal: x: 364..496
    // ============================================================================
    const room5FloorZones = [
        // Zona Kiri-Tengah: Area Komando Direktur Arya
        {
            id: 'cmd-zona-direktur',
            name: 'ZONA KOMANDO DIREKTUR',
            label: 'ZONA KOMANDO DIREKTUR',
            x: 168, y: 806, w: 204, h: 104,
            fillStyle: 'rgba(56, 189, 248, 0.08)',
            strokeStyle: 'rgba(56, 189, 248, 0.36)',
            labelColor: 'rgba(125, 211, 252, 0.85)',
            labelX: 178, labelY: 820
        },
        // Zona Kanan-Tengah: Meja Hologram (kotak cyan lembut)
        {
            id: 'cmd-zona-hologram',
            name: 'ZONA MEJA HOLOGRAM',
            label: 'ZONA MEJA HOLOGRAM',
            x: 492, y: 804, w: 196, h: 110,
            fillStyle: 'rgba(6, 182, 212, 0.14)',
            strokeStyle: 'rgba(56, 189, 248, 0.55)',
            labelColor: 'rgba(103, 232, 249, 0.94)',
            labelX: 502, labelY: 818
        },
        // Zona Stasiun Taktis Bawah Kiri
        {
            id: 'cmd-zona-taktis-kiri',
            name: 'STASIUN TAKTIS BARAT',
            label: 'STASIUN TAKTIS BARAT',
            x: 164, y: 1008, w: 202, h: 158,
            fillStyle: 'rgba(56, 189, 248, 0.05)',
            strokeStyle: 'rgba(56, 189, 248, 0.24)',
            labelColor: 'rgba(125, 211, 252, 0.72)',
            labelX: 172, labelY: 1020
        },
        // Zona Stasiun Taktis Bawah Kanan
        {
            id: 'cmd-zona-taktis-kanan',
            name: 'STASIUN TAKTIS TIMUR',
            label: 'STASIUN TAKTIS TIMUR',
            x: 494, y: 1008, w: 202, h: 158,
            fillStyle: 'rgba(56, 189, 248, 0.05)',
            strokeStyle: 'rgba(56, 189, 248, 0.24)',
            labelColor: 'rgba(125, 211, 252, 0.72)',
            labelX: 502, labelY: 1020
        }
    ];

    const room5CableLines = [
        // Garis jalur kabel lantai cyan di tengah pertemuan konsol taktis back-to-back
        { x: 174, y: 1084, w: 182, h: 3, color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.4)' },
        { x: 504, y: 1084, w: 182, h: 3, color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.4)' }
    ];

    // ============================================================================
    // 3. DAFTAR FURNITUR RUANG KOMANDO UTAMA (prop_53 s.d. prop_58)
    // ============================================================================
    const room5Furniture = [
        // --- DINDING ATAS: Tanaman Sudut, 2 Rak Firewall, & 2 Layar Peta Ancaman Global ---
        // Pojok kiri atas (memberi ruang lega untuk orb INTEL +50 di 162, 764)
        { id: 'cmd_pot_tl', prop: 'decor_pot', x: 110, y: 734, w: 28, h: 38, collision: true },

        // Diapit rak firewall & 2 layar peta ancaman global di tengah dinding atas
        { id: 'cmd_firewall_top_l', prop: 'prop_34_firewall_tower_front', x: 238, y: 734, w: 50, h: 58, collision: true },
        { id: 'cmd_threat_map_1', prop: 'prop_54_threat_map_wall_screen_front', x: 304, y: 734, w: 98, h: 60, collision: true },
        { id: 'cmd_threat_map_2', prop: 'prop_54_threat_map_wall_screen_front', x: 414, y: 734, w: 98, h: 60, collision: true },
        { id: 'cmd_firewall_top_r', prop: 'prop_34_firewall_tower_front', x: 528, y: 734, w: 50, h: 58, collision: true },

        // Pojok kanan atas
        { id: 'cmd_pot_tr', prop: 'decor_pot_02', x: 720, y: 734, w: 28, h: 38, collision: true },

        // --- ZONA KIRI-TENGAH: Meja Eksekutif Direktur Arya ---
        { id: 'cmd_director_desk', prop: 'prop_55_director_executive_desk_front', x: 196, y: 824, w: 76, h: 66, collision: true },

        // --- ZONA KANAN-TENGAH: Meja Hologram + Pilar Pemindai Keamanan Gerbang Kanan ---
        { id: 'cmd_hologram_table', prop: 'prop_53_hologram_command_table_front', x: 542, y: 822, w: 94, h: 74, collision: true },

        // Sepasang pilar pemindai mengapit pintu keluar kanan (y: 920..1000) dengan celah lorong lega
        { id: 'cmd_scanner_pillar_top', prop: 'prop_58_security_scanner_pillar_front', x: 722, y: 856, w: 26, h: 66, collision: true },
        { id: 'cmd_scanner_pillar_bot', prop: 'prop_58_security_scanner_pillar_front', x: 722, y: 1002, w: 26, h: 66, collision: true },

        // --- AREA BAWAH: BLOK STASIUN TAKTIS BARAT (Back-to-Back) ---
        // Baris Belakang (Menghadap Belakang)
        { id: 'cmd_bl_back_1', prop: 'prop_57_tactical_operator_console_back', x: 174, y: 1020, w: 84, h: 64, collision: true },
        { id: 'cmd_bl_back_2', prop: 'prop_57_tactical_operator_console_back', x: 272, y: 1020, w: 84, h: 64, collision: true },
        // Baris Depan (Menghadap Depan)
        { id: 'cmd_bl_front_1', prop: 'prop_56_tactical_operator_console_front', x: 174, y: 1090, w: 84, h: 64, collision: true },
        { id: 'cmd_bl_front_2', prop: 'prop_56_tactical_operator_console_front', x: 272, y: 1090, w: 84, h: 64, collision: true },

        // --- AREA BAWAH: BLOK STASIUN TAKTIS TIMUR (Back-to-Back) ---
        // Baris Belakang (Menghadap Belakang)
        { id: 'cmd_br_back_1', prop: 'prop_57_tactical_operator_console_back', x: 504, y: 1020, w: 84, h: 64, collision: true },
        { id: 'cmd_br_back_2', prop: 'prop_57_tactical_operator_console_back', x: 602, y: 1020, w: 84, h: 64, collision: true },
        // Baris Depan (Menghadap Depan)
        { id: 'cmd_br_front_1', prop: 'prop_56_tactical_operator_console_front', x: 504, y: 1090, w: 84, h: 64, collision: true },
        { id: 'cmd_br_front_2', prop: 'prop_56_tactical_operator_console_front', x: 602, y: 1090, w: 84, h: 64, collision: true },

        // Tanaman sudut bawah
        { id: 'cmd_pot_bl', prop: 'decor_pot_02', x: 110, y: 1126, w: 28, h: 38, collision: true },
        { id: 'cmd_pot_br', prop: 'decor_pot', x: 720, y: 1126, w: 28, h: 38, collision: true }
    ];

    // ============================================================================
    // 4. NPC RUANG KOMANDO UTAMA: Direktur Arya (Kepala Agensi Siber)
    // ============================================================================
    const room5NPCs = [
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

    // ============================================================================
    // 5. TRIGGER MISI CHAPTER 5: Menempel Langsung ke prop_53_hologram_command_table_front.png
    // ============================================================================
    const room5MissionTrigger = {
        id: 'term_5',
        name: 'Meja Hologram',
        chapter: 5,
        roomIndex: 5,
        attachToFurniture: true,
        x: 542, y: 822, width: 94, height: 74,
        prompt: '[E] Akses Meja Hologram Surat Penangkapan',
        interactionRadius: 115
    };

    // ============================================================================
    // 6. OBJEK INTEL +50 (Pojok Kiri Atas Tanpa Tertutup Tanaman/Rak)
    // ============================================================================
    const room5Intel = [
        {
            id: 'intel_5',
            title: 'Berkas Bukti Digital Final',
            desc: 'Studi kasus investigasi: menghubungkan anomali data numerik dengan identitas pelaku untuk penegakan hukum siber.',
            roomIndex: 5,
            x: 162, y: 764,
            isCollected: false
        }
    ];

    // ============================================================================
    // 7. EKSPOR KE window.GameMaps.room5 (RUANG KOMANDO UTAMA)
    // ============================================================================
    window.GameMaps = window.GameMaps || {};
    window.GameMaps.room5 = {
        room: room5,
        floorZones: room5FloorZones,
        cableLines: room5CableLines,
        furniture: room5Furniture,
        npcs: room5NPCs,
        missionTrigger: room5MissionTrigger,
        intel: room5Intel
    };
})();
