/**
 * ==============================================================================
 * File: asset-config.js
 * Proyek: Cyber Sleuth: Data Defender
 * Deskripsi: Konfigurasi terpusat path aset 2D (PNG transparan) untuk furnitur,
 *            properti ruangan, dan ikon UI. Mengganti hardcode path berulang.
 * ==============================================================================
 */

// =============================================================================
// PROPS FURNITURE & RUANGAN (public/images/props/)
// 28 file prop: prop_01.png s.d. prop_28.png
// =============================================================================
const Props = {
  // Tanaman hias pot
  decor_pot: '/images/props/prop_01.png',
  decor_pot_02: '/images/props/prop_07.png',
  decor_pot_03: '/images/props/prop_08.png',
  decor_pot_04: '/images/props/prop_09.png',
  decor_pot_05: '/images/props/prop_28.png',

  // Layar monitor dinding / dashboard hologram
  monitor_wall_01: '/images/props/prop_02.png',
  monitor_wall_02: '/images/props/prop_05.png',
  monitor_wall_03: '/images/props/prop_17.png',
  monitor_wall_04: '/images/props/prop_26.png',

  // Rak server / kabinet komputer / mesin terminal berdiri
  server_rack_01: '/images/props/prop_03.png',
  server_rack_02: '/images/props/prop_04.png',
  server_rack_03: '/images/props/prop_15.png',
  server_rack_04: '/images/props/prop_22.png',
  server_rack_05: '/images/props/prop_23.png',
  server_rack_06: '/images/props/prop_27.png',

  // Dispenser air kantor
  water_dispenser_01: '/images/props/prop_06.png',
  water_dispenser_02: '/images/props/prop_16.png',

  // Partisi / rak memanjang vertikal
  partition_01: '/images/props/prop_10.png',
  partition_02: '/images/props/prop_14.png',

  // Meja kontrol utama / command desk melengkung dengan multi-monitor
  command_desk: '/images/props/prop_11.png',

  // Meja kerja ganda dengan monitor & tanaman
  desk_double: '/images/props/prop_12.png',

  // Kursi kerja / kursi kantor
  chair_01: '/images/props/prop_13.png',
  chair_02: '/images/props/prop_18.png',
  chair_03: '/images/props/prop_25.png',

  // Sofa sudut L (lounge / ruang tunggu)
  sofa_lounge: '/images/props/prop_19.png',

  // Papan tulis / whiteboard presentasi dengan tanaman
  whiteboard_presentasi: '/images/props/prop_20.png',

  // Lemari arsip / loker
  locker_arsip: '/images/props/prop_21.png',

  // Terminal kecil / konsol meja
  terminal_kecil: '/images/props/prop_24.png',

  // Stasiun Inbox & Network Switch (Ruang Komunikasi)
  inbox_station: '/images/props/prop_29_inbox_station.svg',
  network_switch: '/images/props/prop_30_network_switch.svg',

  // Ruang Server & Kripto (Room 2 - prop_31 s.d. prop_40)
  prop_31_mainframe_front: '/images/props/prop_31_mainframe_front.png',
  prop_32_decryption_console_front: '/images/props/prop_32_decryption_console_front.png',
  prop_33_cryo_cooling_front: '/images/props/prop_33_cryo_cooling_front.png',
  prop_34_firewall_tower_front: '/images/props/prop_34_firewall_tower_front.png',
  prop_35_fiber_switch_front: '/images/props/prop_35_fiber_switch_front.png',
  prop_36_diagnostic_cart_front: '/images/props/prop_36_diagnostic_cart_front.png',
  prop_37_mainframe_back: '/images/props/prop_37_mainframe_back.png',
  prop_38_decryption_console_back: '/images/props/prop_38_decryption_console_back.png',
  prop_39_cryo_cooling_back: '/images/props/prop_39_cryo_cooling_back.png',
  prop_40_firewall_back: '/images/props/prop_40_firewall_back.png',

  // Ruang Arsip & Database (Room 3 - prop_41 s.d. prop_46)
  prop_41_database_array_front: '/images/props/prop_41_database_array_front.png',
  prop_42_scraper_workstation_front: '/images/props/prop_42_scraper_workstation_front.png',
  prop_43_archive_cabinet_front: '/images/props/prop_43_archive_cabinet_front.png',
  prop_44_catalog_kiosk_front: '/images/props/prop_44_catalog_kiosk_front.png',
  prop_45_archive_cabinet_back: '/images/props/prop_45_archive_cabinet_back.png',
  prop_46_database_array_back: '/images/props/prop_46_database_array_back.png',

  // Ruang Analitik Keuangan (Room 4 - prop_47 s.d. prop_52)
  prop_47_matrix_workstation_front: '/images/props/prop_47_matrix_workstation_front.png',
  prop_48_ledger_wall_board_front: '/images/props/prop_48_ledger_wall_board_front.png',
  prop_49_financial_vault_front: '/images/props/prop_49_financial_vault_front.png',
  prop_50_analyst_cubicle_front: '/images/props/prop_50_analyst_cubicle_front.png',
  prop_51_analyst_cubicle_back: '/images/props/prop_51_analyst_cubicle_back.png',
  prop_52_document_printer_front: '/images/props/prop_52_document_printer_front.png',

  // Ruang Komando Utama (Room 5 / Boss Stage - prop_53 s.d. prop_58)
  prop_53_hologram_command_table_front: '/images/props/prop_53_hologram_command_table_front.png',
  prop_54_threat_map_wall_screen_front: '/images/props/prop_54_threat_map_wall_screen_front.png',
  prop_55_director_executive_desk_front: '/images/props/prop_55_director_executive_desk_front.png',
  prop_56_tactical_operator_console_front: '/images/props/prop_56_tactical_operator_console_front.png',
  prop_57_tactical_operator_console_back: '/images/props/prop_57_tactical_operator_console_back.png',
  prop_58_security_scanner_pillar_front: '/images/props/prop_58_security_scanner_pillar_front.png',
};

