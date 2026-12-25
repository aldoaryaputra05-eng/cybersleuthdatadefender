/**
 * ==============================================================================
 * File: assets/js/maps/room-1-communication.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Konfigurasi interior Ruang 1 (RUANG KOMUNIKASI) modular.
 *            Berisi zona lantai, furnitur (prop_01..prop_30), NPC Analis Maya,
 *            dan koordinat trigger misi Chapter 1 (Meja Inbox prop_29_inbox_station.svg).
 * ==============================================================================
 */

(function () {
    'use strict';

    // ============================================================================
    // 1. KONFIGURASI RUANGAN 1: RUANG KOMUNIKASI
    // ============================================================================
    const room1 = {
        id: 1,
        name: 'RUANG KOMUNIKASI',
        subtitle: 'Chapter 1: The Inbox Anomaly',
        x: 880, y: 100, width: 700, height: 500,
        color: '#F8FAFC',
        accent: '#0284C7',
        wallConfig: { top: 28, side: 22, bottom: 22 }
    };

    // ============================================================================
    // 2. ZONA LANTAI BERWARNA LEMBUT + LABEL
    //    Digambar setelah grid lantai, sebelum dinding/furnitur
    //    Lorong horizontal utama (y: 315..405) dibiarkan bebas dari pintu kiri ke kanan
    // ============================================================================
    const room1FloorZones = [
        {
            id: 'comm-zona-komando',
            name: 'ZONA KOMANDO JARINGAN',
            label: 'ZONA KOMANDO JARINGAN',
            x: 990, y: 138, w: 205, h: 168,
            fillStyle: 'rgba(14, 165, 233, 0.08)',
            strokeStyle: 'rgba(14, 165, 233, 0.32)',
            labelX: 998, labelY: 152
        },
        {
            id: 'comm-stasiun-inbox',
            name: 'STASIUN INBOX',
            label: 'STASIUN INBOX',
            x: 1235, y: 138, w: 250, h: 168,
            fillStyle: 'rgba(6, 182, 212, 0.09)',
            strokeStyle: 'rgba(6, 182, 212, 0.35)',
            labelX: 1243, labelY: 152
        },
        {
            id: 'comm-lounge-briefing',
            name: 'LOUNGE & BRIEFING',
            label: 'LOUNGE & BRIEFING',
            x: 914, y: 422, w: 248, h: 144,
            fillStyle: 'rgba(59, 130, 246, 0.08)',
            strokeStyle: 'rgba(59, 130, 246, 0.32)',
            labelX: 922, labelY: 436
        },
        {
            id: 'comm-analisis-email',
            name: 'ANALISIS EMAIL',
            label: 'ANALISIS EMAIL',
            x: 1200, y: 422, w: 300, h: 144,
            fillStyle: 'rgba(16, 185, 129, 0.08)',
            strokeStyle: 'rgba(16, 185, 129, 0.32)',
            labelX: 1208, labelY: 436
        }
    ];

    // ============================================================================
    // 3. DAFTAR FURNITUR RUANG 1 (RUANG KOMUNIKASI)
    //    Interior bersih: x: 902..1558, y: 128..578
    //    Lorong utama pintu kiri (880,320..400) -> pintu kanan (1580,320..400) lega
    // ============================================================================
    const room1Furniture = [
        // --- Deretan Dinding Atas (Kiri ke Kanan) ---
        // Pojok kiri atas (memberi ruang lega untuk INTEL +50 di 960, 160)
        { id: 'comm_pot_tl', prop: 'decor_pot', x: 912, y: 134, w: 28, h: 40, collision: true },
        // 2 Monitor Dinding (prop_02.png) di dinding atas
        { id: 'comm_monitor_top_1', prop: 'monitor_wall_01', x: 1004, y: 156, w: 78, h: 32, collision: true },
        { id: 'comm_monitor_top_2', prop: 'monitor_wall_01', x: 1090, y: 156, w: 78, h: 32, collision: true },
        // Dashboard Sinyal (prop_26.png)
        { id: 'comm_signal_dash', prop: 'monitor_wall_04', x: 1246, y: 156, w: 48, h: 44, collision: true },
        // Rak Server 4-Kolom (prop_22.png) & Network Switch (prop_30_network_switch.svg)
        { id: 'comm_server_rack_4col', prop: 'server_rack_04', x: 1354, y: 134, w: 66, h: 52, collision: true },
        { id: 'comm_network_switch', prop: 'network_switch', x: 1428, y: 134, w: 46, h: 58, collision: true },
        // Pojok kanan atas
        { id: 'comm_pot_tr', prop: 'decor_pot_02', x: 1516, y: 134, w: 28, h: 40, collision: true },

        // --- Area Analis Maya (Kiri-Tengah) ---
        { id: 'comm_command_desk', prop: 'command_desk', x: 1054, y: 204, w: 126, h: 56, collision: true },
        { id: 'comm_command_chair', prop: 'chair_01', x: 1102, y: 264, w: 30, h: 38, collision: true },

        // --- Kursi Operator di depan Meja Inbox (term_1 berada di 1312, 202) ---
        { id: 'comm_inbox_chair', prop: 'chair_01', x: 1343, y: 274, w: 30, h: 36, collision: true },

        // --- Area Bawah Kiri: Lounge & Briefing ---
        { id: 'comm_sofa_lounge', prop: 'sofa_lounge', x: 922, y: 452, w: 72, h: 96, collision: true },
        { id: 'comm_water_dispenser', prop: 'water_dispenser_01', x: 1004, y: 486, w: 32, h: 60, collision: true },
        { id: 'comm_briefing_board', prop: 'whiteboard_presentasi', x: 1060, y: 454, w: 60, h: 56, collision: true },

        // --- Partisi Pemisah Zona Bawah ---
        { id: 'comm_partition_left', prop: 'partition_01', x: 1166, y: 446, w: 20, h: 86, collision: true },

        // --- Area Bawah Kanan: 2 Set Workstation Ganda + Kursi ---
        // Set Workstation 1
        { id: 'comm_work_desk_1', prop: 'desk_double', x: 1228, y: 442, w: 58, h: 72, collision: true },
        { id: 'comm_work_chair_1a', prop: 'chair_01', x: 1226, y: 518, w: 26, h: 36, collision: true },
        { id: 'comm_work_chair_1b', prop: 'chair_02', x: 1260, y: 518, w: 26, h: 36, collision: true },

        // Set Workstation 2
        { id: 'comm_work_desk_2', prop: 'desk_double', x: 1364, y: 442, w: 58, h: 72, collision: true },
        { id: 'comm_work_chair_2a', prop: 'chair_01', x: 1362, y: 518, w: 26, h: 36, collision: true },
        { id: 'comm_work_chair_2b', prop: 'chair_02', x: 1396, y: 518, w: 26, h: 36, collision: true },

        // Partisi kanan & Tanaman hias pojok kanan bawah
        { id: 'comm_partition_right', prop: 'partition_02', x: 1470, y: 446, w: 20, h: 86, collision: true },
        { id: 'comm_pot_br', prop: 'decor_pot_03', x: 1514, y: 516, w: 28, h: 42, collision: true }
    ];

    // ============================================================================
    // 4. NPC RUANG 1: Analis Maya
    // ============================================================================
    const room1NPCs = [
        {
            id: 'npc_maya',
            name: 'Analis Maya',
            role: 'Kepala Divisi Jaringan',
            roomIndex: 1,
            x: 1014, y: 248,
            color: '#06B6D4',
            dialogues: [
                'Halo Agen! Kita mendeteksi puluhan email mencurigakan yang masuk ke server.',
                'Pelaku menggunakan taktik rekayasa sosial (phishing) seperti hadiah diamond game palsu dan link beasiswa palsu.',
                'Bantu saya menyortir kotak masuk di Meja Inbox sebelah kanan. Temukan file log asli untuk mendapatkan Keycard Level 1!'
            ],
            postDialogue: 'Kerja bagus! File log server berhasil diamankan dan Keycard Level 1 telah aktif.'
        }
    ];

    // ============================================================================
    // 5. TRIGGER MISI CHAPTER 1: Meja Inbox (prop_29_inbox_station.svg)
    // ============================================================================
    const room1MissionTrigger = {
        id: 'term_1',
        name: 'Meja Inbox (Email Sorter)',
        chapter: 1,
        roomIndex: 1,
        prop: 'inbox_station',
        x: 1312, y: 202, width: 92, height: 70,
        prompt: '[E] Akses Meja Inbox (Sortir Email Phishing)',
        interactionRadius: 115
    };

    // ============================================================================
    // 6. OBJEK INTEL +50 (Pojok Kiri Atas)
    // ============================================================================
    const room1Intel = [
        {
            id: 'intel_1',
            title: 'Daftar Domain Phishing',
            desc: 'Catatan alamat email penipu: waspadai domain palsu seperti @gmai1-support.com atau tautan login tidak resmi.',
            roomIndex: 1,
            x: 960, y: 160,
            isCollected: false
        }
    ];

    // ============================================================================
    // 7. EKSPOR KE window.GameMaps
    // ============================================================================
    window.GameMaps = window.GameMaps || {};
    window.GameMaps.room1 = {
        room: room1,
        floorZones: room1FloorZones,
        furniture: room1Furniture,
        npcs: room1NPCs,
        missionTrigger: room1MissionTrigger,
        intel: room1Intel
    };
})();
