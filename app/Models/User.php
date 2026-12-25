<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    /**
     * Nama tabel di database.
     */
    protected $table = 'users';

    /**
     * Kolom yang boleh diisi massal.
     * Sesuai skema database.sql: users
     */
    protected $fillable = [
        'nisn',
        'nama_lengkap',
        'password',
        'role',
        'sleuth_xp',
        'cyber_credits',
        'selected_character',
        'current_chapter',
        'accuracy_avg',
    ];

    /**
     * Atribut yang disembunyikan saat serialisasi ke JSON.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Cast tipe kolom.
     */
    protected $casts = [
        'password'        => 'hashed',
        'sleuth_xp'       => 'integer',
        'cyber_credits'   => 'integer',
        'current_chapter' => 'integer',
        'accuracy_avg'    => 'decimal:2',
    ];

    // Tabel users MEMILIKI kolom updated_at, jadi $timestamps = true (default)
    public $timestamps = true;

    // -------------------------------------------------------------------------
    // RELASI
    // -------------------------------------------------------------------------

    /**
     * Karakter-karakter yang telah dibuka oleh user (pivot via user_characters).
     */
    public function unlockedCharacters()
    {
        return $this->belongsToMany(
            Character::class,
            'user_characters',
            'user_id',
            'character_code',
            'id',
            'code'
        )->withPivot('unlocked_at');
    }

    /**
     * Karakter aktif yang sedang dipilih user.
     */
    public function selectedCharacter()
    {
        return $this->belongsTo(Character::class, 'selected_character', 'code');
    }

    /**
     * Riwayat log misi user.
     */
    public function missionLogs()
    {
        return $this->hasMany(MissionLog::class, 'user_id');
    }

    // -------------------------------------------------------------------------
    // HELPER: Pangkat Agen Berdasarkan Sleuth XP
    // -------------------------------------------------------------------------
    public function getAgentRank(): array
    {
        $xp = (int) $this->sleuth_xp;

        if ($xp >= 1500) {
            return ['name' => 'Elite Defender',       'level' => 4, 'badge_color' => '#0F172A'];
        }
        if ($xp >= 1000) {
            return ['name' => 'Cyber Investigator',   'level' => 3, 'badge_color' => '#0284C7'];
        }
        if ($xp >= 500) {
            return ['name' => 'Junior Analyst',       'level' => 2, 'badge_color' => '#06B6D4'];
        }

        return ['name' => 'Trainee', 'level' => 1, 'badge_color' => '#64748B'];
    }
}