// =============================================================================
// UI ICONS (public/images/ui/)
// =============================================================================
const UI_icons = {
  // Quest/Exclamation Bubble
  quest_exclamation: '/images/ui/01_quest_exclamation_bubble.png',

  // Intel Folder Search
  intel_folder: '/images/ui/02_intel_folder_search.png',

  // Keycard Level 1
  keycard_lv1: '/images/ui/03_keycard_lv1.png',

  // Keycard Level 2
  keycard_lv2: '/images/ui/04_keycard_lv2.png',

  // Keycard Level 3
  keycard_lv3: '/images/ui/05_keycard_lv3.png',

  // Padlock Unlocked (green top)
  padlock_unlocked_top: '/images/ui/06_padlock_unlocked_green_top.png',

  // Padlock Locked (red top)
  padlock_locked_top: '/images/ui/07_padlock_locked_red_top.png',

  // Padlock Unlocked (green bottom) - added
  padlock_unlocked_bottom: '/images/ui/08_padlock_unlocked_green_bottom.png',

  // Padlock Locked (red bottom) - added
  padlock_locked_bottom: '/images/ui/09_padlock_locked_red_bottom.png',

  // Audio Mute Icon
  audio_mute: '/images/ui/10_icon_audio_mute.png',

  // Pause Icon
  pause: '/images/ui/11_icon_pause.png',

  // Menu List Icon
  menu_list: '/images/ui/12_icon_menu_list.png',

  // Helper Drone Icon
  helper_drone: '/images/ui/13_helper_drone.png',
};

// =============================================================================
// CHARACTER SPRITES (public/images/characters/)
// 48 file PNG karakter pemain (AG-01 s.d. AG-05) dan seluruh NPC
// =============================================================================
const CHARACTER_BASE_PATH = '/images/characters/';

