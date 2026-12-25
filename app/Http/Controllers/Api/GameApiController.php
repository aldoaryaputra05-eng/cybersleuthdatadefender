<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Character;
use App\Models\UserCharacter;
use App\Models\MissionLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class GameApiController extends Controller
{
    // =========================================================================
    // KONSTANTA GAME (Alihkan dari config/constants.php lama)
    // =========================================================================

    const CHAPTERS = [
        0 => [
            'id'            => 0,
            'title'         => 'Prologue: Security Gate',
            'room_name'     => 'Lobby & Security Gate',
            'npc_name'      => 'Officer Raka',
            'npc_role'      => 'Penjaga Gerbang',
            'terminal_name' => 'Terminal Registrasi & 2FA',
            'badge'         => 'Gatekeeper',
            'keycard'       => 'Keycard Level 1',
            'topic'         => 'Keamanan Akses & Autentikasi',
            'door_unlock'   => 'Pintu Ruang Komunikasi',
        ],
        1 => [
            'id'            => 1,
            'title'         => 'Chapter 1: The Inbox Anomaly',
            'room_name'     => 'Ruang Komunikasi',
            'npc_name'      => 'Analis Maya',
            'npc_role'      => 'Kepala Divisi Jaringan',
            'terminal_name' => 'Meja Inbox (Email Sorter)',
            'badge'         => 'Phishing Hunter',
            'keycard'       => 'Keycard Level 2',
            'topic'         => 'Identifikasi Phishing & Rekayasa Sosial',
            'door_unlock'   => 'Pintu Ruang Server',
        ],
        2 => [
            'id'            => 2,
            'title'         => 'Chapter 2: Ciphered Secrets',
            'room_name'     => 'Ruang Server & Kriptografi',
            'npc_name'      => 'Spesialis Bima',
            'npc_role'      => 'Teknisi Keamanan',
            'terminal_name' => 'Konsol Dekripsi (Cipher Wheel)',
            'badge'         => 'Crypto Breaker',
            'keycard'       => 'Keycard Level 3',
            'topic'         => 'Kriptografi & Caesar Cipher',
            'door_unlock'   => 'Pintu Ruang Arsip',
        ],
        3 => [
            'id'            => 3,
            'title'         => 'Chapter 3: Tracing Breadcrumbs',
            'room_name'     => 'Ruang Arsip & Database',
            'npc_name'      => 'Arsiparis Dira',
            'npc_role'      => 'Pengelola Data',
            'terminal_name' => 'Terminal Scraper (Data Scraper)',
            'badge'         => 'Data Collector',
            'keycard'       => 'Keycard Level 4',
            'topic'         => 'Pengumpulan Data & Relasi Database',
            'door_unlock'   => 'Pintu Ruang Analitik Keuangan',
        ],
        4 => [
            'id'            => 4,
            'title'         => 'Chapter 4: The Spreadsheet Matrix',
            'room_name'     => 'Ruang Analitik Keuangan',
            'npc_name'      => 'Lead Analyst Sari',
            'npc_role'      => 'Kepala Analis Data',
            'terminal_name' => 'Workstation Matrix (Formula Builder)',
            'badge'         => 'Spreadsheet Master',
            'keycard'       => 'Master Clearance',
            'topic'         => 'Pengolahan Angka (=SUM & =IF)',
            'door_unlock'   => 'Pintu Ruang Komando Utama',
        ],
        5 => [
            'id'            => 5,
            'title'         => 'Chapter 5: The Arrest Warrant',
            'room_name'     => 'Ruang Komando Utama',
            'npc_name'      => 'Direktur Arya',
            'npc_role'      => 'Kepala Agensi Siber',
            'terminal_name' => 'Meja Hologram (Slide Constructor)',
            'badge'         => 'Cyber Sleuth Elite',
            'topic'         => 'Presentasi Data Berbasis Bukti',
            'door_unlock'   => 'Layar Epilogue & Report Card',
        ],
    ];

    // =========================================================================
    // HELPER: Response standar JSON
    // =========================================================================

    private function successResponse($data, string $message = 'OK', int $statusCode = 200): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data'    => $data,
        ], $statusCode);
    }

    private function errorResponse(string $message, int $statusCode = 400, $details = null): JsonResponse
    {
        $payload = [
            'success' => false,
            'message' => $message,
        ];
        if ($details !== null) {
            $payload['details'] = $details;
        }
        return response()->json($payload, $statusCode);
    }

    // =========================================================================
    // HELPER: Validasi kekuatan kata sandi (setara validatePasswordSecurity lama)
    // =========================================================================

    private function validatePasswordSecurity(string $password): array
    {
        if (strlen($password) < 8) {
            return [
                'valid'   => false,
                'message' => 'Kata sandi terlalu pendek. Minimal 8 karakter diperlukan untuk keamanan protokol.',
            ];
        }
        if (!preg_match('/[a-zA-Z]/', $password)) {
            return [
                'valid'   => false,
                'message' => 'Kata sandi harus mengandung minimal satu huruf (a-z / A-Z).',
            ];
        }
        if (!preg_match('/[0-9]/', $password)) {
            return [
                'valid'   => false,
                'message' => 'Kata sandi harus mengandung minimal satu angka (0-9).',
            ];
        }
        return ['valid' => true, 'message' => 'OK'];
    }

    // =========================================================================
    // HELPER: Ambil user yang sedang login dari session
    // =========================================================================

    private function getSessionUser(): ?User
    {
        $userId = session('user_id');
        if (!$userId) {
            return null;
        }
        return User::find($userId);
    }

    /**
     * Normalisasi dan rekonsiliasi data progres user (single source of truth).
     * Jika mission_logs mencatat chapter N sudah selesai tetapi current_chapter
     * di tabel users tertinggal, otomatis sinkronkan ke GREATEST(current_chapter, N+1).
     */
    private function buildEnrichedUserData(User $user, bool $includeRole = false): array
    {
        $completedMissions = MissionLog::where('user_id', $user->id)
            ->pluck('chapter')
            ->map(fn ($ch) => (int) $ch)
            ->filter(fn ($ch) => $ch >= 0 && $ch <= 5)
            ->unique()
            ->sort()
            ->values()
            ->all();

        $maxCompleted = !empty($completedMissions) ? max($completedMissions) : -1;
        $derivedLevel = ($maxCompleted >= 0) ? ($maxCompleted >= 5 ? 6 : $maxCompleted + 1) : 0;
        $currentChapter = (int) ($user->current_chapter ?? 0);
        $reconciledLevel = max($currentChapter, $derivedLevel);

        if ($reconciledLevel > $currentChapter) {
            DB::table('users')->where('id', $user->id)->update([
                'current_chapter' => DB::raw("GREATEST(COALESCE(current_chapter, 0), {$reconciledLevel})"),
                'updated_at'      => now(),
            ]);
            $user->current_chapter = $reconciledLevel;
        }

        if ($includeRole) {
            $user->makeVisible(['role']);
        }

        $unlockedCharacters = $user->unlockedCharacters()->get(['characters.code', 'characters.name', 'characters.color_accent']);

        $userData                        = $user->toArray();
        $userData['id']                  = (int) $user->id;
        $userData['sleuth_xp']           = (int) ($user->sleuth_xp ?? 0);
        $userData['cyber_credits']       = (int) ($user->cyber_credits ?? 0);
        $userData['accuracy_avg']        = (float) ($user->accuracy_avg ?? 0);
        $userData['current_chapter']     = $reconciledLevel;
        $userData['unlocked_level']      = $reconciledLevel;
        $userData['keycard_level']       = $reconciledLevel;
        $userData['completed_missions']  = $completedMissions;
        $userData['rank_info']           = $user->getAgentRank();
        $userData['unlocked_characters'] = $unlockedCharacters;

        return $userData;
    }

    // =========================================================================
    // ENDPOINT 1: AUTH (/api/auth)
    // Menggantikan api/auth.php lama
    // =========================================================================

    /**
     * POST /api/auth  { action: 'login' }
     * GET  /api/auth?action=session|check
     * POST /api/auth  { action: 'logout' }
     */
    public function auth(Request $request): JsonResponse
    {
        $action = $request->input('action', 'login');

        return match ($action) {
            'login', 'register' => $this->authLogin($request),
            'logout'            => $this->authLogout($request),
            'session', 'check'  => $this->authSession($request),
            default             => $this->errorResponse('Aksi autentikasi tidak valid.', 400),
        };
    }

    private function authLogin(Request $request): JsonResponse
    {
        $nisn        = trim($request->input('nisn', ''));
        $password    = $request->input('password', '');
        $namaLengkap = trim($request->input('nama_lengkap', ''));

        if (empty($nisn)) {
            return $this->errorResponse('NISN atau ID Agen wajib diisi.', 422);
        }
        if (empty($password)) {
            return $this->errorResponse('Kata sandi keamanan wajib diisi.', 422);
        }

        $user  = User::where('nisn', $nisn)->first();
        $isNew = false;

        if ($user) {
            // Pengguna lama: verifikasi password
            if (!Hash::check($password, $user->password)) {
                return $this->errorResponse(
                    'Akses Ditolak. Kata sandi tidak cocok dengan data protokol keamanan.',
                    401,
                    ['reason' => 'WRONG_PASSWORD']
                );
            }
        } else {
            // Pengguna baru: registrasi otomatis
            $validation = $this->validatePasswordSecurity($password);
            if (!$validation['valid']) {
                return $this->errorResponse($validation['message'], 400, ['reason' => 'WEAK_PASSWORD']);
            }

            if (empty($namaLengkap)) {
                $namaLengkap = 'Agen ' . $nisn;
            }

            try {
                DB::beginTransaction();

                $user = User::create([
                    'nisn'               => $nisn,
                    'nama_lengkap'       => $namaLengkap,
                    'password'           => Hash::make($password),
                    'role'               => 'student',
                    'sleuth_xp'          => 0,
                    'cyber_credits'      => 0,
                    'selected_character' => 'AG-01',
                    'current_chapter'    => 0,
                    'accuracy_avg'       => 0.00,
                ]);

                UserCharacter::create([
                    'user_id'        => $user->id,
                    'character_code' => 'AG-01',
                    'unlocked_at'    => now(),
                ]);

                DB::commit();
                $isNew = true;
            } catch (\Throwable $e) {
                DB::rollBack();
                \Log::error('[Registration Error] ' . $e->getMessage());
                return $this->errorResponse('Gagal mendaftarkan agen baru ke sistem. Silakan coba lagi.', 500);
            }
        }

        // Set session
        $request->session()->put('user_id', $user->id);
        $request->session()->put('user_nisn', $user->nisn);
        $request->session()->put('user_role', $user->role);

        $userData = $this->buildEnrichedUserData($user);

        $message = $isNew
            ? 'Registrasi Agen Berhasil. Selamat bertugas di Cyber HQ!'
            : 'Autentikasi Diterima. Selamat datang kembali, Agen.';

        return $this->successResponse([
            'user'            => $userData,
            'is_new_recruit'  => $isNew,
            'session_active'  => true,
        ], $message, $isNew ? 201 : 200);
    }

    private function authSession(Request $request): JsonResponse
    {
        $user = $this->getSessionUser();
        if (!$user) {
            return $this->successResponse(['logged_in' => false, 'user' => null], 'Tidak ada sesi agen aktif.');
        }

        $userData = $this->buildEnrichedUserData($user);

        return $this->successResponse(['logged_in' => true, 'user' => $userData], 'Sesi agen aktif ditemukan.');
    }

    private function authLogout(Request $request): JsonResponse
    {
        $request->session()->flush();
        return $this->successResponse(null, 'Agen berhasil logout dari sistem.');
    }

    // =========================================================================
    // ENDPOINT 2: CHARACTER (/api/character)
    // Menggantikan api/character.php lama
    // =========================================================================

    /**
     * GET  /api/character?action=list
     * POST /api/character  { action: 'select', character_code: '...' }
     * POST /api/character  { action: 'unlock'|'buy', character_code: '...' }
     */
    public function character(Request $request): JsonResponse
    {
        $user = $this->getSessionUser();
        if (!$user) {
            return $this->errorResponse('Sesi tidak valid. Silakan login kembali.', 401);
        }

        $action = $request->input('action', $request->query('action', 'list'));

        return match ($action) {
            'list'          => $this->characterList($request, $user),
            'select'        => $this->characterSelect($request, $user),
            'unlock', 'buy' => $this->characterUnlock($request, $user),
            default         => $this->errorResponse('Aksi tidak valid pada modul karakter.', 400),
        };
    }

    private function characterList(Request $request, User $user): JsonResponse
    {
        $currentUser     = User::find($user->id);
        $allCharacters   = Character::orderBy('id')->get();
        $unlockedList    = UserCharacter::where('user_id', $user->id)
            ->pluck('unlocked_at', 'character_code')
            ->toArray();

        $result = [];
        foreach ($allCharacters as $char) {
            $isUnlocked = isset($unlockedList[$char->code]);
            $isSelected = ($currentUser->selected_character === $char->code);

            $canUnlock    = false;
            $unlockReason = '';

            if ($isUnlocked) {
                $canUnlock    = true;
                $unlockReason = 'Karakter telah dimiliki';
            } else {
                $cost       = (int) $char->credit_cost;
                $minChapter = (int) $char->min_chapter;
                $minAcc     = (float) $char->min_accuracy;
                $minXp      = (int) $char->min_xp;

                if ($cost > 0) {
                    if ((int) $currentUser->cyber_credits >= $cost) {
                        $canUnlock    = true;
                        $unlockReason = "Beli seharga {$cost} Cyber Credits";
                    } else {
                        $shortage     = $cost - (int) $currentUser->cyber_credits;
                        $unlockReason = "Kurang {$shortage} Cyber Credits (Harga: {$cost})";
                    }
                } elseif ($minChapter > 0 || $minAcc > 0 || $minXp > 0) {
                    $meetsChapter = ((int) $currentUser->current_chapter >= $minChapter);
                    $meetsAcc     = ((float) $currentUser->accuracy_avg >= $minAcc);
                    $meetsXp      = ((int) $currentUser->sleuth_xp >= $minXp);

                    if ($meetsChapter && $meetsAcc && $meetsXp) {
                        $canUnlock    = true;
                        $unlockReason = 'Syarat terpenuhi! Klik untuk klaim';
                    } else {
                        $reasons = [];
                        if ($minChapter > 0 && !$meetsChapter) $reasons[] = "Selesaikan Chapter {$minChapter}";
                        if ($minAcc > 0 && !$meetsAcc) $reasons[] = "Akurasi min. {$minAcc}%";
                        if ($minXp > 0 && !$meetsXp) $reasons[] = "Min. {$minXp} XP";
                        $unlockReason = 'Terkunci: ' . implode(', ', $reasons);
                    }
                } else {
                    $canUnlock    = true;
                    $unlockReason = 'Gratis';
                }
            }

            $charData                  = $char->toArray();
            $charData['is_unlocked']   = $isUnlocked;
            $charData['is_selected']   = $isSelected;
            $charData['can_unlock']    = $canUnlock;
            $charData['unlock_reason'] = $unlockReason;

            $result[] = $charData;
        }

        return $this->successResponse([
            'characters' => $result,
            'user'       => [
                'sleuth_xp'          => (int) $currentUser->sleuth_xp,
                'cyber_credits'      => (int) $currentUser->cyber_credits,
                'selected_character' => $currentUser->selected_character,
                'current_chapter'    => (int) $currentUser->current_chapter,
                'accuracy_avg'       => (float) $currentUser->accuracy_avg,
            ],
        ], 'Katalog karakter berhasil dimuat.');
    }

    private function characterSelect(Request $request, User $user): JsonResponse
    {
        $characterCode = trim($request->input('character_code', ''));

        if (empty($characterCode)) {
            return $this->errorResponse('Kode karakter wajib disertakan.', 422);
        }

        $owns = UserCharacter::where('user_id', $user->id)
            ->where('character_code', $characterCode)
            ->exists();

        if (!$owns) {
            return $this->errorResponse('Karakter belum terbuka. Silakan buka atau beli terlebih dahulu di Locker.', 403);
        }

        User::where('id', $user->id)->update(['selected_character' => $characterCode]);

        return $this->successResponse(
            ['selected_character' => $characterCode],
            "Karakter aktif berhasil diubah menjadi {$characterCode}."
        );
    }

    private function characterUnlock(Request $request, User $user): JsonResponse
    {
        $characterCode = trim($request->input('character_code', ''));

        if (empty($characterCode)) {
            return $this->errorResponse('Kode karakter wajib disertakan.', 422);
        }

        $char = Character::where('code', $characterCode)->first();
        if (!$char) {
            return $this->errorResponse('Karakter tidak ditemukan di katalog Cyber HQ.', 404);
        }

        if (UserCharacter::where('user_id', $user->id)->where('character_code', $characterCode)->exists()) {
            return $this->errorResponse('Karakter ini sudah Anda miliki.', 400);
        }

        $userData = User::find($user->id);
        $cost       = (int) $char->credit_cost;
        $minChapter = (int) $char->min_chapter;
        $minAcc     = (float) $char->min_accuracy;
        $minXp      = (int) $char->min_xp;

        try {
            DB::beginTransaction();

            if ($cost > 0) {
                if ((int) $userData->cyber_credits < $cost) {
                    DB::rollBack();
                    return $this->errorResponse("Cyber Credits tidak mencukupi (Harga: {$cost}, Saldo: {$userData->cyber_credits}).", 400);
                }
                User::where('id', $user->id)->decrement('cyber_credits', $cost);
            } else {
                if ((int) $userData->current_chapter < $minChapter) {
                    DB::rollBack();
                    return $this->errorResponse("Anda harus menyelesaikan minimal Chapter {$minChapter} untuk membuka karakter ini.", 400);
                }
                if ((float) $userData->accuracy_avg < $minAcc) {
                    DB::rollBack();
                    return $this->errorResponse("Akurasi rata-rata Anda belum mencukupi (Dibutuhkan: {$minAcc}%, Saat ini: {$userData->accuracy_avg}%).", 400);
                }
                if ((int) $userData->sleuth_xp < $minXp) {
                    DB::rollBack();
                    return $this->errorResponse("Sleuth XP Anda belum mencukupi (Dibutuhkan: {$minXp} XP, Saat ini: {$userData->sleuth_xp} XP).", 400);
                }
            }

            UserCharacter::create([
                'user_id'        => $user->id,
                'character_code' => $characterCode,
                'unlocked_at'    => now(),
            ]);

            User::where('id', $user->id)->update(['selected_character' => $characterCode]);

            DB::commit();

            $updatedUser = User::find($user->id);

            return $this->successResponse([
                'character' => $char->toArray(),
                'user'      => [
                    'sleuth_xp'          => (int) $updatedUser->sleuth_xp,
                    'cyber_credits'      => (int) $updatedUser->cyber_credits,
                    'selected_character' => $updatedUser->selected_character,
                ],
            ], "Selamat! Karakter {$char->name} ({$characterCode}) berhasil dibuka dan dijadikan agen aktif!");
        } catch (\Throwable $e) {
            DB::rollBack();
            \Log::error('[Unlock Character Error] ' . $e->getMessage());
            return $this->errorResponse('Gagal membuka karakter. Terjadi kesalahan pada server.', 500);
        }
    }

    // =========================================================================
    // ENDPOINT 3: LEADERBOARD (/api/leaderboard)
    // Menggantikan api/leaderboard.php lama
    // =========================================================================

    public function leaderboard(Request $request): JsonResponse
    {
        $currentUser = $this->getSessionUser();

        try {
            $rows = DB::table('users as u')
                ->leftJoin('characters as c', 'u.selected_character', '=', 'c.code')
                ->where('u.role', 'student')
                ->orderByDesc('u.sleuth_xp')
                ->orderByDesc('u.accuracy_avg')
                ->orderByDesc('u.current_chapter')
                ->orderBy('u.id')
                ->limit(10)
                ->select(
                    'u.id', 'u.nisn', 'u.nama_lengkap',
                    'u.sleuth_xp', 'u.cyber_credits', 'u.accuracy_avg',
                    'u.current_chapter', 'u.selected_character',
                    'c.name as character_name', 'c.color_accent as character_color'
                )
                ->get();

            $leaderboard = [];
            $rank        = 1;

            foreach ($rows as $row) {
                $nisn   = $row->nisn;
                $len    = strlen($nisn);
                $masked = $len > 4
                    ? substr($nisn, 0, 2) . str_repeat('*', max(1, $len - 4)) . substr($nisn, -2)
                    : $nisn;

                $xp       = (int) $row->sleuth_xp;
                $userObj  = new User(['sleuth_xp' => $xp]);
                $rankInfo = $userObj->getAgentRank();

                $leaderboard[] = [
                    'rank'               => $rank++,
                    'id'                 => (int) $row->id,
                    'nama_lengkap'       => $row->nama_lengkap,
                    'nisn_masked'        => $masked,
                    'sleuth_xp'          => $xp,
                    'cyber_credits'      => (int) $row->cyber_credits,
                    'accuracy_avg'       => (float) $row->accuracy_avg,
                    'current_chapter'    => (int) $row->current_chapter,
                    'selected_character' => $row->selected_character,
                    'character_name'     => $row->character_name ?? 'Rookie Agent',
                    'character_color'    => $row->character_color ?? '#38BDF8',
                    'agent_rank'         => $rankInfo['name'],
                    'rank_level'         => $rankInfo['level'],
                    'is_me'              => ($currentUser && (int) $currentUser->id === (int) $row->id),
                ];
            }

            // Posisi peringkat pribadi user
            $myRank = null;
            if ($currentUser && $currentUser->role === 'student') {
                $pos = DB::table('users')
                    ->where('role', 'student')
                    ->where(function ($q) use ($currentUser) {
                        $q->where('sleuth_xp', '>', $currentUser->sleuth_xp)
                          ->orWhere(function ($q2) use ($currentUser) {
                              $q2->where('sleuth_xp', '=', $currentUser->sleuth_xp)
                                 ->where('accuracy_avg', '>', $currentUser->accuracy_avg);
                          });
                    })
                    ->count() + 1;

                $myRank = [
                    'position'        => $pos,
                    'nama_lengkap'    => $currentUser->nama_lengkap,
                    'sleuth_xp'       => (int) $currentUser->sleuth_xp,
                    'accuracy_avg'    => (float) $currentUser->accuracy_avg,
                    'current_chapter' => (int) $currentUser->current_chapter,
                    'rank_info'       => $currentUser->getAgentRank(),
                ];
            }

            return $this->successResponse([
                'leaderboard' => $leaderboard,
                'my_rank'     => $myRank,
                'total_top'   => count($leaderboard),
            ], 'Data papan peringkat kelas berhasil dimuat.');
        } catch (\Throwable $e) {
            \Log::error('[Leaderboard Error] ' . $e->getMessage());
            return $this->errorResponse('Gagal memuat data papan peringkat kelas.', 500);
        }
    }

    // =========================================================================
    // ENDPOINT 4: SAVE PROGRESS (/api/save-progress)
    // Menggantikan api/save_progress.php lama
    // =========================================================================

    public function saveProgress(Request $request): JsonResponse
    {
        $user = $this->getSessionUser();
        if (!$user) {
            return $this->errorResponse('Sesi tidak valid. Silakan login kembali.', 401);
        }

        // Penanganan khusus pengambilan orb INTEL +50 tanpa menaikkan current_chapter
        if ($request->input('type') === 'intel') {
            $creditsEarned = max(0, min(500, (int) $request->input('credits_earned', 50)));
            $intelId       = trim((string) $request->input('intel_id', ''));

            try {
                DB::table('users')->where('id', $user->id)->update([
                    'cyber_credits' => DB::raw("COALESCE(cyber_credits, 0) + {$creditsEarned}"),
                    'updated_at'    => now(),
                ]);

                $updatedUser = User::find($user->id);
                $userData    = $this->buildEnrichedUserData($updatedUser, true);

                return $this->successResponse([
                    'type'           => 'intel',
                    'intel_id'       => $intelId,
                    'credits_earned' => $creditsEarned,
                    'user'           => $userData,
                ], "Bonus Intel (+{$creditsEarned} Cyber Credits) berhasil disimpan!");
            } catch (\Throwable $e) {
                \Log::error('[Save Intel Progress Error] ' . $e->getMessage());
                return $this->errorResponse('Gagal menyimpan bonus intel ke database server.', 500);
            }
        }

        $chapter             = (int) $request->input('chapter', -1);
        $accuracy            = (float) $request->input('accuracy_score', 100.0);
        $xpEarned            = max(0, (int) $request->input('xp_earned', 100));
        $creditsEarned       = max(0, (int) $request->input('credits_earned', 50));
        $badgeName           = trim((string) $request->input('badge_name', ''));
        $requestedUnlockLvl  = (int) $request->input('unlocked_level', $request->input('keycard_level', 0));
        $isReconcile         = (bool) $request->input('reconcile', false);

        if ($chapter < 0 || $chapter > 5) {
            return $this->errorResponse('Nomor chapter misi tidak valid (0 s.d. 5).', 422);
        }

        if (empty($badgeName)) {
            $badgeName = self::CHAPTERS[$chapter]['badge'] ?? 'Data Defender';
        }

        $accuracy = max(0.0, min(100.0, $accuracy));

        try {
            DB::beginTransaction();

            $alreadyLogged = MissionLog::where('user_id', $user->id)
                ->where('chapter', $chapter)
                ->exists();

            if (!$alreadyLogged || !$isReconcile) {
                // Cegah duplikasi kredit/XP jika hanya rekonsiliasi client
                $awardXp      = $alreadyLogged ? 0 : $xpEarned;
                $awardCredits = $alreadyLogged ? 0 : $creditsEarned;

                if (!$alreadyLogged) {
                    MissionLog::create([
                        'user_id'        => $user->id,
                        'chapter'        => $chapter,
                        'badge_name'     => $badgeName,
                        'accuracy_score' => $accuracy,
                        'xp_earned'      => $awardXp,
                        'credits_earned' => $awardCredits,
                        'completed_at'   => now(),
                    ]);
                }

                $newAvgAcc = (float) (MissionLog::where('user_id', $user->id)->avg('accuracy_score') ?? $accuracy);
            } else {
                $awardXp      = 0;
                $awardCredits = 0;
                $newAvgAcc    = (float) ($user->accuracy_avg ?? $accuracy);
            }

            $baseNextChapter = ($chapter >= 5) ? 6 : ($chapter + 1);
            $safeSyncLevel   = max(0, min(6, $requestedUnlockLvl));
            $nextChapter     = max((int) ($user->current_chapter ?? 0), $baseNextChapter, $safeSyncLevel);

            DB::table('users')->where('id', $user->id)->update([
                'sleuth_xp'       => DB::raw("COALESCE(sleuth_xp, 0) + {$awardXp}"),
                'cyber_credits'   => DB::raw("COALESCE(cyber_credits, 0) + {$awardCredits}"),
                'current_chapter' => DB::raw("GREATEST(COALESCE(current_chapter, 0), {$nextChapter})"),
                'accuracy_avg'    => $newAvgAcc,
                'updated_at'      => now(),
            ]);

            DB::commit();

            $updatedUser = User::find($user->id);
            $userData    = $this->buildEnrichedUserData($updatedUser, true);
            $finalLevel  = (int) $userData['unlocked_level'];

            $badges = MissionLog::where('user_id', $user->id)
                ->select('chapter', 'badge_name', 'accuracy_score', 'completed_at')
                ->orderBy('chapter')
                ->get();

            return $this->successResponse([
                'chapter_completed' => $chapter,
                'badge_awarded'     => $badgeName,
                'next_chapter'      => $finalLevel,
                'unlocked_level'    => $finalLevel,
                'keycard_level'     => $finalLevel,
                'completed_missions'=> $userData['completed_missions'],
                'xp_earned'         => $awardXp,
                'credits_earned'    => $awardCredits,
                'accuracy_score'    => $accuracy,
                'user'              => $userData,
                'collected_badges'  => $badges,
            ], "Progres Chapter {$chapter} ('{$badgeName}') berhasil disimpan ke database!");
        } catch (\Throwable $e) {
            DB::rollBack();
            \Log::error('[Save Progress Error] ' . $e->getMessage());
            return $this->errorResponse('Gagal menyimpan hasil misi ke database server.', 500);
        }
    }

    // =========================================================================
    // ENDPOINT 5: GAME STATE (/api/game)
    // Menggantikan api/game.php lama (dipakai handleStartMission di JS)
    // =========================================================================

    public function gameState(Request $request): JsonResponse
    {
        $action = $request->input('action', $request->query('action', 'state'));
        $user   = $this->getSessionUser();

        if (!$user) {
            return $this->errorResponse('Sesi tidak valid.', 401);
        }

        $userData = $this->buildEnrichedUserData($user);

        return $this->successResponse(['user' => $userData], 'State game berhasil dimuat.');
    }
}
