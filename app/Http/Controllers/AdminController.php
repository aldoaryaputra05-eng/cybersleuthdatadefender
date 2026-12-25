<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\MissionLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    // =========================================================================
    // KONSTANTA
    // =========================================================================

    const TEACHER_PASSWORD_DEFAULT = 'guru123';

    // Data chapter untuk statistik
    const CHAPTERS = [
        0 => ['title' => 'Prologue: Security Gate',       'topic' => 'Keamanan Akses & Autentikasi'],
        1 => ['title' => 'Chapter 1: The Inbox Anomaly',  'topic' => 'Identifikasi Phishing & Rekayasa Sosial'],
        2 => ['title' => 'Chapter 2: Ciphered Secrets',   'topic' => 'Kriptografi & Caesar Cipher'],
        3 => ['title' => 'Chapter 3: Tracing Breadcrumbs','topic' => 'Pengumpulan Data & Relasi Database'],
        4 => ['title' => 'Chapter 4: The Spreadsheet Matrix','topic' => 'Pengolahan Angka (=SUM & =IF)'],
        5 => ['title' => 'Chapter 5: The Arrest Warrant', 'topic' => 'Presentasi Data Berbasis Bukti'],
    ];

    // =========================================================================
    // HELPER: Pangkat Agen
    // =========================================================================

    private function getAgentRank(int $xp): array
    {
        if ($xp >= 1500) return ['name' => 'Elite Defender',     'level' => 4, 'badge_color' => '#0F172A'];
        if ($xp >= 1000) return ['name' => 'Cyber Investigator', 'level' => 3, 'badge_color' => '#0284C7'];
        if ($xp >= 500)  return ['name' => 'Junior Analyst',     'level' => 2, 'badge_color' => '#06B6D4'];
        return                   ['name' => 'Trainee',           'level' => 1, 'badge_color' => '#64748B'];
    }

    // =========================================================================
    // HALAMAN DASHBOARD GURU (GET /admin)
    // =========================================================================

    public function index(Request $request)
    {
        // Cek apakah guru sudah login ke panel
        if (!$request->session()->get('is_teacher_auth')) {
            return redirect()->route('admin.login');
        }

        $dbConnected  = true;
        $flashMessage = $request->session()->pull('flash_message', null);
        $flashType    = $request->session()->pull('flash_type', 'success');

        $statTotalStudents = 0;
        $statCompleted     = 0;
        $statAvgAcc        = 0.0;
        $statTotalXP       = 0;
        $chapterStats      = [];
        $studentsList      = [];

        // Inisialisasi statistik chapter
        foreach (self::CHAPTERS as $i => $info) {
            $chapterStats[$i] = [
                'title'       => $info['title'],
                'topic'       => $info['topic'],
                'total_users' => 0,
                'avg_score'   => 0.0,
            ];
        }

        try {
            $statTotalStudents = User::where('role', 'student')->count();
            $statCompleted     = User::where('role', 'student')->where('current_chapter', '>=', 5)->count();
            $statAvgAcc        = (float) (User::where('role', 'student')->avg('accuracy_avg') ?? 0.0);
            $statTotalXP       = (int) (User::where('role', 'student')->sum('sleuth_xp') ?? 0);

            foreach (array_keys(self::CHAPTERS) as $i) {
                $res = MissionLog::where('chapter', $i)
                    ->selectRaw('COUNT(DISTINCT user_id) as total_users, AVG(accuracy_score) as avg_score')
                    ->first();
                $chapterStats[$i]['total_users'] = (int) ($res->total_users ?? 0);
                $chapterStats[$i]['avg_score']   = (float) ($res->avg_score ?? 0.0);
            }

            $studentsList = DB::table('users as u')
                ->leftJoin('characters as c', 'u.selected_character', '=', 'c.code')
                ->where('u.role', 'student')
                ->orderByDesc('u.sleuth_xp')
                ->orderByDesc('u.accuracy_avg')
                ->orderByDesc('u.current_chapter')
                ->orderBy('u.id')
                ->select('u.*', 'c.name as character_name', 'c.color_accent as character_color')
                ->get();
        } catch (\Throwable $e) {
            $flashMessage = 'Terjadi kesalahan saat memuat data database: ' . $e->getMessage();
            $flashType    = 'error';
        }

        return view('admin', compact(
            'statTotalStudents', 'statCompleted', 'statAvgAcc', 'statTotalXP',
            'chapterStats', 'studentsList', 'flashMessage', 'flashType'
        ))->with('teacherName', $request->session()->get('teacher_name', 'Bpk/Ibu Guru'));
    }

    // =========================================================================
    // HALAMAN LOGIN GURU (GET /admin/login)
    // =========================================================================

    public function loginForm(Request $request)
    {
        if ($request->session()->get('is_teacher_auth')) {
            return redirect()->route('admin.index');
        }
        return view('admin-login');
    }

    // =========================================================================
    // PROSES LOGIN GURU (POST /admin/login)
    // =========================================================================

    public function login(Request $request)
    {
        $inputPassword = $request->input('password', '');
        $inputUsername = trim($request->input('username', ''));

        $isAuth = false;

        // Cek password default guru
        if ($inputPassword === self::TEACHER_PASSWORD_DEFAULT) {
            $isAuth      = true;
            $teacherName = 'Bapak/Ibu Guru Informatika';
        } else {
            // Cek akun guru di database
            try {
                $teacherUser = User::where('role', 'teacher')
                    ->where(function ($q) use ($inputUsername) {
                        $q->where('nisn', $inputUsername)->orWhere('id', 1);
                    })
                    ->first();

                if ($teacherUser && Hash::check($inputPassword, $teacherUser->password)) {
                    $isAuth      = true;
                    $teacherName = $teacherUser->nama_lengkap;
                }
            } catch (\Throwable $e) {
                // Abaikan error koneksi
            }
        }

        if ($isAuth) {
            $request->session()->put('is_teacher_auth', true);
            $request->session()->put('teacher_name', $teacherName ?? 'Guru');
            return redirect()->route('admin.index');
        }

        return back()->withErrors(['password' => 'Kata sandi pengajar tidak valid. Silakan periksa kembali.']);
    }

    // =========================================================================
    // LOGOUT GURU (GET /admin/logout)
    // =========================================================================

    public function logout(Request $request)
    {
        $request->session()->forget(['is_teacher_auth', 'teacher_name']);
        return redirect()->route('admin.login');
    }

    // =========================================================================
    // EXPORT REKAP NILAI CSV (GET /admin/export-csv)
    // =========================================================================

    public function exportCsv(Request $request): StreamedResponse
    {
        if (!$request->session()->get('is_teacher_auth')) {
            abort(403, 'Akses ditolak.');
        }

        $filename = 'Rekap_Nilai_CyberSleuth_' . now()->format('Ymd_His') . '.csv';

        $students = DB::table('users as u')
            ->leftJoin('characters as c', 'u.selected_character', '=', 'c.code')
            ->where('u.role', 'student')
            ->orderByDesc('u.sleuth_xp')
            ->orderByDesc('u.accuracy_avg')
            ->orderBy('u.id')
            ->select('u.*', 'c.name as char_name')
            ->get();

        return response()->streamDownload(function () use ($students) {
            $output = fopen('php://output', 'w');

            // UTF-8 BOM agar terbaca di Excel
            fwrite($output, "\xEF\xBB\xBF");

            fputcsv($output, [
                'No', 'NISN', 'Nama Lengkap Siswa', 'Pangkat Agen',
                'Total Sleuth XP', 'Cyber Credits', 'Rata-rata Akurasi (%)',
                'Chapter Terakhir', 'Status Misi',
                'Nilai Prologue (%)', 'Nilai Ch 1 (Phishing) (%)',
                'Nilai Ch 2 (Caesar) (%)', 'Nilai Ch 3 (Database) (%)',
                'Nilai Ch 4 (Spreadsheet) (%)', 'Nilai Ch 5 (Presentasi) (%)',
                'Tanggal Mulai',
            ]);

            $no = 1;
            foreach ($students as $s) {
                $rankInfo = $this->getAgentRank((int) $s->sleuth_xp);
                $ch       = (int) $s->current_chapter;
                $status   = ($ch >= 5) ? 'TAMAT (Lulus)' : "Chapter {$ch} (Berjalan)";

                $scores = MissionLog::where('user_id', $s->id)
                    ->pluck('accuracy_score', 'chapter')
                    ->toArray();

                fputcsv($output, [
                    $no++,
                    $s->nisn,
                    $s->nama_lengkap,
                    $rankInfo['name'],
                    $s->sleuth_xp,
                    $s->cyber_credits,
                    number_format((float) $s->accuracy_avg, 1),
                    $ch,
                    $status,
                    isset($scores[0]) ? number_format((float) $scores[0], 1) : '-',
                    isset($scores[1]) ? number_format((float) $scores[1], 1) : '-',
                    isset($scores[2]) ? number_format((float) $scores[2], 1) : '-',
                    isset($scores[3]) ? number_format((float) $scores[3], 1) : '-',
                    isset($scores[4]) ? number_format((float) $scores[4], 1) : '-',
                    isset($scores[5]) ? number_format((float) $scores[5], 1) : '-',
                    $s->created_at,
                ]);
            }

            fclose($output);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=utf-8',
        ]);
    }

    // =========================================================================
    // RESET SESI KELAS (POST /admin/reset-class)
    // =========================================================================

    public function resetClass(Request $request)
    {
        if (!$request->session()->get('is_teacher_auth')) {
            abort(403, 'Akses ditolak.');
        }

        $confirmText = strtoupper(trim($request->input('confirm_text', '')));

        if ($confirmText !== 'RESET') {
            $request->session()->put('flash_message', 'Konfirmasi reset tidak valid. Ketik "RESET" dengan huruf kapital untuk mengonfirmasi.');
            $request->session()->put('flash_type', 'error');
            return redirect()->route('admin.index');
        }

        try {
            DB::beginTransaction();

            $studentIds = User::where('role', 'student')->pluck('id');

            if ($studentIds->isNotEmpty()) {
                // 1. Hapus log misi seluruh siswa (lintas PostgreSQL & MySQL)
                MissionLog::whereIn('user_id', $studentIds)->delete();

                // 2. Hapus semua koleksi karakter kecuali AG-01
                DB::table('user_characters')
                    ->whereIn('user_id', $studentIds)
                    ->where('character_code', '!=', 'AG-01')
                    ->delete();
            }

            // 3. Reset atribut siswa ke nol
            User::where('role', 'student')->update([
                'sleuth_xp'          => 0,
                'cyber_credits'      => 0,
                'current_chapter'    => 0,
                'accuracy_avg'       => 0.00,
                'selected_character' => 'AG-01',
            ]);

            DB::commit();

            $request->session()->put('flash_message', 'Sesi kelas berhasil di-reset! Seluruh skor, chapter, dan poin siswa kembali ke awal.');
            $request->session()->put('flash_type', 'success');
        } catch (\Throwable $e) {
            DB::rollBack();
            $request->session()->put('flash_message', 'Gagal melakukan reset sesi: ' . $e->getMessage());
            $request->session()->put('flash_type', 'error');
        }

        return redirect()->route('admin.index');
    }
}