const Characters = {
  // Pemain: Agen AG-01 s.d. AG-05 (setiap karakter memiliki front, back, right, left)
  'AG-01': {
    name: 'Rookie',
    front: ['01_AG01_rookie_front.png'],
    back: ['02_AG01_rookie_back.png'],
    right: ['03_AG01_rookie_right1.png', '04_AG01_rookie_right2.png'],
    left: ['13_AG01_rookie_left.png'],
    flipLeft: false,
  },
  'AG-02': {
    name: 'Netrunner',
    front: ['05_AG02_netrunner_front1.png', '06_AG02_netrunner_front2.png', '17_AG02_netrunner_front3.png'],
    back: ['14_AG02_netrunner_back.png'],
    right: ['15_AG02_netrunner_right1.png', '16_AG02_netrunner_right2.png'],
    left: {
      frames: ['15_AG02_netrunner_right1.png', '16_AG02_netrunner_right2.png'],
      flipX: true,
    },
    flipLeft: true,
  },
  'AG-03': {
    name: 'Crypto',
    front: ['07_AG03_crypto_front.png', '18_AG03_crypto_visor_front.png', '19_AG03_crypto_front2.png'],
    back: ['07_AG03_crypto_front.png', '18_AG03_crypto_visor_front.png', '19_AG03_crypto_front2.png'],
    right: ['07_AG03_crypto_front.png', '18_AG03_crypto_visor_front.png', '19_AG03_crypto_front2.png'],
    left: {
      frames: ['07_AG03_crypto_front.png', '18_AG03_crypto_visor_front.png', '19_AG03_crypto_front2.png'],
      flipX: true,
    },
    flipLeft: true,
  },
  'AG-04': {
    name: 'Architect',
    front: ['08_AG04_architect_front.png'],
    back: ['08_AG04_architect_front.png'],
    right: ['20_AG04_architect_right.png'],
    left: {
      frames: ['20_AG04_architect_right.png'],
      flipX: true,
    },
    flipLeft: true,
  },
  'AG-05': {
    name: 'Phantom',
    front: ['21_AG05_phantom_front.png', '37_AG05_phantom_front2.png'],
    back: ['22_AG05_phantom_back1.png', '23_AG05_phantom_back2.png', '38_AG05_phantom_back3.png'],
    right: ['24_AG05_phantom_right.png', '39_AG05_phantom_right2.png', '40_AG05_phantom_right3.png'],
    left: {
      frames: ['24_AG05_phantom_right.png', '39_AG05_phantom_right2.png', '40_AG05_phantom_right3.png'],
      flipX: true,
    },
    flipLeft: true,
  },

  // NPC Markas Siber (09_NPC_... s.d. 48_NPC_...)
  officer_raka: {
    name: 'Officer Raka',
    front: ['09_NPC_officer_raka_front.png', '25_NPC_officer_raka_front2.png'],
    back: ['26_NPC_officer_raka_back.png'],
    right: ['27_NPC_officer_raka_right1.png', '28_NPC_officer_raka_right2.png'],
    flipLeft: true,
  },
  analis_maya: {
    name: 'Analis Maya',
    front: ['10_NPC_analis_maya_front.png', '29_NPC_analis_maya_front1.png', '30_NPC_analis_maya_front2.png'],
    flipLeft: true,
  },
  spesialis_bima: {
    name: 'Spesialis Bima',
    front: ['11_NPC_spesialis_bima_front.png', '31_NPC_spesialis_bima_front2.png'],
    right: ['12_NPC_spesialis_bima_right.png', '32_NPC_spesialis_bima_right2.png'],
    batik: {
      front: ['41_NPC_bima_batik_front.png'],
    },
    flipLeft: true,
  },
  arsiparis_dira: {
    name: 'Arsiparis Dira',
    front: ['34_NPC_arsiparis_dira_front.png'],
    back: ['35_NPC_arsiparis_dira_back.png'],
    right: ['44_NPC_arsiparis_dira_right.png'],
    flipLeft: true,
  },
  direktur_arya: {
    name: 'Direktur Arya',
    front: ['33_NPC_direktur_arya_front.png'],
    right: ['36_NPC_direktur_arya_right.png'],
    batik: {
      front: ['45_NPC_direktur_batik_front1.png', '46_NPC_direktur_batik_front2.png'],
      right: ['47_NPC_direktur_batik_right1.png', '48_NPC_direktur_batik_right2.png'],
    },
    flipLeft: true,
  },
  sari_batik: {
    name: 'Lead Analyst Sari',
    front: ['42_NPC_sari_batik_front.png'],
    right: ['43_NPC_sari_batik_right.png'],
    flipLeft: true,
  },
};

