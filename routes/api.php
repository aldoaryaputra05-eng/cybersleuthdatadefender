<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\GameApiController;

/*
|--------------------------------------------------------------------------
| API Routes — Cyber Sleuth: Data Defender
|--------------------------------------------------------------------------
|
| Semua endpoint di sini mendapat prefix /api secara otomatis
| dari RouteServiceProvider.
|
| CATATAN CSRF:
|   Route API menggunakan middleware group 'api' yang TIDAK memiliki
|   VerifyCsrfToken secara default. Namun karena game menggunakan
|   session PHP (bukan token Sanctum), kita perlu menambahkan
|   middleware 'web' agar session tersedia dan CSRF diterima dari JS.
|
|   Strategi yang digunakan: route API bergabung ke middleware 'web'
|   sehingga CSRF token dari <meta name="csrf-token"> dapat divalidasi.
|   JS mengirimkan header X-CSRF-TOKEN pada setiap request.
|
*/

Route::middleware('web')->group(function () {

    // -------------------------------------------------------------------------
    // AUTH: Login, cek sesi, logout
    // GET  /api/auth?action=session|check
    // POST /api/auth  (body: { action: 'login'|'logout', ... })
    // -------------------------------------------------------------------------
    Route::match(['get', 'post'], '/auth', [GameApiController::class, 'auth'])
        ->name('api.auth');

    // -------------------------------------------------------------------------
    // CHARACTER: Daftar, pilih, beli/unlock karakter
    // GET  /api/character?action=list
    // POST /api/character  (body: { action: 'select'|'unlock'|'buy', character_code })
    // -------------------------------------------------------------------------
    Route::match(['get', 'post'], '/character', [GameApiController::class, 'character'])
        ->name('api.character');

    // -------------------------------------------------------------------------
    // LEADERBOARD: Top 10 kelas
    // GET  /api/leaderboard
    // -------------------------------------------------------------------------
    Route::get('/leaderboard', [GameApiController::class, 'leaderboard'])
        ->name('api.leaderboard');

    // -------------------------------------------------------------------------
    // SAVE PROGRESS: Simpan hasil misi chapter
    // POST /api/save-progress  (body: { chapter, accuracy_score, xp_earned, ... })
    // -------------------------------------------------------------------------
    Route::post('/save-progress', [GameApiController::class, 'saveProgress'])
        ->name('api.save-progress');

    // -------------------------------------------------------------------------
    // GAME STATE: Ambil state game terkini (dipakai handleStartMission di JS)
    // GET  /api/game?action=state
    // -------------------------------------------------------------------------
    Route::get('/game', [GameApiController::class, 'gameState'])
        ->name('api.game');
});
