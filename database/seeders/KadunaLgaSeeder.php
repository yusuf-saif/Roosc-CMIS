<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class KadunaLgaSeeder extends Seeder
{
    public function run(): void
    {
        $lgas = [
            ['name' => 'Birnin Gwari', 'code' => 'KD-BGW', 'senatorial_zone' => 'Kaduna Central'],
            ['name' => 'Chikun', 'code' => 'KD-CHK', 'senatorial_zone' => 'Kaduna Central'],
            ['name' => 'Giwa', 'code' => 'KD-GWA', 'senatorial_zone' => 'Kaduna Central'],
            ['name' => 'Igabi', 'code' => 'KD-IGB', 'senatorial_zone' => 'Kaduna Central'],
            ['name' => 'Ikara', 'code' => 'KD-IKR', 'senatorial_zone' => 'Kaduna North'],
            ['name' => 'Jaba', 'code' => 'KD-JBA', 'senatorial_zone' => 'Kaduna South'],
            ['name' => 'Jema'a', 'code' => 'KD-JMA', 'senatorial_zone' => 'Kaduna South'],
            ['name' => 'Kachia', 'code' => 'KD-KCH', 'senatorial_zone' => 'Kaduna South'],
            ['name' => 'Kaduna North', 'code' => 'KD-KDN', 'senatorial_zone' => 'Kaduna Central'],
            ['name' => 'Kaduna South', 'code' => 'KD-KDS', 'senatorial_zone' => 'Kaduna Central'],
            ['name' => 'Kagarko', 'code' => 'KD-KGK', 'senatorial_zone' => 'Kaduna South'],
            ['name' => 'Kajuru', 'code' => 'KD-KJR', 'senatorial_zone' => 'Kaduna Central'],
            ['name' => 'Kaura', 'code' => 'KD-KRA', 'senatorial_zone' => 'Kaduna South'],
            ['name' => 'Kauru', 'code' => 'KD-KRU', 'senatorial_zone' => 'Kaduna North'],
            ['name' => 'Kubau', 'code' => 'KD-KBU', 'senatorial_zone' => 'Kaduna North'],
            ['name' => 'Kudan', 'code' => 'KD-KDN2', 'senatorial_zone' => 'Kaduna North'],
            ['name' => 'Lere', 'code' => 'KD-LRE', 'senatorial_zone' => 'Kaduna North'],
            ['name' => 'Makarfi', 'code' => 'KD-MKF', 'senatorial_zone' => 'Kaduna North'],
            ['name' => 'Sabon Gari', 'code' => 'KD-SBG', 'senatorial_zone' => 'Kaduna North'],
            ['name' => 'Sanga', 'code' => 'KD-SNG', 'senatorial_zone' => 'Kaduna South'],
            ['name' => 'Soba', 'code' => 'KD-SBA', 'senatorial_zone' => 'Kaduna North'],
            ['name' => 'Zangon Kataf', 'code' => 'KD-ZKT', 'senatorial_zone' => 'Kaduna South'],
            ['name' => 'Zaria', 'code' => 'KD-ZRA', 'senatorial_zone' => 'Kaduna North'],
        ];

        $now = now();
        foreach ($lgas as $lga) {
            DB::table('lgas')->updateOrInsert(
                ['code' => $lga['code']],
                array_merge($lga, ['created_at' => $now, 'updated_at' => $now])
            );
        }
    }
}
