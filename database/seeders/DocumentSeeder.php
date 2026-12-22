<?php

namespace Database\Seeders;

use App\Models\Document;
use Illuminate\Database\Seeder;

class DocumentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $documents = [
            [
                'title' => 'Code on Wages 2019 - Comprehensive Employer Guide',
                'category' => 'Code on Wages 2019',
                'content_type' => 'document',
                'description' => 'Comprehensive guidance on wage definitions, calculation changes, registers, and payment rules under Code on Wages 2019.',
                'file_path' => '/assets/docs/gazette-of-india.pdf',
                'file_name' => 'code-on-wages-guide.pdf',
                'file_size' => '1.8 MB',
                'file_type' => 'pdf',
                'is_public' => true,
            ],
            [
                'title' => 'Code on Social Security 2020 - PF, ESIC & Benefits',
                'category' => 'Code on Social Security 2020',
                'content_type' => 'document',
                'description' => 'Official Gazette notification and operational manual for employee social security, ESIC coverage, and contribution requirements.',
                'file_path' => '/assets/docs/gazette-of-india.pdf',
                'file_name' => 'gazette-of-india.pdf',
                'file_size' => '2.4 MB',
                'file_type' => 'pdf',
                'is_public' => true,
            ],
            [
                'title' => 'Occupational Safety, Health and Working Conditions Code 2020 - Factory Guide',
                'category' => 'Occupational Safety, Health and Working Conditions Code 2020',
                'content_type' => 'document',
                'description' => 'Safety, health, and working environment standards for industrial units, factories, and contractors.',
                'file_path' => '/assets/docs/gazette-of-india.pdf',
                'file_name' => 'osh-working-conditions-guide.pdf',
                'file_size' => '3.1 MB',
                'file_type' => 'pdf',
                'is_public' => true,
            ],
            [
                'title' => 'Industrial Relations Code 2020 - Dispute & Standing Orders',
                'category' => 'Industrial Relations Code 2020',
                'content_type' => 'document',
                'description' => 'Statutory framework for workplace relations, bipartite mechanisms, model standing orders, and dispute resolution.',
                'file_path' => '/assets/docs/gazette-of-india.pdf',
                'file_name' => 'industrial-relations-handbook.pdf',
                'file_size' => '2.1 MB',
                'file_type' => 'pdf',
                'is_public' => true,
            ],
        ];

        // Clean and re-seed
        Document::truncate();

        foreach ($documents as $doc) {
            Document::create($doc);
        }
    }
}
