<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Login Panel Guru — Cyber Sleuth</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
        body { font-family: 'Inter', sans-serif; background-color: #0F172A; }
        .font-cyber { font-family: 'Chakra Petch', sans-serif; }
        .font-code  { font-family: 'JetBrains Mono', monospace; }
    </style>
</head>
<body class="min-h-[100dvh] flex items-center justify-center p-4 overflow-y-auto">
    <div class="w-full max-w-md bg-slate-900 border border-sky-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-sky-950">
        <div class="text-center mb-6">
            <div class="w-16 h-16 mx-auto rounded-2xl bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-sky-400 text-2xl shadow-lg shadow-sky-500/30 mb-3">
                <i class="fas fa-chalkboard-user"></i>
            </div>
            <h1 class="text-xl font-cyber font-bold text-white tracking-wider">PANEL MONITORING GURU</h1>
            <p class="text-xs font-code text-sky-400 mt-1 uppercase">Cyber Sleuth: Data Defender</p>
        </div>

        @if ($errors->any())
            <div class="mb-4 p-3 rounded-lg bg-rose-950/80 border border-rose-500/60 text-rose-300 text-xs font-code flex items-center">
                <i class="fas fa-triangle-exclamation mr-2 text-rose-400"></i>
                {{ $errors->first() }}
            </div>
        @endif

        <form method="POST" action="{{ route('admin.login.post') }}" class="space-y-4">
            @csrf
            <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">ID / Nama Pengajar (Opsional):</label>
                <input type="text" name="username" placeholder="GURU-001 atau nama Anda"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-code text-sm focus:outline-none focus:border-sky-400">
            </div>
            <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">Kata Sandi Pengajar (Password):</label>
                <input type="password" name="password" required placeholder="Default: guru123"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-code text-sm focus:outline-none focus:border-sky-400">
                <span class="text-[11px] font-code text-slate-400 mt-1 block">Default pengajar: <code class="text-amber-400">guru123</code></span>
            </div>
            <button type="submit" class="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-cyber font-bold text-sm tracking-wider shadow-lg shadow-sky-600/30 transition">
                <i class="fas fa-lock-open mr-2"></i> MASUK PANEL MONITORING
            </button>
        </form>

        <div class="mt-5 pt-4 border-t border-slate-800 text-center">
            <a href="{{ route('game.index') }}" class="text-xs font-code text-slate-400 hover:text-sky-300 transition">
                <i class="fas fa-arrow-left mr-1"></i> Kembali ke Halaman Game Siswa
            </a>
        </div>
    </div>
</body>
</html>
