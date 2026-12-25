<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Lengkapi kolom tabel users dan buat tabel khusus game (characters,
     * user_characters, mission_logs) agar 100% kompatibel dengan PostgreSQL
     * (Neon / Railway) dan MySQL tanpa bergantung pada doctrine/dbal.
     */
    public function up(): void
    {
        // 1. Lengkapi tabel users bawaan Laravel
        if (Schema::hasTable('users')) {
            // Ubah kolom name & email menjadi nullable tanpa doctrine/dbal
            $driver = DB::getDriverName();
            if ($driver === 'pgsql') {
                if (Schema::hasColumn('users', 'name')) {
                    DB::statement('ALTER TABLE users ALTER COLUMN name DROP NOT NULL');
                }
                if (Schema::hasColumn('users', 'email')) {
                    DB::statement('ALTER TABLE users ALTER COLUMN email DROP NOT NULL');
                }
            } elseif (in_array($driver, ['mysql', 'mariadb'], true)) {
                if (Schema::hasColumn('users', 'name')) {
                    DB::statement('ALTER TABLE `users` MODIFY `name` VARCHAR(255) NULL');
                }
                if (Schema::hasColumn('users', 'email')) {
                    DB::statement('ALTER TABLE `users` MODIFY `email` VARCHAR(255) NULL');
                }
            }

            Schema::table('users', function (Blueprint $table) {
                if (!Schema::hasColumn('users', 'nisn')) {
                    $table->string('nisn', 50)->nullable()->unique();
                }
                if (!Schema::hasColumn('users', 'nama_lengkap')) {
                    $table->string('nama_lengkap', 150)->nullable();
                }
                if (!Schema::hasColumn('users', 'role')) {
                    $table->string('role', 20)->default('student');
                }
                if (!Schema::hasColumn('users', 'sleuth_xp')) {
                    $table->integer('sleuth_xp')->default(0);
                }
                if (!Schema::hasColumn('users', 'cyber_credits')) {
                    $table->integer('cyber_credits')->default(0);
                }
                if (!Schema::hasColumn('users', 'selected_character')) {
                    $table->string('selected_character', 20)->default('AG-01');
                }
                if (!Schema::hasColumn('users', 'current_chapter')) {
                    $table->integer('current_chapter')->default(0);
                }
                if (!Schema::hasColumn('users', 'accuracy_avg')) {
                    $table->decimal('accuracy_avg', 5, 2)->default(0.00);
                }
            });
        }

        // 2. Buat tabel characters jika belum ada
        if (!Schema::hasTable('characters')) {
            Schema::create('characters', function (Blueprint $table) {
                $table->id();
                $table->string('code', 20)->unique();
                $table->string('name', 100);
                $table->text('description')->nullable();
                $table->string('color_accent', 20)->default('#38BDF8');
                $table->integer('credit_cost')->default(0);
                $table->integer('min_chapter')->default(0);
                $table->decimal('min_accuracy', 5, 2)->default(0.00);
                $table->integer('min_xp')->default(0);
            });
        }

        // Lengkapi katalog karakter default secara aman (tidak menimpa/mereset data yang ada)
        if (Schema::hasTable('characters')) {
            DB::table('characters')->insertOrIgnore([
                [
                    'code'         => 'AG-01',
                    'name'         => 'Rookie Agent',
                    'description'  => 'Agen rekrutan standar Cyber HQ dengan perlengkapan pertahanan dasar.',
                    'color_accent' => '#38BDF8',
                    'credit_cost'  => 0,
                    'min_chapter'  => 0,
                    'min_accuracy' => 0.00,
                    'min_xp'       => 0,
                ],
                [
                    'code'         => 'AG-02',
                    'name'         => 'Net-Runner',
                    'description'  => 'Spesialis intersepsi lalu lintas jaringan dengan kacamata AR taktis.',
                    'color_accent' => '#06B6D4',
                    'credit_cost'  => 100,
                    'min_chapter'  => 0,
                    'min_accuracy' => 0.00,
                    'min_xp'       => 0,
                ],
                [
                    'code'         => 'AG-03',
                    'name'         => 'Crypto Specialist',
                    'description'  => 'Ahli dekripsi sandi dan analisis protokol keamanan tingkat lanjut.',
                    'color_accent' => '#8B5CF6',
                    'credit_cost'  => 0,
                    'min_chapter'  => 2,
                    'min_accuracy' => 80.00,
                    'min_xp'       => 0,
                ],
                [
                    'code'         => 'AG-04',
                    'name'         => 'Data Architect',
                    'description'  => 'Perancang struktur basis data relasional dan audit forensik arsip digital.',
                    'color_accent' => '#64748B',
                    'credit_cost'  => 250,
                    'min_chapter'  => 0,
                    'min_accuracy' => 0.00,
                    'min_xp'       => 0,
                ],
                [
                    'code'         => 'AG-05',
                    'name'         => 'Cyber Phantom',
                    'description'  => 'Agen elit investigasi siber dengan reputasi dan akurasi tertinggi.',
                    'color_accent' => '#0F172A',
                    'credit_cost'  => 0,
                    'min_chapter'  => 4,
                    'min_accuracy' => 0.00,
                    'min_xp'       => 1200,
                ],
            ]);
        }

        // 3. Buat tabel pivot user_characters jika belum ada
        if (!Schema::hasTable('user_characters')) {
            Schema::create('user_characters', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('user_id');
                $table->string('character_code', 20);
                $table->timestamp('unlocked_at')->nullable()->useCurrent();

                $table->foreign('user_id')
                    ->references('id')
                    ->on('users')
                    ->onDelete('cascade');
                $table->unique(['user_id', 'character_code'], 'user_characters_user_char_unique');
            });
        }

        // 4. Buat tabel mission_logs jika belum ada
        if (!Schema::hasTable('mission_logs')) {
            Schema::create('mission_logs', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('user_id');
                $table->integer('chapter');
                $table->string('badge_name', 100)->nullable();
                $table->decimal('accuracy_score', 5, 2)->default(0.00);
                $table->integer('xp_earned')->default(0);
                $table->integer('credits_earned')->default(0);
                $table->timestamp('completed_at')->nullable()->useCurrent();

                $table->foreign('user_id')
                    ->references('id')
                    ->on('users')
                    ->onDelete('cascade');
                $table->index(['user_id', 'chapter'], 'mission_logs_user_chapter_index');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('mission_logs');
        Schema::dropIfExists('user_characters');
        Schema::dropIfExists('characters');

        if (Schema::hasTable('users')) {
            $colsToDrop = array_values(array_filter([
                'nisn',
                'nama_lengkap',
                'role',
                'sleuth_xp',
                'cyber_credits',
                'selected_character',
                'current_chapter',
                'accuracy_avg',
            ], fn ($col) => Schema::hasColumn('users', $col)));

            if (!empty($colsToDrop)) {
                Schema::table('users', function (Blueprint $table) use ($colsToDrop) {
                    $table->dropColumn($colsToDrop);
                });
            }
        }
    }
};
