/**
 * ==============================================================================
 * File: assets/js/maps/room-3-archive.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Konfigurasi interior modular Ruang 3 (RUANG ARSIP & DATABASE).
 *            Menggunakan 6 aset arsip/database baru (prop_41 s.d. prop_46),
 *            kiosk katalog & NPC Arsiparis Dira di kiri-tengah, Terminal Scraper
 *            menempel langsung pada prop_42_scraper_workstation_front.png di
 *            kanan-tengah, serta 2 blok lorong arsip back-to-back di tengah-bawah.
 * ==============================================================================
 */

(function () {
    'use strict';

    // ============================================================================
    // 1. KONFIGURASI RUANGAN 3: RUANG ARSIP & DATABASE
    // ============================================================================
    const room3 = {
        id: 3,
        name: 'RUANG ARSIP & DATABASE',
        subtitle: 'Chapter 3: Tracing Breadcrumbs',
        x: 1680, y: 700, width: 700, height: 500,
        color: '#F8FAFC',
        accent: '#0284C7',
        wallConfig: { top: 28, side: 22, bottom: 22 }
    };

    // ============================================================================
    // 2. ZONA LANTAI BERWARNA LEMBUT + GARIS PEMBATAS ARSIP
    //    Interior bersih: x: 1702..2358, y: 728..1178
    //    Pintu atas (door_2_3): x: 2000..2080, y: 700
    //    Pintu kiri (door_3_4): x: 1680, y: 920..1000
    //    Lorong vertikal tengah: x: 1974..2096 | Lorong horizontal kiri: y: 916..1004
    // ============================================================================
    const room3FloorZones = [
        // Zona Kiri-Tengah: Area Katalog & Arsiparis Dira
        {
            id: 'arch-zona-dira',
            name: 'ZONA KATALOG ARSIP',
            label: 'ZONA KATALOG ARSIP',
            x: 1778, y: 806, w: 184, h: 102,
            fillStyle: 'rgba(16, 185, 129, 0.08)',
            strokeStyle: 'rgba(16, 185, 129, 0.34)',
            labelColor: 'rgba(15, 23, 42, 0.65)',
            labelX: 1786, labelY: 820
        },
        // Zona Kanan-Tengah: Workstation Terminal Scraper
        {
            id: 'arch-zona-scraper',
            name: 'ZONA TERMINAL SCRAPER',
            label: 'ZONA TERMINAL SCRAPER',
            x: 2116, y: 804, w: 222, h: 128,
            fillStyle: 'rgba(2, 132, 199, 0.09)',
            strokeStyle: 'rgba(2, 132, 199, 0.36)',
            labelColor: 'rgba(15, 23, 42, 0.68)',
            labelX: 2124, labelY: 818
        },
        // Zona Blok Arsip Bawah Kiri
        {
            id: 'arch-zona-blok-kiri',
            name: 'LORONG ARSIP BARAT',
            label: 'LORONG ARSIP BARAT',
            x: 1736, y: 1006, w: 240, h: 150,
            fillStyle: 'rgba(148, 163, 184, 0.12)',
            strokeStyle: 'rgba(100, 116, 139, 0.28)',
            labelColor: 'rgba(15, 23, 42, 0.58)',
            labelX: 1744, labelY: 1018
        },
        // Zona Blok Arsip Bawah Kanan
        {
            id: 'arch-zona-blok-kanan',
            name: 'LORONG ARSIP TIMUR',
            label: 'LORONG ARSIP TIMUR',
            x: 2092, y: 1006, w: 240, h: 150,
            fillStyle: 'rgba(148, 163, 184, 0.12)',
            strokeStyle: 'rgba(100, 116, 139, 0.28)',
            labelColor: 'rgba(15, 23, 42, 0.58)',
            labelX: 2100, labelY: 1018
        }
    ];

    const room3CableLines = [
        // Garis lantai tipis pemisah baris back-to-back di blok bawah kiri & kanan
        { x: 1742, y: 1084, w: 228, h: 3, color: '#0284C7', glow: 'rgba(2, 132, 199, 0.22)' },
        { x: 2098, y: 1084, w: 228, h: 3, color: '#0284C7', glow: 'rgba(2, 132, 199, 0.22)' }
    ];

    // ============================================================================
    // 3. DAFTAR FURNITUR RUANG 3 (RUANG ARSIP & DATABASE)
    // ============================================================================
    const room3Furniture = [
        // --- DINDING ATAS (Mengapit Pintu Atas x: 2000..2080) & TANAMAN POJOK ---
        // Pojok kiri atas (memberi ruang lega untuk orb INTEL +50 di 1756, 764)
        { id: 'arch_pot_tl', prop: 'decor_pot', x: 1708, y: 734, w: 28, h: 38, collision: true },

        // Sisi kiri pintu atas: kombinasi database array & archive cabinet menghadap depan
        { id: 'arch_top_l1', prop: 'prop_41_database_array_front', x: 1796, y: 734, w: 62, h: 58, collision: true },
        { id: 'arch_top_l2', prop: 'prop_43_archive_cabinet_front', x: 1866, y: 734, w: 48, h: 58, collision: true },
        { id: 'arch_top_l3', prop: 'prop_41_database_array_front', x: 1922, y: 734, w: 62, h: 58, collision: true },

        // Sisi kanan pintu atas: kombinasi archive cabinet & database array menghadap depan
        { id: 'arch_top_r1', prop: 'prop_43_archive_cabinet_front', x: 2096, y: 734, w: 48, h: 58, collision: true },
        { id: 'arch_top_r2', prop: 'prop_41_database_array_front', x: 2154, y: 734, w: 62, h: 58, collision: true },
        { id: 'arch_top_r3', prop: 'prop_43_archive_cabinet_front', x: 2226, y: 734, w: 48, h: 58, collision: true },

        // Pojok kanan atas
        { id: 'arch_pot_tr', prop: 'decor_pot_02', x: 2320, y: 734, w: 28, h: 38, collision: true },

        // --- ZONA KIRI-TENGAH (Sebelah Kiri/Atas Arsiparis Dira) ---
        { id: 'arch_catalog_kiosk', prop: 'prop_44_catalog_kiosk_front', x: 1796, y: 826, w: 48, h: 64, collision: true },

        // --- ZONA KANAN-TENGAH (Meja Terminal Scraper + Kursi Operator) ---
        { id: 'arch_scraper_workstation', prop: 'prop_42_scraper_workstation_front', x: 2158, y: 826, w: 88, h: 66, collision: true },
        { id: 'arch_scraper_chair', prop: 'chair_01', x: 2187, y: 894, w: 30, h: 36, collision: true },

        // --- BLOK LORONG ARSIP TENGAH-BAWAH: BLOK KIRI (2 Baris Back-to-Back) ---
        // Baris Depan (Menghadap Depan)
        { id: 'arch_bl_f1', prop: 'prop_43_archive_cabinet_front', x: 1742, y: 1022, w: 48, h: 58, collision: true },
        { id: 'arch_bl_f2', prop: 'prop_41_database_array_front', x: 1796, y: 1022, w: 58, h: 58, collision: true },
        { id: 'arch_bl_f3', prop: 'prop_43_archive_cabinet_front', x: 1860, y: 1022, w: 48, h: 58, collision: true },
        { id: 'arch_bl_f4', prop: 'prop_41_database_array_front', x: 1914, y: 1022, w: 58, h: 58, collision: true },

        // Baris Belakang (Menghadap Belakang)
        { id: 'arch_bl_b1', prop: 'prop_45_archive_cabinet_back', x: 1742, y: 1090, w: 48, h: 58, collision: true },
        { id: 'arch_bl_b2', prop: 'prop_46_database_array_back', x: 1796, y: 1090, w: 58, h: 58, collision: true },
        { id: 'arch_bl_b3', prop: 'prop_45_archive_cabinet_back', x: 1860, y: 1090, w: 48, h: 58, collision: true },
        { id: 'arch_bl_b4', prop: 'prop_46_database_array_back', x: 1914, y: 1090, w: 58, h: 58, collision: true },

        // --- BLOK LORONG ARSIP TENGAH-BAWAH: BLOK KANAN (2 Baris Back-to-Back) ---
        // Baris Depan (Menghadap Depan)
        { id: 'arch_br_f1', prop: 'prop_41_database_array_front', x: 2098, y: 1022, w: 58, h: 58, collision: true },
        { id: 'arch_br_f2', prop: 'prop_43_archive_cabinet_front', x: 2162, y: 1022, w: 48, h: 58, collision: true },
        { id: 'arch_br_f3', prop: 'prop_41_database_array_front', x: 2216, y: 1022, w: 58, h: 58, collision: true },
        { id: 'arch_br_f4', prop: 'prop_43_archive_cabinet_front', x: 2280, y: 1022, w: 48, h: 58, collision: true },

        // Baris Belakang (Menghadap Belakang)
        { id: 'arch_br_b1', prop: 'prop_46_database_array_back', x: 2098, y: 1090, w: 58, h: 58, collision: true },
        { id: 'arch_br_b2', prop: 'prop_45_archive_cabinet_back', x: 2162, y: 1090, w: 48, h: 58, collision: true },
        { id: 'arch_br_b3', prop: 'prop_46_database_array_back', x: 2216, y: 1090, w: 58, h: 58, collision: true },
        { id: 'arch_br_b4', prop: 'prop_45_archive_cabinet_back', x: 2280, y: 1090, w: 48, h: 58, collision: true },

        // Tanaman hias pojok bawah
        { id: 'arch_pot_bl', prop: 'decor_pot_02', x: 1708, y: 1126, w: 26, h: 38, collision: true },
        { id: 'arch_pot_br', prop: 'decor_pot', x: 2330, y: 1126, w: 26, h: 38, collision: true }
    ];

    // ============================================================================
    // 4. NPC RUANG 3: Arsiparis Dira (Pengelola Data Digital) di Kiri-Tengah
    // ============================================================================
    const room3NPCs = [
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
                'Gunakan Terminal Scraper di seberang kanan ruangan untuk memindahkan potongan data ke kolom database yang tepat (Waktu, Pengirim, Nominal, Tujuan)!'
            ],
            postDialogue: 'Tabel database tersusun rapi dengan tipe data yang valid. Keycard Level 3 telah diberikan!'
        }
    ];

    // ============================================================================
    // 5. TRIGGER MISI CHAPTER 3: Menempel Langsung ke prop_42_scraper_workstation_front.png
    // ============================================================================
    const room3MissionTrigger = {
        id: 'term_3',
        name: 'Terminal Scraper',
        chapter: 3,
        roomIndex: 3,
        attachToFurniture: true,
        x: 2158, y: 826, width: 88, height: 66,
        prompt: '[E] Akses Terminal Scraper Basis Data',
        interactionRadius: 110
    };

    // ============================================================================
    // 6. OBJEK INTEL +50 (Pojok Kiri Atas Tanpa Tertutup Tanaman/Rak)
    // ============================================================================
    const room3Intel = [
        {
            id: 'intel_3',
            title: 'Skema Atribut Database',
            desc: 'Struktur penyimpanan tabel relasional: pembagian field (kolom) dan record (baris) berdasarkan tipe data yang sesuai.',
            roomIndex: 3,
            x: 1762, y: 764,
            isCollected: false
        }
    ];

    // ============================================================================
    // 7. EKSPOR KE window.GameMaps
    // ============================================================================
    window.GameMaps = window.GameMaps || {};
    window.GameMaps.room3 = {
        room: room3,
        floorZones: room3FloorZones,
        cableLines: room3CableLines,
        furniture: room3Furniture,
        npcs: room3NPCs,
        missionTrigger: room3MissionTrigger,
        intel: room3Intel
    };
})();
