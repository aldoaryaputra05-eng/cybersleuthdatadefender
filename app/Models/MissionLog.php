<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class MissionLog extends Model
{
    use HasFactory;

    /**
     * Nama tabel di database.
     */
    protected $table = 'mission_logs';

    /**
     * Tabel mission_logs tidak memiliki kolom updated_at,
     * hanya completed_at (setara created_at).
     * Matikan timestamps Eloquent standar.
     */
    public $timestamps = false;

    /**
     * Kolom yang boleh diisi massal.
     */
    protected $fillable = [
        'user_id',
        'chapter',
        'badge_name',
        'accuracy_score',
        'xp_earned',
        'credits_earned',
        'completed_at',
    ];

    /**
     * Cast tipe kolom.
     */
    protected $casts = [
        'user_id'        => 'integer',
        'chapter'        => 'integer',
        'accuracy_score' => 'decimal:2',
        'xp_earned'      => 'integer',
        'credits_earned' => 'integer',
        'completed_at'   => 'datetime',
    ];

    // -------------------------------------------------------------------------
    // RELASI
    // -------------------------------------------------------------------------

    /**
     * User pemilik log ini.
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
