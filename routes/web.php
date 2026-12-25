<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\GameController;
use App\Http\Controllers\AdminController;

/*
|--------------------------------------------------------------------------
| Web Routes — Cyber Sleuth: Data Defender
|--------------------------------------------------------------------------
|
| Halaman publik game (/) dan dashboard guru (/admin).
| Semua route di sini mendapatkan middleware 'web' (session, CSRF, dll.).
|
*/

// -------------------------------------------------------------------------
// HALAMAN UTAMA GAME SISWA
// -------------------------------------------------------------------------

Route::get('/', [GameController::class, 'index'])->name('game.index');

// -------------------------------------------------------------------------
// PANEL MONITORING GURU (ADMIN)
// -------------------------------------------------------------------------

Route::prefix('admin')->name('admin.')->group(function () {

    // Dashboard utama (memerlukan session is_teacher_auth)
    Route::get('/', [AdminController::class, 'index'])->name('index');

    // Form login guru
    Route::get('/login', [AdminController::class, 'loginForm'])->name('login');

    // Proses login guru
    Route::post('/login', [AdminController::class, 'login'])->name('login.post');

    // Logout guru
    Route::get('/logout', [AdminController::class, 'logout'])->name('logout');

    // Export rekap nilai CSV
    Route::get('/export-csv', [AdminController::class, 'exportCsv'])->name('export-csv');

    // Reset sesi kelas (POST, dilindungi CSRF otomatis)
    Route::post('/reset-class', [AdminController::class, 'resetClass'])->name('reset-class');
});
