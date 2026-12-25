/**
 * ==============================================================================
 * File: assets/js/maps/room-0-lobby.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Konfigurasi interior Ruang 0 (LOBBY & SECURITY GATE) modular.
 *            Berisi zona lantai, furnitur (prop_01 s.d. prop_28), NPC Officer Raka,
 *            dan koordinat trigger misi pertama (meja komando prop_11.png).
 * ==============================================================================
 */

(function () {
    'use strict';

    // ============================================================================
    // 1. KONFIGURASI RUANGAN 0: LOBBY & SECURITY GATE
    // ============================================================================
    const room0 = {
        id: 0,
        name: 'LOBBY & SECURITY GATE',
        subtitle: 'Prologue: Akses Masuk & 2FA',
        x: 80, y: 100, width: 700, height: 500,
        color: '#F8FAFC',
        accent: '#0284C7',
        wallConfig: { top: 40, side: 40, bottom: 40 }
    };

    // ============================================================================
    // 2. ZONA LANTAI BERWARNA LEMUT + LABEL (digambar setelah grid, sebelum furnitur)
    // ============================================================================
    const room0FloorZones = [
        {
            id: 'zona-server',
            name: 'Zona Server',
            label: null,
            x: 520, y: 140, w: 180, h: 140,
            fillStyle: 'rgba(148, 163, 184, 0.16)',
            strokeStyle: 'rgba(148, 163, 184, 0.4)'
        },
        {
            id: 'zona-tunggu',
            name: 'AREA TUNGGU',
            label: 'AREA TUNGGU',
            x: 100, y: 280, w: 160, h: 140,
            fillStyle: 'rgba(59, 130, 246, 0.08)',
            strokeStyle: 'rgba(59, 130, 246, 0.35)',
            labelX: 106, labelY: 294
        },
        {
            id: 'pos-kerja-staf',
            name: 'POS KERJA STAF',
            label: 'POS KERJA STAF',
            x: 260, y: 400, w: 300, h: 140,
            fillStyle: 'rgba(6, 182, 212, 0.08)',
            strokeStyle: 'rgba(6, 182, 212, 0.35)',
            labelX: 266, labelY: 414
        },
        {
            id: 'sudut-teknis',
            name: 'SUDUT TEKNIS',
            label: 'SUDUT TEKNIS',
            x: 580, y: 420, w: 160, h: 140,
            fillStyle: 'rgba(245, 158, 11, 0.12)',
            strokeStyle: 'rgba(245, 158, 11, 0.35)',
            labelX: 586, labelY: 434
        }
    ];

    // ============================================================================
    // 3. DAFTAR FURNITUR RUANG 0 (prop_01 s.d. prop_28)
    // ============================================================================
    const room0Furniture = [
        // --- Deretan Dinding Atas (Kiri ke Kanan) ---
        { id: 'lobby_pot_tl', prop: 'decor_pot', x: 122, y: 143, w: 26, h: 36, collision: true },
        { id: 'lobby_partition_top_left', prop: 'partition_01', x: 148, y: 140, w: 22, h: 80, collision: true },
        { id: 'lobby_monitor_top_1', prop: 'monitor_wall_01', x: 172, y: 145, w: 92, h: 34, collision: true },
        { id: 'lobby_monitor_top_2', prop: 'monitor_wall_01', x: 270, y: 145, w: 92, h: 34, collision: true },
        { id: 'lobby_monitor_top_3', prop: 'monitor_wall_01', x: 368, y: 145, w: 92, h: 34, collision: true },
        { id: 'lobby_partition_top_mid', prop: 'partition_02', x: 466, y: 140, w: 20, h: 80, collision: true },
        { id: 'lobby_rack_panel', prop: 'server_rack_02', x: 486, y: 145, w: 46, h: 82, collision: true },
        { id: 'lobby_rack_server_4col', prop: 'server_rack_04', x: 540, y: 145, w: 62, h: 72, collision: true },
        { id: 'lobby_server_tower', prop: 'server_rack_01', x: 610, y: 145, w: 38, h: 80, collision: true },
        { id: 'lobby_pot_tr_1', prop: 'decor_pot_02', x: 678, y: 145, w: 28, h: 40, collision: true },
        { id: 'lobby_pot_tr_2', prop: 'decor_pot_04', x: 710, y: 145, w: 28, h: 40, collision: true },

        // --- Area Komando & Keamanan (Tengah Atas) ---
        { id: 'command_desk_main', prop: 'command_desk', x: 260, y: 218, w: 152, h: 62, collision: true },
        { id: 'command_chair', prop: 'chair_01', x: 340, y: 288, w: 32, h: 44, collision: true },
        { id: 'hologram_console', prop: 'monitor_wall_02', x: 486, y: 182, w: 140, h: 70, collision: true },
        { id: 'hologram_chair', prop: 'chair_01', x: 542, y: 252, w: 32, h: 44, collision: true },

        // --- Area Gerbang Kanan & Terminal Registrasi 2FA ---
        { id: 'lobby_locker_top', prop: 'locker_arsip', x: 724, y: 162, w: 34, h: 72, collision: true },
        { id: 'lobby_kiosk_top', prop: 'server_rack_03', x: 630, y: 245, w: 38, h: 70, collision: true },
        { id: 'lobby_kiosk_bottom', prop: 'server_rack_03', x: 730, y: 445, w: 38, h: 70, collision: true },

        // --- Area Kiri Tengah & Pojok Kiri Bawah ---
        { id: 'lobby_whiteboard_wait', prop: 'whiteboard_presentasi', x: 105, y: 295, w: 56, h: 54, collision: true },
        { id: 'sofa_lounge_left', prop: 'sofa_lounge', x: 130, y: 400, w: 82, h: 102, collision: true },
        { id: 'water_dispenser_left', prop: 'water_dispenser_01', x: 218, y: 442, w: 34, h: 60, collision: true },

        // --- Area Tengah Bawah (POS KERJA STAF) ---
        { id: 'staff_desk_1', prop: 'desk_double', x: 260, y: 410, w: 62, h: 92, collision: true },
        { id: 'staff_desk_2', prop: 'desk_double', x: 370, y: 410, w: 62, h: 92, collision: true },
        { id: 'staff_desk_3', prop: 'desk_double', x: 480, y: 410, w: 62, h: 92, collision: true },
        { id: 'staff_chair_1a', prop: 'chair_01', x: 262, y: 472, w: 30, h: 40, collision: true },
        { id: 'staff_chair_1b', prop: 'chair_01', x: 294, y: 472, w: 30, h: 40, collision: true },
        { id: 'staff_chair_2a', prop: 'chair_01', x: 372, y: 472, w: 30, h: 40, collision: true },
        { id: 'staff_chair_2b', prop: 'chair_01', x: 404, y: 472, w: 30, h: 40, collision: true },
        { id: 'staff_chair_3a', prop: 'chair_01', x: 482, y: 472, w: 30, h: 40, collision: true },
        { id: 'staff_chair_3b', prop: 'chair_01', x: 514, y: 472, w: 30, h: 40, collision: true },
        { id: 'staff_pot_right', prop: 'decor_pot_05', x: 562, y: 460, w: 28, h: 40, collision: true },

        // --- Pojok Kanan Bawah (SUDUT TEKNIS) ---
        { id: 'tech_cabinet', prop: 'server_rack_06', x: 590, y: 422, w: 32, h: 48, collision: true },
        { id: 'tech_round_chair', prop: 'chair_03', x: 594, y: 480, w: 30, h: 36, collision: true },
        { id: 'tech_monitor_top', prop: 'monitor_wall_04', x: 646, y: 430, w: 40, h: 52, collision: true },
        { id: 'tech_monitor_bottom', prop: 'monitor_wall_04', x: 646, y: 490, w: 40, h: 52, collision: true },
        { id: 'tech_small_device', prop: 'terminal_kecil', x: 692, y: 460, w: 24, h: 24, collision: true },
        { id: 'tech_chair_left_1', prop: 'chair_02', x: 708, y: 452, w: 32, h: 36, collision: true },
        { id: 'tech_chair_left_2', prop: 'chair_02', x: 708, y: 502, w: 32, h: 36, collision: true },
        { id: 'tech_pot_right', prop: 'decor_pot_03', x: 744, y: 462, w: 26, h: 38, collision: true }
    ];

    // ============================================================================
    // 4. NPC RUANG 0: Officer Raka
    // ============================================================================
    const room0NPCs = [
        {
            id: 'npc_raka',
            name: 'Officer Raka',
            role: 'Penjaga Gerbang',
            roomIndex: 0,
            x: 230, y: 248,
            color: '#0284C7',
            dialogues: [
                'Selamat datang di Markas Intelijen Siber (Cyber HQ)! Saya Officer Raka.',
                'Sebelum Anda diizinkan masuk ke Ruang Komunikasi, aktifkan ID Card dan verifikasi 2FA di Terminal Registrasi di meja komputer sebelah kanan!',
                'Gunakan kata sandi yang kuat agar firewall markas tidak memblokir akses Anda.'
            ],
            postDialogue: 'ID Card Anda sudah aktif. Silakan lewati gerbang menuju Ruang Komunikasi!'
        }
    ];

    // ============================================================================
    // 5. TRIGGER MISI PERTAMA: Meja Komputer Komando (prop_11.png)
    // ============================================================================
    const room0MissionTrigger = {
        id: 'term_0',
        name: 'Orientasi & Registrasi Agen',
        chapter: 0,
        roomIndex: 0,
        // Koordinat menempel di meja komando melengkung (prop_11.png)
        x: 260, y: 218, width: 152, height: 62,
        prompt: '[E] Orientasi & Registrasi Agen',
        interactionRadius: 95
    };

    // ============================================================================
    // 6. OBJEK INTEL +50 (Pojok Kiri Atas)
    // ============================================================================
    const room0Intel = [
        {
            id: 'intel_0',
            title: 'Dokumen Protokol Keamanan',
            desc: 'Panduan standar pembuatan kata sandi kuat minimal 8 karakter dan prinsip verifikasi 2FA.',
            roomIndex: 0,
            x: 200, y: 200,
            isCollected: false
        }
    ];

    // ============================================================================
    // 7. EKSPOR KE window.GameMaps
    // ============================================================================
    window.GameMaps = window.GameMaps || {};
    window.GameMaps.room0 = {
        room: room0,
        floorZones: room0FloorZones,
        furniture: room0Furniture,
        npcs: room0NPCs,
        missionTrigger: room0MissionTrigger,
        intel: room0Intel
    };

})();