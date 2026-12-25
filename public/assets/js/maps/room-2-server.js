/**
 * ==============================================================================
 * File: assets/js/maps/room-2-server.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Konfigurasi interior modular Ruang 2 (RUANG SERVER & KRIPTO).
 *            Menggunakan 10 aset server/kripto baru (prop_31 s.d. prop_40),
 *            susunan barisan back-to-back dengan divider kabel cyan, NPC Spesialis
 *            Bima, serta trigger misi Chapter 2 menempel langsung pada
 *            prop_32_decryption_console_front.png.
 * ==============================================================================
 */

(function () {
    'use strict';

    // ============================================================================
    // 1. KONFIGURASI RUANGAN 2: RUANG SERVER & KRIPTO
    // ============================================================================
    const room2 = {
        id: 2,
        name: 'RUANG SERVER & KRIPTO',
        subtitle: 'Chapter 2: Ciphered Secrets',
        x: 1680, y: 100, width: 700, height: 500,
        color: '#0F172A',
        accent: '#38BDF8',
        wallConfig: { top: 28, side: 22, bottom: 22 }
    };

    // ============================================================================
    // 2. ZONA LANTAI & GARIS JALUR KABEL LANTAI CYAN
    //    Interior bersih: x: 1702..2358, y: 128..578
    //    Lorong utama horizontal: y: 266..412
    //    Lorong vertikal tengah menuju door_2_3 (2000..2080, 600): x: 1974..2098
    // ============================================================================
    const room2FloorZones = [
        // Zona atas rak server back-to-back
        {
            id: 'srv-zona-mainframe-atas',
            name: 'CLUSTER MAINFRAME ATAS',
            label: 'CLUSTER MAINFRAME',
            x: 1748, y: 130, w: 564, h: 132,
            fillStyle: 'rgba(56, 189, 248, 0.05)',
            strokeStyle: 'rgba(56, 189, 248, 0.24)',
            labelColor: 'rgba(125, 211, 252, 0.72)',
            labelX: 1756, labelY: 142
        },
        // Zona kanan tengah khusus Konsol Dekripsi + Diagnostic Cart
        {
            id: 'srv-zona-konsol-dekripsi',
            name: 'KONSOL DEKRIPSI',
            label: 'ZONA KONSOL DEKRIPSI',
            x: 2118, y: 274, w: 218, h: 120,
            fillStyle: 'rgba(6, 182, 212, 0.14)',
            strokeStyle: 'rgba(56, 189, 248, 0.52)',
            labelColor: 'rgba(103, 232, 249, 0.92)',
            labelX: 2128, labelY: 290
        },
        // Zona blok server bawah kiri
        {
            id: 'srv-zona-blok-kiri',
            name: 'BLOK NODE KIRI',
            label: 'NODE KRIPTO KIRI',
            x: 1716, y: 416, w: 258, h: 146,
            fillStyle: 'rgba(56, 189, 248, 0.05)',
            strokeStyle: 'rgba(56, 189, 248, 0.22)',
            labelColor: 'rgba(125, 211, 252, 0.68)',
            labelX: 1724, labelY: 428
        },
        // Zona blok server bawah kanan
        {
            id: 'srv-zona-blok-kanan',
            name: 'BLOK NODE KANAN',
            label: 'NODE KRIPTO KANAN',
            x: 2102, y: 416, w: 250, h: 146,
            fillStyle: 'rgba(56, 189, 248, 0.05)',
            strokeStyle: 'rgba(56, 189, 248, 0.22)',
            labelColor: 'rgba(125, 211, 252, 0.68)',
            labelX: 2110, labelY: 428
        }
    ];

    // Garis jalur kabel lantai tipis cyan (divider antar baris server back-to-back)
    const room2CableLines = [
        // Divider horizontal tipis cyan di antara Baris 1 & Baris 2 atas
        { x: 1756, y: 196, w: 548, h: 4, color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.45)' },
        // Divider horizontal tipis cyan di blok bawah kiri & kanan
        { x: 1722, y: 489, w: 246, h: 3, color: '#06B6D4', glow: 'rgba(6, 182, 212, 0.4)' },
        { x: 2106, y: 489, w: 242, h: 3, color: '#06B6D4', glow: 'rgba(6, 182, 212, 0.4)' }
    ];

    // ============================================================================
    // 3. DAFTAR FURNITUR RUANG 2 (RUANG SERVER & KRIPTO)
    // ============================================================================
    const room2Furniture = [
        // --- BAGIAN ATAS: BARIS 1 (Paling Atas, Menghadap Depan - 8 Unit, kiri ke kanan) ---
        { id: 'srv_top_r1_1', prop: 'prop_31_mainframe_front', x: 1763, y: 136, w: 72, h: 58, collision: true },
        { id: 'srv_top_r1_2', prop: 'prop_35_fiber_switch_front', x: 1845, y: 136, w: 52, h: 58, collision: true },
        { id: 'srv_top_r1_3', prop: 'prop_34_firewall_tower_front', x: 1907, y: 136, w: 56, h: 58, collision: true },
        { id: 'srv_top_r1_4', prop: 'prop_33_cryo_cooling_front', x: 1973, y: 136, w: 52, h: 58, collision: true },
        { id: 'srv_top_r1_5', prop: 'prop_31_mainframe_front', x: 2035, y: 136, w: 72, h: 58, collision: true },
        { id: 'srv_top_r1_6', prop: 'prop_35_fiber_switch_front', x: 2117, y: 136, w: 52, h: 58, collision: true },
        { id: 'srv_top_r1_7', prop: 'prop_34_firewall_tower_front', x: 2179, y: 136, w: 56, h: 58, collision: true },
        { id: 'srv_top_r1_8', prop: 'prop_33_cryo_cooling_front', x: 2245, y: 136, w: 52, h: 58, collision: true },

        // --- BAGIAN ATAS: BARIS 2 (Back-to-Back, Menghadap Belakang - 9 Unit, kiri ke kanan) ---
        { id: 'srv_top_r2_1', prop: 'prop_37_mainframe_back', x: 1762, y: 202, w: 64, h: 58, collision: true },
        { id: 'srv_top_r2_2', prop: 'prop_40_firewall_back', x: 1836, y: 202, w: 42, h: 58, collision: true },
        { id: 'srv_top_r2_3', prop: 'prop_39_cryo_cooling_back', x: 1888, y: 202, w: 46, h: 58, collision: true },
        { id: 'srv_top_r2_4', prop: 'prop_37_mainframe_back', x: 1944, y: 202, w: 64, h: 58, collision: true },
        { id: 'srv_top_r2_5', prop: 'prop_40_firewall_back', x: 2018, y: 202, w: 42, h: 58, collision: true },
        { id: 'srv_top_r2_6', prop: 'prop_39_cryo_cooling_back', x: 2070, y: 202, w: 46, h: 58, collision: true },
        { id: 'srv_top_r2_7', prop: 'prop_37_mainframe_back', x: 2126, y: 202, w: 64, h: 58, collision: true },
        { id: 'srv_top_r2_8', prop: 'prop_39_cryo_cooling_back', x: 2200, y: 202, w: 46, h: 58, collision: true },
        { id: 'srv_top_r2_9', prop: 'prop_40_firewall_back', x: 2256, y: 202, w: 42, h: 58, collision: true },

        // --- BAGIAN KANAN TENGAH: KONSOL DEKRIPSI + DIAGNOSTIC CART ---
        { id: 'srv_decryption_console', prop: 'prop_32_decryption_console_front', x: 2142, y: 300, w: 86, h: 66, collision: true },
        { id: 'srv_diagnostic_cart', prop: 'prop_36_diagnostic_cart_front', x: 2240, y: 300, w: 54, h: 66, collision: true },

        // --- BLOK BAWAH KIRI: BARIS ATAS (Menghadap Depan - 4 Unit, kiri ke kanan) ---
        { id: 'srv_bl_r1_1', prop: 'prop_35_fiber_switch_front', x: 1726, y: 426, w: 52, h: 60, collision: true },
        { id: 'srv_bl_r1_2', prop: 'prop_34_firewall_tower_front', x: 1788, y: 426, w: 56, h: 60, collision: true },
        { id: 'srv_bl_r1_3', prop: 'prop_33_cryo_cooling_front', x: 1854, y: 426, w: 52, h: 60, collision: true },
        { id: 'srv_bl_r1_4', prop: 'prop_35_fiber_switch_front', x: 1916, y: 426, w: 52, h: 60, collision: true },

        // --- BLOK BAWAH KIRI: BARIS BAWAH (Menghadap Belakang - 4 Unit, kiri ke kanan) ---
        { id: 'srv_bl_r2_1', prop: 'prop_37_mainframe_back', x: 1726, y: 494, w: 60, h: 60, collision: true },
        { id: 'srv_bl_r2_2', prop: 'prop_40_firewall_back', x: 1796, y: 494, w: 42, h: 60, collision: true },
        { id: 'srv_bl_r2_3', prop: 'prop_39_cryo_cooling_back', x: 1848, y: 494, w: 48, h: 60, collision: true },
        { id: 'srv_bl_r2_4', prop: 'prop_38_decryption_console_back', x: 1906, y: 494, w: 60, h: 60, collision: true },

        // --- BLOK BAWAH KANAN: BARIS ATAS (Menghadap Depan - 4 Unit, kiri ke kanan) ---
        { id: 'srv_br_r1_1', prop: 'prop_34_firewall_tower_front', x: 2108, y: 426, w: 56, h: 60, collision: true },
        { id: 'srv_br_r1_2', prop: 'prop_35_fiber_switch_front', x: 2172, y: 426, w: 52, h: 60, collision: true },
        { id: 'srv_br_r1_3', prop: 'prop_33_cryo_cooling_front', x: 2232, y: 426, w: 52, h: 60, collision: true },
        { id: 'srv_br_r1_4', prop: 'prop_34_firewall_tower_front', x: 2292, y: 426, w: 56, h: 60, collision: true },

        // --- BLOK BAWAH KANAN: BARIS BAWAH (Menghadap Belakang - 4 Unit, kiri ke kanan) ---
        { id: 'srv_br_r2_1', prop: 'prop_38_decryption_console_back', x: 2108, y: 494, w: 60, h: 60, collision: true },
        { id: 'srv_br_r2_2', prop: 'prop_39_cryo_cooling_back', x: 2178, y: 494, w: 48, h: 60, collision: true },
        { id: 'srv_br_r2_3', prop: 'prop_40_firewall_back', x: 2236, y: 494, w: 42, h: 60, collision: true },
        { id: 'srv_br_r2_4', prop: 'prop_37_mainframe_back', x: 2288, y: 494, w: 60, h: 60, collision: true }
    ];

    // ============================================================================
    // 4. NPC RUANG 2: Spesialis Bima (Teknisi Keamanan Kripto) di Kiri-Tengah Lorong
    // ============================================================================
    const room2NPCs = [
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

    // ============================================================================
    // 5. TRIGGER MISI CHAPTER 2: Menempel Langsung ke prop_32_decryption_console_front.png
    // ============================================================================
    const room2MissionTrigger = {
        id: 'term_2',
        name: 'Konsol Dekripsi',
        chapter: 2,
        roomIndex: 2,
        attachToFurniture: true,
        x: 2142, y: 300, width: 86, height: 66,
        prompt: '[E] Akses Konsol Dekripsi',
        interactionRadius: 100
    };

    // ============================================================================
    // 6. OBJEK INTEL +50 (Lorong Akses Kiri Atas, Jelas & Mudah Diambil)
    // ============================================================================
    const room2Intel = [
        {
            id: 'intel_2',
            title: 'Tabel Sandi Caesar Cipher',
            desc: 'Prinsip kriptografi substitusi: setiap huruf alfabet digeser secara konstan (pergeseran kunci 3 langkah).',
            roomIndex: 2,
            x: 1732, y: 172,
            isCollected: false
        }
    ];

    // ============================================================================
    // 7. EKSPOR KE window.GameMaps
    // ============================================================================
    window.GameMaps = window.GameMaps || {};
    window.GameMaps.room2 = {
        room: room2,
        floorZones: room2FloorZones,
        cableLines: room2CableLines,
        furniture: room2Furniture,
        npcs: room2NPCs,
        missionTrigger: room2MissionTrigger,
        intel: room2Intel
    };
})();
