<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Panel Monitoring Guru — Cyber Sleuth: Data Defender</title>

    <!-- Tailwind CSS (CDN) -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        'bg-clean':    '#F8FAFC',
                        'tech-blue':   '#0284C7',
                        'tech-dark':   '#0F172A',
                        'cyan-accent': '#38BDF8',
                        'mint-green':  '#10B981',
                        'amber-hint':  '#F59E0B',
                        'red-alert':   '#EF4444'
                    }
                }
            }
        }
    </script>

    <!-- Font Awesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <style>
        @import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; background-color: #F8FAFC; color: #0F172A; }
        .font-cyber { font-family: 'Chakra Petch', sans-serif; }
        .font-code  { font-family: 'JetBrains Mono', monospace; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #F1F5F9; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #94A3B8; border-radius: 3px; }
    </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col justify-between">

    <!-- Navbar Panel Guru -->
    <header class="bg-slate-900 border-b border-sky-600 text-white shadow-md sticky top-0 z-30">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400 flex items-center justify-center text-sky-400 text-lg"><i class="fas fa-shield-halved"></i></div>
                <div>
                    <h1 class="font-cyber font-bold text-base sm:text-lg tracking-wider text-white">
                        CYBER SLEUTH <span class="text-sky-400 font-normal">// PANEL GURU</span>
                    </h1>
                    <p class="text-[11px] font-code text-slate-400">Monitoring Asesmen Formatif & Penguasaan Data Siswa</p>
                </div>
            </div>

            <!-- Kontrol Sesi Guru -->
            <div class="flex items-center space-x-3">
                <div class="hidden md:flex flex-col text-right">
                    <span class="text-xs font-semibold text-slate-200">{{ $teacherName ?? 'Bpk/Ibu Guru' }}</span>
                    <span class="text-[10px] font-code text-emerald-400">Sesi Aktif</span>
                </div>
                <a href="{{ route('game.index') }}" target="_blank" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-cyber text-xs font-bold transition flex items-center shadow-md shadow-sky-600/30">
                    <i class="fas fa-gamepad mr-1.5"></i> Buka Game Siswa
                </a>
                <a href="{{ route('admin.logout') }}" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-950 hover:text-rose-400 border border-slate-700 text-xs font-code text-slate-300 transition" title="Keluar">
                    <i class="fas fa-arrow-right-from-bracket"></i>
                </a>
            </div>
        </div>
    </header>

    <!-- Konten Utama Dashboard -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6">

        <!-- Flash Message Notifikasi -->
        @if (!empty($flashMessage))
            <div class="p-4 rounded-xl {{ $flashType === 'success' ? 'bg-emerald-50 border border-emerald-300 text-emerald-800' : 'bg-rose-50 border border-rose-300 text-rose-800' }} flex items-center justify-between shadow-sm">
                <div class="flex items-center space-x-2 text-sm font-medium">
                    <i class="fas {{ $flashType === 'success' ? 'fa-circle-check text-emerald-500' : 'fa-circle-exclamation text-rose-500' }} text-lg"></i>
                    <span>{{ $flashMessage }}</span>
                </div>
                <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-slate-600"><i class="fas fa-times"></i></button>
            </div>
        @endif

        <!-- Baris 1: 4 Kartu Ringkasan KPI Kelas -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

            <!-- KPI 1: Total Siswa -->
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                    <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">Total Siswa Aktif</span>
                    <h3 class="text-2xl font-cyber font-bold text-slate-900">{{ number_format($statTotalStudents) }} <span class="text-sm font-normal text-slate-500">Siswa</span></h3>
                </div>
                <div class="w-12 h-12 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 text-xl"><i class="fas fa-users"></i></div>
            </div>

            <!-- KPI 2: Siswa Tamat -->
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                    <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">Tamat Chapter 5 (Lulus)</span>
                    <h3 class="text-2xl font-cyber font-bold text-emerald-600">{{ number_format($statCompleted) }} <span class="text-sm font-normal text-slate-500">/ {{ $statTotalStudents }}</span></h3>
                </div>
                <div class="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 text-xl"><i class="fas fa-award"></i></div>
            </div>

            <!-- KPI 3: Rata-rata Akurasi -->
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                    <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">Rata-rata Akurasi Kelas</span>
                    <h3 class="text-2xl font-cyber font-bold text-sky-600">{{ number_format($statAvgAcc, 1) }}%</h3>
                </div>
                <div class="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 text-xl"><i class="fas fa-bullseye"></i></div>
            </div>

            <!-- KPI 4: Total Sleuth XP -->
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                    <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">Total Sleuth XP Kelas</span>
                    <h3 class="text-2xl font-cyber font-bold text-amber-600">{{ number_format($statTotalXP) }} <span class="text-sm font-normal text-slate-500">XP</span></h3>
                </div>
                <div class="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 text-xl"><i class="fas fa-star"></i></div>
            </div>

        </div>

        <!-- Baris 2: Analisis Penguasaan Materi Per Chapter -->
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                    <h3 class="font-cyber font-bold text-base text-slate-900">PENGUASAAN MATERI PER CHAPTER (TOPIC MASTERY)</h3>
                    <p class="text-xs text-slate-500">Rata-rata tingkat akurasi dan pemahaman siswa pada setiap modul investigasi</p>
                </div>
                <span class="text-xs font-code text-slate-400">Total 6 Modul</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                @foreach ($chapterStats as $chNum => $st)
                    @php
                        $color     = $st['avg_score'] >= 80 ? 'bg-emerald-500' : ($st['avg_score'] >= 65 ? 'bg-sky-500' : 'bg-amber-500');
                        $textColor = $st['avg_score'] >= 80 ? 'text-emerald-600' : ($st['avg_score'] >= 65 ? 'text-sky-600' : 'text-amber-600');
                        $barWidth  = min(100, max(5, $st['avg_score']));
                    @endphp
                    <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                        <div class="flex items-center justify-between text-xs">
                            <span class="font-cyber font-bold text-slate-700">{{ $st['title'] }}</span>
                            <span class="font-code font-bold {{ $textColor }}">{{ number_format($st['avg_score'], 1) }}%</span>
                        </div>
                        <p class="text-[11px] text-slate-500">{{ $st['topic'] }}</p>
                        <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div class="h-full {{ $color }} rounded-full" style="width: {{ $barWidth }}%"></div>
                        </div>
                        <div class="text-[10px] font-code text-slate-400 flex justify-between">
                            <span>Selesai: <strong>{{ $st['total_users'] }}</strong> siswa</span>
                            <span>Target: &ge; 80%</span>
                        </div>
                    </div>
                @endforeach
            </div>
        </div>

        <!-- Baris 3: Tabel Monitoring Progres Siswa Real-Time -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">

            <!-- Toolbar Tabel & Aksi -->
            <div class="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <h3 class="font-cyber font-bold text-base text-slate-900">MONITORING PROGRES SISWA REAL-TIME</h3>
                    <p class="text-xs text-slate-500">Papan peringkat nilai dan capaian chapter siswa</p>
                </div>
                <div class="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
                    <!-- Export Nilai CSV -->
                    <a href="{{ route('admin.export-csv') }}" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-cyber text-xs font-bold transition flex items-center shadow-md shadow-emerald-600/20">
                        <i class="fas fa-file-excel mr-2"></i> Export Nilai (CSV/Excel)
                    </a>
                    <!-- Tombol Modal Reset -->
                    <button onclick="document.getElementById('modal-confirm-reset').classList.remove('hidden')" class="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 font-cyber text-xs font-bold transition flex items-center">
                        <i class="fas fa-rotate-left mr-2"></i> Reset Sesi Kelas
                    </button>
                </div>
            </div>

            <!-- Tabel Siswa -->
            <div class="overflow-x-auto custom-scrollbar flex-1">
                <table class="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr class="bg-slate-50/80 border-b border-slate-200 text-[11px] font-cyber text-slate-500 uppercase tracking-wider">
                            <th class="py-3 px-4 text-center">Rank</th>
                            <th class="py-3 px-4">Nama Siswa</th>
                            <th class="py-3 px-4">NISN</th>
                            <th class="py-3 px-4 text-center">Karakter</th>
                            <th class="py-3 px-4 text-center">Pangkat Agen</th>
                            <th class="py-3 px-4 text-center">Chapter Terakhir</th>
                            <th class="py-3 px-4 text-right">Sleuth XP</th>
                            <th class="py-3 px-4 text-right">Credits</th>
                            <th class="py-3 px-4 text-right">Akurasi</th>
                            <th class="py-3 px-4 text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 font-code">
                        @if ($studentsList->isEmpty())
                            <tr>
                                <td colspan="10" class="py-8 text-center text-slate-400">
                                    Belum ada data siswa terdaftar. Siswa dapat login/registrasi langsung di halaman game.
                                </td>
                            </tr>
                        @else
                            @foreach ($studentsList as $rank => $stu)
                                @php
                                    $rankNum     = $rank + 1;
                                    $xp          = (int) $stu->sleuth_xp;
                                    $rankObj     = new \App\Models\User(['sleuth_xp' => $xp]);
                                    $rankInfo    = $rankObj->getAgentRank();
                                    $ch          = (int) $stu->current_chapter;
                                    $isCompleted = $ch >= 5;
                                @endphp
                                <tr class="hover:bg-slate-50/80 transition">
                                    <!-- Rank -->
                                    <td class="py-3 px-4 text-center font-bold text-slate-600">
                                        @if ($rankNum === 1)
                                            <span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-slate-900 font-bold text-xs shadow-sm">1</span>
                                        @elseif ($rankNum === 2)
                                            <span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-300 text-slate-900 font-bold text-xs shadow-sm">2</span>
                                        @elseif ($rankNum === 3)
                                            <span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700 text-white font-bold text-xs shadow-sm">3</span>
                                        @else
                                            #{{ $rankNum }}
                                        @endif
                                    </td>
                                    <!-- Nama Siswa -->
                                    <td class="py-3 px-4 font-sans font-semibold text-slate-900">{{ $stu->nama_lengkap }}</td>
                                    <!-- NISN -->
                                    <td class="py-3 px-4 text-slate-500">{{ $stu->nisn }}</td>
                                    <!-- Karakter -->
                                    <td class="py-3 px-4 text-center">
                                        <span class="px-2 py-0.5 rounded text-[10px] font-bold font-cyber"
                                            style="background-color: {{ ($stu->character_color ?? '#38BDF8') }}25; color: {{ $stu->character_color ?? '#0284C7' }};">
                                            {{ $stu->selected_character }}
                                        </span>
                                    </td>
                                    <!-- Pangkat -->
                                    <td class="py-3 px-4 text-center font-cyber">
                                        <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">{{ $rankInfo['name'] }}</span>
                                    </td>
                                    <!-- Chapter -->
                                    <td class="py-3 px-4 text-center">
                                        <span class="px-2 py-0.5 rounded {{ $isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800' }} text-[11px] font-medium">
                                            {{ $isCompleted ? 'Ch 5 (Selesai)' : "Chapter {$ch}" }}
                                        </span>
                                    </td>
                                    <!-- XP -->
                                    <td class="py-3 px-4 text-right font-bold text-amber-600">{{ number_format((int) $stu->sleuth_xp) }}</td>
                                    <!-- Credits -->
                                    <td class="py-3 px-4 text-right text-sky-600 font-bold">{{ number_format((int) $stu->cyber_credits) }}</td>
                                    <!-- Akurasi -->
                                    <td class="py-3 px-4 text-right font-bold {{ (float) $stu->accuracy_avg >= 80 ? 'text-emerald-600' : 'text-slate-700' }}">
                                        {{ number_format((float) $stu->accuracy_avg, 1) }}%
                                    </td>
                                    <!-- Status -->
                                    <td class="py-3 px-4 text-center">
                                        @if ($isCompleted)
                                            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                                <i class="fas fa-check mr-1"></i> LULUS
                                            </span>
                                        @else
                                            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                                                <i class="fas fa-spinner fa-spin mr-1"></i> AKTIF
                                            </span>
                                        @endif
                                    </td>
                                </tr>
                            @endforeach
                        @endif
                    </tbody>
                </table>
            </div>

            <!-- Footer Tabel -->
            <div class="p-4 border-t border-slate-100 bg-slate-50 text-slate-500 text-xs flex items-center justify-between">
                <span>Menampilkan <strong>{{ $studentsList->count() }}</strong> siswa di kelas.</span>
                <span class="font-code text-[11px]">Database: MySQL (db_cyber_sleuth)</span>
            </div>
        </div>

    </main>

    <!-- Modal Konfirmasi Reset Sesi Kelas -->
    <div id="modal-confirm-reset" class="hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div class="flex items-center space-x-3 text-rose-600">
                <div class="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-xl"><i class="fas fa-triangle-exclamation"></i></div>
                <div>
                    <h4 class="font-cyber font-bold text-base text-slate-900">KONFIRMASI RESET SESI KELAS</h4>
                    <p class="text-xs text-slate-500">Tindakan ini tidak dapat dibatalkan!</p>
                </div>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">
                Tindakan ini akan mengembalikan seluruh progres siswa (Sleuth XP, Cyber Credits, Chapter Misi, dan Lencana) kembali ke <strong>nol</strong>. Akun siswa tetap tersimpan untuk digunakan pada pertemuan berikutnya.
            </p>
            <form method="POST" action="{{ route('admin.reset-class') }}" class="space-y-3 pt-2">
                @csrf
                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">
                        Ketik kata <strong class="text-rose-600 font-code">RESET</strong> untuk konfirmasi:
                    </label>
                    <input type="text" name="confirm_text" required placeholder="Ketik RESET"
                        class="w-full px-3 py-2 rounded-xl border border-slate-300 font-code text-sm focus:outline-none focus:border-rose-500 uppercase">
                </div>
                <div class="flex items-center justify-end space-x-2 pt-2">
                    <button type="button" onclick="document.getElementById('modal-confirm-reset').classList.add('hidden')"
                        class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold font-cyber">BATAL</button>
                    <button type="submit"
                        class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-cyber shadow-md shadow-rose-600/30">
                        YA, RESET SELURUH SESI
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Footer Copyright -->
    <footer class="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400 font-code">
        Cyber Sleuth: Data Defender &copy; 2026 • Aldo Arya Putra (24076077) — Pendidikan Teknik Informatika, Universitas Negeri Padang
    </footer>

</body>
</html>
