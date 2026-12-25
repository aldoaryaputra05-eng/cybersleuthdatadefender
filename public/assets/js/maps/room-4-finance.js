/**
 * ==============================================================================
 * File: assets/js/maps/room-4-finance.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Konfigurasi interior modular Ruang 4 (RUANG ANALITIK KEUANGAN).
 *            Menggunakan 6 aset baru (prop_47 s.d. prop_52): 2 papan ledger di
 *            dinding atas, brankas digital kanan atas, printer dokumen + partisi
 *            di kiri Lead Analyst Sari, Workstation Matrix menempel langsung pada
 *            prop_47_matrix_workstation_front.png di kanan-tengah, serta 2 blok
 *            pulau kerja analis back-to-back dan lounge di area bawah.
 * ==============================================================================
 */

(function () {
    'use strict';

    // ============================================================================
    // 1. KONFIGURASI RUANGAN 4: RUANG ANALITIK KEUANGAN
    // ============================================================================
    const room4 = {
        id: 4,
        name: 'RUANG ANALITIK KEUANGAN',
        subtitle: 'Chapter 4: The Spreadsheet Matrix',
        x: 880, y: 700, width: 700, height: 500,
        color: '#F8FAFC',
        accent: '#0284C7',
        wallConfig: { top: 28, side: 22, bottom: 22 }
    };

    // ============================================================================
    // 2. ZONA LANTAI BERWARNA LEMBUT + GARIS PEMBATAS PULAU ANALIS
    //    Interior bersih: x: 902..1558, y: 728..1178
    //    Pintu kanan (door_3_4): x: 1580, y: 920..1000
    //    Pintu kiri (door_4_5): x: 780, y: 920..1000
    //    Lorong utama horizontal kiri-ke-kanan: y: 918..1004 bebas hambatan
    // ============================================================================
    const room4FloorZones = [
        // Zona Kiri-Tengah: Area Printer & Lead Analyst Sari
        {
            id: 'fin-zona-sari',
            name: 'ZONA AUDIT & CETAK LAPORAN',
            label: 'ZONA AUDIT LAPORAN',
            x: 988, y: 806, w: 186, h: 104,
            fillStyle: 'rgba(245, 158, 11, 0.08)',
            strokeStyle: 'rgba(245, 158, 11, 0.34)',
            labelColor: 'rgba(15, 23, 42, 0.66)',
            labelX: 1002, labelY: 820
        },
        // Zona Kanan-Tengah: Workstation Matrix (berbingkai biru-cyan lembut)
        {
            id: 'fin-zona-matrix',
            name: 'ZONA WORKSTATION MATRIX',
            label: 'ZONA WORKSTATION MATRIX',
            x: 1304, y: 806, w: 224, h: 112,
            fillStyle: 'rgba(14, 165, 233, 0.10)',
            strokeStyle: 'rgba(6, 182, 212, 0.45)',
            labelColor: 'rgba(15, 23, 42, 0.72)',
            labelX: 1314, labelY: 820
        },
        // Zona Pojok Kiri Bawah: Lounge & Dispenser
        {
            id: 'fin-zona-lounge',
            name: 'AREA ISTIRAHAT',
            label: 'AREA ISTIRAHAT',
            x: 910, y: 1044, w: 126, h: 122,
            fillStyle: 'rgba(59, 130, 246, 0.07)',
            strokeStyle: 'rgba(59, 130, 246, 0.28)',
            labelColor: 'rgba(15, 23, 42, 0.58)',
            labelX: 918, labelY: 1058
        },
        // Zona Pulau Kerja Analis 1 & 2 (Back-to-Back)
        {
            id: 'fin-zona-pulau-1',
            name: 'PULAU ANALIS A',
            label: 'PULAU ANALIS A',
            x: 1068, y: 1008, w: 182, h: 162,
            fillStyle: 'rgba(148, 163, 184, 0.11)',
            strokeStyle: 'rgba(100, 116, 139, 0.28)',
            labelColor: 'rgba(15, 23, 42, 0.58)',
            labelX: 1076, labelY: 1020
        },
        {
            id: 'fin-zona-pulau-2',
            name: 'PULAU ANALIS B',
            label: 'PULAU ANALIS B',
            x: 1308, y: 1008, w: 182, h: 162,
            fillStyle: 'rgba(148, 163, 184, 0.11)',
            strokeStyle: 'rgba(100, 116, 139, 0.28)',
            labelColor: 'rgba(15, 23, 42, 0.58)',
            labelX: 1316, labelY: 1020
        }
    ];

    const room4CableLines = [
        // Jalur kabel tipis di tengah pertemuan cubicle back-to-back
        { x: 1078, y: 1077, w: 162, h: 3, color: '#0284C7', glow: 'rgba(2, 132, 199, 0.22)' },
        { x: 1318, y: 1077, w: 162, h: 3, color: '#0284C7', glow: 'rgba(2, 132, 199, 0.22)' }
    ];

    // ============================================================================
    // 3. DAFTAR FURNITUR RUANG 4 (RUANG ANALITIK KEUANGAN)
    // ============================================================================
    const room4Furniture = [
        // --- DINDING ATAS: Tanaman Sudut, 2 Papan Grafik Ledger, & Brankas Digital ---
        // Pojok kiri atas (memberi ruang lega untuk orb INTEL +50 di 962, 764)
        { id: 'fin_pot_tl', prop: 'decor_pot', x: 910, y: 734, w: 28, h: 38, collision: true },

        // 2 Unit papan monitor grafik di sisi tengah atas
        { id: 'fin_ledger_board_1', prop: 'prop_48_ledger_wall_board_front', x: 1140, y: 734, w: 84, h: 64, collision: true },
        { id: 'fin_ledger_board_2', prop: 'prop_48_ledger_wall_board_front', x: 1236, y: 734, w: 84, h: 64, collision: true },

        // Brankas digital di sudut kanan atas + tanaman pojok kanan atas
        { id: 'fin_vault', prop: 'prop_49_financial_vault_front', x: 1456, y: 734, w: 50, h: 68, collision: true },
        { id: 'fin_pot_tr', prop: 'decor_pot_02', x: 1520, y: 734, w: 28, h: 38, collision: true },

        // --- ZONA KIRI-TENGAH (Partisi + Mesin Cetak Laporan di Kiri Lead Analyst Sari) ---
        { id: 'fin_partition_left', prop: 'partition_01', x: 994, y: 814, w: 20, h: 82, collision: true },
        { id: 'fin_printer', prop: 'prop_52_document_printer_front', x: 1024, y: 824, w: 54, h: 64, collision: true },

        // --- ZONA KANAN-TENGAH (Meja 3-Layar Workstation Matrix + Kursi Operator) ---
        { id: 'fin_matrix_workstation', prop: 'prop_47_matrix_workstation_front', x: 1364, y: 816, w: 92, h: 68, collision: true },
        { id: 'fin_matrix_chair', prop: 'chair_01', x: 1396, y: 884, w: 28, h: 32, collision: true },

        // --- AREA BAWAH KIRI: Sofa Sudut & Dispenser Air ---
        { id: 'fin_sofa_lounge', prop: 'sofa_lounge', x: 916, y: 1064, w: 68, h: 92, collision: true },
        { id: 'fin_water_dispenser', prop: 'water_dispenser_01', x: 992, y: 1094, w: 32, h: 58, collision: true },

        // --- AREA BAWAH: BLOK PULAU ANALIS 1 (Back-to-Back) ---
        // Baris Belakang (Menghadap Belakang)
        { id: 'fin_p1_back_1', prop: 'prop_51_analyst_cubicle_back', x: 1080, y: 1018, w: 74, h: 60, collision: true },
        { id: 'fin_p1_back_2', prop: 'prop_51_analyst_cubicle_back', x: 1164, y: 1018, w: 74, h: 60, collision: true },
        // Baris Depan (Menghadap Depan + Kursi prop_13)
        { id: 'fin_p1_front_1', prop: 'prop_50_analyst_cubicle_front', x: 1080, y: 1078, w: 74, h: 58, collision: true },
        { id: 'fin_p1_front_2', prop: 'prop_50_analyst_cubicle_front', x: 1164, y: 1078, w: 74, h: 58, collision: true },
        { id: 'fin_p1_chair_1', prop: 'chair_01', x: 1103, y: 1138, w: 28, h: 30, collision: true },
        { id: 'fin_p1_chair_2', prop: 'chair_01', x: 1187, y: 1138, w: 28, h: 30, collision: true },

        // --- AREA BAWAH: BLOK PULAU ANALIS 2 (Back-to-Back) ---
        // Baris Belakang (Menghadap Belakang)
        { id: 'fin_p2_back_1', prop: 'prop_51_analyst_cubicle_back', x: 1320, y: 1018, w: 74, h: 60, collision: true },
        { id: 'fin_p2_back_2', prop: 'prop_51_analyst_cubicle_back', x: 1404, y: 1018, w: 74, h: 60, collision: true },
        // Baris Depan (Menghadap Depan + Kursi prop_13)
        { id: 'fin_p2_front_1', prop: 'prop_50_analyst_cubicle_front', x: 1320, y: 1078, w: 74, h: 58, collision: true },
        { id: 'fin_p2_front_2', prop: 'prop_50_analyst_cubicle_front', x: 1404, y: 1078, w: 74, h: 58, collision: true },
        { id: 'fin_p2_chair_1', prop: 'chair_01', x: 1343, y: 1138, w: 28, h: 30, collision: true },
        { id: 'fin_p2_chair_2', prop: 'chair_01', x: 1427, y: 1138, w: 28, h: 30, collision: true },

        // Tanaman sudut kanan bawah
        { id: 'fin_pot_br', prop: 'decor_pot_02', x: 1516, y: 1126, w: 28, h: 38, collision: true }
    ];

    // ============================================================================
    // 4. NPC RUANG 4: Lead Analyst Sari (Kepala Analis Data Keuangan)
    // ============================================================================
    const room4NPCs = [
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

    // ============================================================================
    // 5. TRIGGER MISI CHAPTER 4: Menempel Langsung ke prop_47_matrix_workstation_front.png
    // ============================================================================
    const room4MissionTrigger = {
        id: 'term_4',
        name: 'Workstation Matrix',
        chapter: 4,
        roomIndex: 4,
        attachToFurniture: true,
        x: 1364, y: 816, width: 92, height: 68,
        prompt: '[E] Akses Workstation Matrix (Formula =SUM & =IF)',
        interactionRadius: 115
    };

    // ============================================================================
    // 6. OBJEK INTEL +50 (Pojok Kiri Atas Tanpa Tertutup Tanaman/Partisi)
    // ============================================================================
    const room4Intel = [
        {
            id: 'intel_4',
            title: 'Ringkasan Rumus Spreadsheet',
            desc: 'Sintaks fungsi agregasi =SUM(awal:akhir) dan fungsi logika =IF(kondisi; nilai_jika_benar; nilai_jika_salah).',
            roomIndex: 4,
            x: 962, y: 764,
            isCollected: false
        }
    ];

    // ============================================================================
    // 7. EKSPOR KE window.GameMaps
    // ============================================================================
    window.GameMaps = window.GameMaps || {};
    window.GameMaps.room4 = {
        room: room4,
        floorZones: room4FloorZones,
        cableLines: room4CableLines,
        furniture: room4Furniture,
        npcs: room4NPCs,
        missionTrigger: room4MissionTrigger,
        intel: room4Intel
    };
})();
