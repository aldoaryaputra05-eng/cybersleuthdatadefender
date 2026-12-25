<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Character extends Model
{
    use HasFactory;

    /**
     * Nama tabel di database.
     */
    protected $table = 'characters';

    /**
     * Primary key tabel.
     */
    protected $primaryKey = 'id';

    /**
     * Tabel characters tidak memiliki kolom updated_at, matikan timestamps Eloquent.
     */
    public $timestamps = false;

    /**
     * Kolom yang boleh diisi massal.
     */
    protected $fillable = [
        'code',
        'name',
        'description',
        'color_accent',
        'credit_cost',
        'min_chapter',
        'min_accuracy',
        'min_xp',
    ];

    /**
     * Cast tipe kolom.
     */
    protected $casts = [
        'credit_cost'  => 'integer',
        'min_chapter'  => 'integer',
        'min_accuracy' => 'decimal:2',
        'min_xp'       => 'integer',
    ];

    // -------------------------------------------------------------------------
    // RELASI
    // -------------------------------------------------------------------------

    /**
     * User yang telah membuka karakter ini.
     */
    public function owners()
    {
        return $this->belongsToMany(
            User::class,
            'user_characters',
            'character_code',
            'user_id',
            'code',
            'id'
        )->withPivot('unlocked_at');
    }
}