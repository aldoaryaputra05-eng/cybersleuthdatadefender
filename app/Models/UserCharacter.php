<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class UserCharacter extends Model
{
    use HasFactory;

    /**
     * Nama tabel di database.
     */
    protected $table = 'user_characters';

    /**
     * Tabel user_characters tidak memiliki updated_at,
     * hanya unlocked_at (setara created_at).
     * Matikan timestamps Eloquent standar.
     */
    public $timestamps = false;

    /**
     * Kolom yang boleh diisi massal.
     */
    protected $fillable = [
        'user_id',
        'character_code',
        'unlocked_at',
    ];

    /**
     * Cast tipe kolom.
     */
    protected $casts = [
        'user_id'      => 'integer',
        'unlocked_at'  => 'datetime',
    ];

    // -------------------------------------------------------------------------
    // RELASI
    // -------------------------------------------------------------------------

    /**
     * Pemilik (user) dari entri ini.
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Karakter yang terkait pada entri ini.
     */
    public function characters()
    {
        return $this->belongsToMany(Character::class, 'user_characters', 'user_id', 'character_code', 'id', 'code')
                    ->withPivot('unlocked_at');
    }
}
