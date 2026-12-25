<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Character;
use App\Models\UserCharacter;
use App\Models\MissionLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class GameController extends Controller
{
    /**
     * Menampilkan halaman utama game (views/game.blade.php).
     * Menyertakan CSRF token yang akan digunakan oleh JS fetch().
     */
    public function index()
    {
        return view('game');
    }
}