/**
 * Resolve frame sprite path & horizontal flip flag untuk karakter / NPC
 * @param {string} charKey - Kode agen ('AG-01'..'AG-05') atau key NPC ('officer_raka', dst.)
 * @param {string} direction - 'front' | 'back' | 'right' | 'left' (juga mendukung 'down'/'up')
 * @param {number} frameIndex - Indeks frame animasi
 * @returns {{ path: string, flipX: boolean, frameCount: number } | null}
 */
function getCharacterFrameInfo(charKey, direction = 'front', frameIndex = 0) {
  const entry = Characters[charKey] || Characters['AG-01'];
  if (!entry) return null;

  const normalizedDir =
    direction === 'down' ? 'front' :
    direction === 'up' ? 'back' :
    (direction || 'front');

  const rawDir = entry[normalizedDir];
  let frames = null;
  let flipX = false;

  if (Array.isArray(rawDir)) {
    frames = rawDir;
  } else if (rawDir && Array.isArray(rawDir.frames)) {
    frames = rawDir.frames;
    flipX = Boolean(rawDir.flipX);
  }

  if ((!frames || frames.length === 0) && normalizedDir === 'left') {
    const rightDir = entry.right;
    const rightFrames = Array.isArray(rightDir) ? rightDir : rightDir?.frames;
    if (rightFrames && rightFrames.length > 0) {
      frames = rightFrames;
      flipX = true;
    } else if (entry.front && entry.front.length > 0) {
      frames = entry.front;
      flipX = Boolean(entry.flipLeft);
    }
  }

  if (!frames || frames.length === 0) {
    frames = entry.front || (Array.isArray(entry.right) ? entry.right : entry.right?.frames) || entry.back || [];
  }
  if (frames.length === 0) return null;

  const idx = Math.abs(frameIndex) % frames.length;
  return {
    path: `${CHARACTER_BASE_PATH}${frames[idx]}`,
    flipX,
    frameCount: frames.length,
  };
}

// =============================================================================
// Helper Functions - Generate Full Asset URLs
// =============================================================================

/**
 * Get props asset path
 * @param {string} propName - Name of prop (keys from Props object)
 * @returns {string} Relative path string
 */
function getPropPath(propName) {
  const path = Props[propName];
  if (!path) console.warn(`Prop "${propName}" not found in asset config`);
  return path;
}

/**
 * Get UI icon asset path
 * @param {string} iconName - Name of UI icon (keys from UI_icons object)
 * @returns {string} Relative path string
 */
function getUIIconPath(iconName) {
  const path = UI_icons[iconName];
  if (!path) console.warn(`UI Icon "${iconName}" not found in asset config`);
  return path;
}

/**
 * Get all props keys as array
 * @returns {string[]} List of prop names
 */
function getAllProps() {
  return Object.keys(Props);
}

/**
 * Get all UI icon keys as array
 * @returns {string[]} List of icon names
 */
function getAllUIcons() {
  return Object.keys(UI_icons);
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    Props,
    UI_icons,
    Characters,
    CHARACTER_BASE_PATH,
    getPropPath,
    getUIIconPath,
    getCharacterFrameInfo,
    getAllProps,
    getAllUIcons,
  };
}

// Make globally available for Blade/PHP integration (will be accessed via Laravel)
window.AssetConfig = {
  props: Props,
  ui_icons: UI_icons,
  characters: Characters,
  characterBasePath: CHARACTER_BASE_PATH,
  getPropPath,
  getUIIconPath,
  getCharacterFrameInfo,
};