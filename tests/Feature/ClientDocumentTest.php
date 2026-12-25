<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\ClientDocument;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ClientDocumentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_super_admin_can_create_client_and_client_can_upload_to_active_month_but_cannot_delete(): void
    {
        Storage::fake('local');

        $superAdmin = User::factory()->create(['email' => 'super@example.com']);
        $superAdmin->assignRole('Super Admin');

        $admin = User::factory()->create(['email' => 'admin@example.com']);
        $admin->assignRole('Admin');

        // Super Admin creates a client
        $createRes = $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/clients', [
                'name' => 'Alpha Textiles Pvt Ltd',
                'contact_person' => 'Ramesh Shah',
                'email' => 'alpha@example.com',
                'password' => 'secret123',
                'phone' => '9876543210',
            ]);

        $createRes->assertCreated()
            ->assertJsonPath('data.name', 'Alpha Textiles Pvt Ltd')
            ->assertJsonPath('data.folder_slug', 'Alpha Textiles Pvt Ltd');

        $client = Client::firstOrFail();
        $clientUser = $client->user;
        $this->assertTrue($clientUser->hasRole('Client'));

        // Client can fetch meta and active months (previous & current, >= 2026-11)
        $metaRes = $this->actingAs($clientUser, 'sanctum')
            ->getJson('/api/client-documents/meta');

        $metaRes->assertOk();
        $activeMonths = $metaRes->json('data.active_months');
        $this->assertNotEmpty($activeMonths);
        $this->assertLessThanOrEqual(2, count($activeMonths));
        foreach ($activeMonths as $m) {
            $this->assertGreaterThanOrEqual('2026-11', $m['month']);
        }

        $targetMonth = $activeMonths[0];

        // Client CANNOT upload to a month outside active window (before Nov 2026)
        $this->actingAs($clientUser, 'sanctum')
            ->postJson('/api/client-documents', [
                'month' => '2026-10',
                'title' => 'Old Oct Doc',
                'category' => 'PF / ESIC',
                'file' => UploadedFile::fake()->create('oct.pdf', 100, 'application/pdf'),
            ])
            ->assertUnprocessable();

        // Client CANNOT upload unsupported file types (only pdf, doc, docx, xls, xlsx allowed)
        $this->actingAs($clientUser, 'sanctum')
            ->postJson('/api/client-documents', [
                'month' => $targetMonth['month'],
                'title' => 'Image Not Allowed',
                'category' => 'PF / ESIC',
                'file' => UploadedFile::fake()->image('photo.png'),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['file']);

        // Client CAN upload to active month, stored under client name + month folder
        $uploadRes = $this->actingAs($clientUser, 'sanctum')
            ->post('/api/client-documents', [
                'month' => $targetMonth['month'],
                'title' => 'PF Challan',
                'category' => 'PF / ESIC',
                'file' => UploadedFile::fake()->create('pf-challan.pdf', 120, 'application/pdf'),
            ]);

        $uploadRes->assertCreated();
        $doc = ClientDocument::firstOrFail();
        $expectedFolder = "client_documents/{$client->folder_slug}/{$targetMonth['folder']}";
        $this->assertSame($expectedFolder, $doc->folder_path);
        Storage::disk('local')->assertExists($doc->file_path);

        // Client CANNOT access admin /api/clients or delete their uploaded document
        $this->actingAs($clientUser, 'sanctum')->getJson('/api/clients')->assertForbidden();
        $this->actingAs($clientUser, 'sanctum')->deleteJson("/api/client-documents/{$doc->id}")->assertForbidden();

        // Regular Admin CANNOT delete client document either
        $this->actingAs($admin, 'sanctum')->deleteJson("/api/client-documents/{$doc->id}")->assertForbidden();

        // Super Admin CAN view client folder and delete the document
        $this->actingAs($superAdmin, 'sanctum')
            ->getJson("/api/clients/{$client->id}")
            ->assertOk()
            ->assertJsonPath('data.client.id', $client->id);

        $this->actingAs($superAdmin, 'sanctum')
            ->deleteJson("/api/client-documents/{$doc->id}")
            ->assertOk();

        $this->assertDatabaseCount('client_documents', 0);
        Storage::disk('local')->assertMissing($doc->file_path);
    }

    public function test_client_only_sees_previous_and_current_month_documents(): void
    {
        $user = User::factory()->create(['email' => 'beta@example.com']);
        $user->assignRole('Client');

        $client = Client::create([
            'user_id' => $user->id,
            'name' => 'Beta Logistics',
            'folder_slug' => 'Beta Logistics',
            'email' => 'beta@example.com',
            'is_active' => true,
        ]);

        $activeKeys = ClientDocument::activeMonthKeys();
        $currentKey = end($activeKeys);

        ClientDocument::create([
            'client_id' => $client->id,
            'uploaded_by' => $user->id,
            'month' => $currentKey,
            'month_label' => ClientDocument::monthMeta($currentKey)['label'],
            'folder_path' => "client_documents/{$client->folder_slug}/".ClientDocument::monthMeta($currentKey)['folder'],
            'title' => 'Active Month Doc',
            'category' => 'Tax & GST',
            'file_path' => 'client_documents/Beta Logistics/active.pdf',
            'file_name' => 'active.pdf',
        ]);

        ClientDocument::create([
            'client_id' => $client->id,
            'uploaded_by' => $user->id,
            'month' => '2026-09',
            'month_label' => 'September 2026',
            'folder_path' => "client_documents/{$client->folder_slug}/2026-09 (September 2026)",
            'title' => 'Older Archived Doc',
            'category' => 'Tax & GST',
            'file_path' => 'client_documents/Beta Logistics/old.pdf',
            'file_name' => 'old.pdf',
        ]);

        $res = $this->actingAs($user, 'sanctum')->getJson('/api/client-documents');
        $res->assertOk();
        $titles = collect($res->json('data'))->pluck('title')->all();

        $this->assertSame(['Active Month Doc'], $titles);
    }

    public function test_preview_endpoint_returns_structured_preview_for_pdf_and_xlsx_and_enforces_access(): void
    {
        Storage::fake('local');

        $superAdmin = User::factory()->create(['email' => 'super-prev@example.com']);
        $superAdmin->assignRole('Super Admin');

        $owner = User::factory()->create(['email' => 'owner-prev@example.com']);
        $owner->assignRole('Client');

        $otherClient = User::factory()->create(['email' => 'other-prev@example.com']);
        $otherClient->assignRole('Client');

        $client = Client::create([
            'user_id' => $owner->id,
            'name' => 'Preview Corp',
            'folder_slug' => 'Preview Corp',
            'email' => 'owner-prev@example.com',
            'is_active' => true,
        ]);

        $activeKeys = ClientDocument::activeMonthKeys();
        $currentKey = end($activeKeys);

        // 1. PDF preview check
        $pdfPath = 'client_documents/Preview Corp/sample.pdf';
        Storage::disk('local')->put($pdfPath, "%PDF-1.4\n%%EOF");
        $pdfDoc = ClientDocument::create([
            'client_id' => $client->id,
            'uploaded_by' => $owner->id,
            'month' => $currentKey,
            'month_label' => ClientDocument::monthMeta($currentKey)['label'],
            'folder_path' => "client_documents/{$client->folder_slug}/".ClientDocument::monthMeta($currentKey)['folder'],
            'title' => 'Sample PDF',
            'category' => 'Tax & GST',
            'file_path' => $pdfPath,
            'file_name' => 'sample.pdf',
            'mime_type' => 'application/pdf',
        ]);

        $this->actingAs($owner, 'sanctum')
            ->getJson("/api/client-documents/{$pdfDoc->id}/preview")
            ->assertOk()
            ->assertJsonPath('data.kind', 'pdf');

        // Other client cannot preview
        $this->actingAs($otherClient, 'sanctum')
            ->getJson("/api/client-documents/{$pdfDoc->id}/preview")
            ->assertForbidden();

        // 2. Minimal XLSX preview check
        $xlsxRelPath = 'client_documents/Preview Corp/sheet.xlsx';
        $xlsxFullPath = Storage::disk('local')->path($xlsxRelPath);
        @mkdir(dirname($xlsxFullPath), 0777, true);

        $zip = new \ZipArchive();
        $this->assertTrue($zip->open($xlsxFullPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) === true);
        $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/></Types>');
        $zip->addFromString('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Summary" sheetId="1" r:id="rId1"/></sheets></workbook>');
        $zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>');
        $zip->addFromString('xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Employee</t></is></c><c r="B1"><v>1200</v></c></row></sheetData></worksheet>');
        $zip->close();

        $xlsxDoc = ClientDocument::create([
            'client_id' => $client->id,
            'uploaded_by' => $owner->id,
            'month' => $currentKey,
            'month_label' => ClientDocument::monthMeta($currentKey)['label'],
            'folder_path' => "client_documents/{$client->folder_slug}/".ClientDocument::monthMeta($currentKey)['folder'],
            'title' => 'Sample Sheet',
            'category' => 'Payroll',
            'file_path' => $xlsxRelPath,
            'file_name' => 'sheet.xlsx',
            'mime_type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);

        $this->actingAs($superAdmin, 'sanctum')
            ->getJson("/api/client-documents/{$xlsxDoc->id}/preview")
            ->assertOk()
            ->assertJsonPath('data.kind', 'xlsx')
            ->assertJsonPath('data.sheets.0.name', 'Summary')
            ->assertJsonPath('data.sheets.0.rows.0.0', 'Employee')
            ->assertJsonPath('data.sheets.0.rows.0.1', '1200');
    }

    public function test_chunked_upload_supports_resume_and_idempotent_finalize(): void
    {
        Storage::fake('local');

        $clientUser = User::factory()->create(['email' => 'chunk-client@example.com']);
        $clientUser->assignRole('Client');

        $client = Client::create([
            'user_id' => $clientUser->id,
            'name' => 'Chunked Corp',
            'folder_slug' => 'Chunked Corp',
            'email' => 'chunk-client@example.com',
            'is_active' => true,
        ]);

        $otherUser = User::factory()->create(['email' => 'other-chunk@example.com']);
        $otherUser->assignRole('Client');
        Client::create([
            'user_id' => $otherUser->id,
            'name' => 'Other Chunk Corp',
            'folder_slug' => 'Other Chunk Corp',
            'email' => 'other-chunk@example.com',
            'is_active' => true,
        ]);

        $activeKeys = ClientDocument::activeMonthKeys();
        $currentKey = end($activeKeys);

        // Build a valid 1500-byte PDF across 2 chunks (chunk_size = 1024)
        $pdfContent = "%PDF-1.4\n%Chunked test payload\n".str_repeat('A', 1460)."\n%%EOF";
        $totalSize = strlen($pdfContent);
        $chunkSize = 1024;
        $part0 = substr($pdfContent, 0, $chunkSize);
        $part1 = substr($pdfContent, $chunkSize);

        $initRes = $this->actingAs($clientUser, 'sanctum')->postJson('/api/client-documents/uploads/init', [
            'month' => $currentKey,
            'title' => 'Large Compliance File',
            'category' => 'PF / ESIC',
            'file_name' => 'large-compliance.pdf',
            'file_size' => $totalSize,
            'chunk_size' => $chunkSize,
            'total_chunks' => 2,
        ]);
        $initRes->assertCreated();
        $uploadId = $initRes->json('data.upload_id');

        // Upload chunk 0 (and repeat chunk 0 to verify idempotent chunk overwrite)
        $chunkFile0 = UploadedFile::fake()->createWithContent('chunk_0.part', $part0);
        $this->actingAs($clientUser, 'sanctum')->post("/api/client-documents/uploads/{$uploadId}/chunk", [
            'chunk_index' => 0,
            'chunk' => $chunkFile0,
        ])->assertOk()->assertJsonPath('data.uploaded_count', 1);

        $chunkFile0Retry = UploadedFile::fake()->createWithContent('chunk_0.part', $part0);
        $this->actingAs($clientUser, 'sanctum')->post("/api/client-documents/uploads/{$uploadId}/chunk", [
            'chunk_index' => 0,
            'chunk' => $chunkFile0Retry,
        ])->assertOk()->assertJsonPath('data.uploaded_count', 1);

        // Other client cannot touch or inspect this upload session
        $this->actingAs($otherUser, 'sanctum')
            ->getJson("/api/client-documents/uploads/{$uploadId}")
            ->assertForbidden();

        // Resuming with the same upload_id reports chunk 0 already saved
        $this->actingAs($clientUser, 'sanctum')->postJson('/api/client-documents/uploads/init', [
            'month' => $currentKey,
            'title' => 'Large Compliance File',
            'category' => 'PF / ESIC',
            'file_name' => 'large-compliance.pdf',
            'file_size' => $totalSize,
            'chunk_size' => $chunkSize,
            'total_chunks' => 2,
            'upload_id' => $uploadId,
        ])->assertOk()->assertJsonPath('data.uploaded_chunks', [0]);

        // Finalize before chunk 1 arrives returns 422 with missing_chunks: [1]
        $this->actingAs($clientUser, 'sanctum')
            ->postJson("/api/client-documents/uploads/{$uploadId}/finalize")
            ->assertStatus(422)
            ->assertJsonPath('missing_chunks', [1]);

        // Upload remaining chunk 1
        $chunkFile1 = UploadedFile::fake()->createWithContent('chunk_1.part', $part1);
        $this->actingAs($clientUser, 'sanctum')->post("/api/client-documents/uploads/{$uploadId}/chunk", [
            'chunk_index' => 1,
            'chunk' => $chunkFile1,
        ])->assertOk()->assertJsonPath('data.uploaded_count', 2);

        // Finalize creates exactly 1 ClientDocument and cleans up temp chunks
        $final1 = $this->actingAs($clientUser, 'sanctum')
            ->postJson("/api/client-documents/uploads/{$uploadId}/finalize");
        $final1->assertCreated()->assertJsonPath('data.upload_id', $uploadId);
        $docId = $final1->json('data.id');
        $docPath = $final1->json('data.file_path');

        Storage::disk('local')->assertExists($docPath);
        $this->assertSame($pdfContent, Storage::disk('local')->get($docPath));
        Storage::disk('local')->assertMissing("upload_chunks/{$uploadId}/chunk_0.part");

        // Repeating finalize is idempotent and returns the same document without creating duplicates
        $final2 = $this->actingAs($clientUser, 'sanctum')
            ->postJson("/api/client-documents/uploads/{$uploadId}/finalize");
        $final2->assertOk()->assertJsonPath('data.id', $docId);
        $this->assertDatabaseCount('client_documents', 1);
    }

    public function test_chunked_upload_rejects_disguised_invalid_mime_on_finalize(): void
    {
        Storage::fake('local');

        $clientUser = User::factory()->create(['email' => 'mime-chunk@example.com']);
        $clientUser->assignRole('Client');

        Client::create([
            'user_id' => $clientUser->id,
            'name' => 'Mime Corp',
            'folder_slug' => 'Mime Corp',
            'email' => 'mime-chunk@example.com',
            'is_active' => true,
        ]);

        $activeKeys = ClientDocument::activeMonthKeys();
        $currentKey = end($activeKeys);

        // Plain HTML/script bytes disguised with a .pdf extension
        $fakeContent = '<html><script>alert(1)</script>'.str_repeat('X', 1100).'</html>';
        $init = $this->actingAs($clientUser, 'sanctum')->postJson('/api/client-documents/uploads/init', [
            'month' => $currentKey,
            'title' => 'Disguised File',
            'category' => 'Other',
            'file_name' => 'malicious.pdf',
            'file_size' => strlen($fakeContent),
            'chunk_size' => 2048,
            'total_chunks' => 1,
        ])->assertCreated();

        $uploadId = $init->json('data.upload_id');
        $chunk = UploadedFile::fake()->createWithContent('chunk_0.part', $fakeContent);

        $this->actingAs($clientUser, 'sanctum')->post("/api/client-documents/uploads/{$uploadId}/chunk", [
            'chunk_index' => 0,
            'chunk' => $chunk,
        ])->assertOk();

        $this->actingAs($clientUser, 'sanctum')
            ->postJson("/api/client-documents/uploads/{$uploadId}/finalize")
            ->assertStatus(422);

        $this->assertDatabaseCount('client_documents', 0);
    }

    public function test_documents_are_ordered_latest_first_by_default(): void
    {
        $superAdmin = User::factory()->create(['email' => 'super-order@example.com']);
        $superAdmin->assignRole('Super Admin');

        $clientUser = User::factory()->create(['email' => 'client-order@example.com']);
        $clientUser->assignRole('Client');

        $client = Client::create([
            'user_id' => $clientUser->id,
            'name' => 'Order Corp',
            'folder_slug' => 'Order Corp',
            'email' => 'client-order@example.com',
            'is_active' => true,
        ]);

        $activeKeys = ClientDocument::activeMonthKeys();
        $prevKey = $activeKeys[0];
        $currKey = end($activeKeys);

        $olderCurr = ClientDocument::create([
            'client_id' => $client->id,
            'uploaded_by' => $clientUser->id,
            'month' => $currKey,
            'month_label' => ClientDocument::monthMeta($currKey)['label'],
            'folder_path' => "client_documents/{$client->folder_slug}/".ClientDocument::monthMeta($currKey)['folder'],
            'title' => 'First Uploaded Doc',
            'category' => 'Tax & GST',
            'file_path' => 'client_documents/Order Corp/first.pdf',
            'file_name' => 'first.pdf',
        ]);
        $olderCurr->forceFill(['created_at' => now()->subMinutes(10)])->save();

        $newerPrev = ClientDocument::create([
            'client_id' => $client->id,
            'uploaded_by' => $clientUser->id,
            'month' => $prevKey,
            'month_label' => ClientDocument::monthMeta($prevKey)['label'],
            'folder_path' => "client_documents/{$client->folder_slug}/".ClientDocument::monthMeta($prevKey)['folder'],
            'title' => 'Latest Uploaded Doc',
            'category' => 'Tax & GST',
            'file_path' => 'client_documents/Order Corp/latest.pdf',
            'file_name' => 'latest.pdf',
        ]);
        $newerPrev->forceFill(['created_at' => now()])->save();

        // Client endpoint puts latest uploaded doc first even if it belongs to previous month
        $clientRes = $this->actingAs($clientUser, 'sanctum')->getJson('/api/client-documents')->assertOk();
        $this->assertSame(['Latest Uploaded Doc', 'First Uploaded Doc'], collect($clientRes->json('data'))->pluck('title')->all());

        // Super Admin /clients/{id} endpoint loads cleanly with documents inside folders ordered latest-first
        $this->actingAs($superAdmin, 'sanctum')
            ->getJson("/api/clients/{$client->id}")
            ->assertOk()
            ->assertJsonPath('data.client.id', $client->id);
    }

    public function test_super_admin_can_manage_document_categories_in_settings_and_clients_see_active_ones(): void
    {
        Storage::fake('local');

        $superAdmin = User::factory()->create(['email' => 'super-cat@example.com']);
        $superAdmin->assignRole('Super Admin');

        $admin = User::factory()->create(['email' => 'admin-cat@example.com']);
        $admin->assignRole('Admin');

        $clientUser = User::factory()->create(['email' => 'client-cat@example.com']);
        $clientUser->assignRole('Client');
        Client::create([
            'user_id' => $clientUser->id,
            'name' => 'Cat Corp',
            'folder_slug' => 'Cat Corp',
            'email' => 'client-cat@example.com',
            'is_active' => true,
        ]);

        // Client and regular Admin cannot create categories
        $this->actingAs($clientUser, 'sanctum')
            ->postJson('/api/client-document-categories', ['name' => 'Unauthorized Cat'])
            ->assertForbidden();
        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/client-document-categories', ['name' => 'Unauthorized Cat'])
            ->assertForbidden();

        // Super Admin creates a custom category
        $createRes = $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/client-document-categories', ['name' => 'ESIC Challan'])
            ->assertCreated()
            ->assertJsonPath('data.name', 'ESIC Challan');
        $categoryId = $createRes->json('data.id');

        // Duplicate (case-insensitive) is rejected
        $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/client-document-categories', ['name' => 'esic challan'])
            ->assertStatus(422);

        // Super Admin sees it in settings list; Client sees it in meta categories
        $this->actingAs($superAdmin, 'sanctum')
            ->getJson('/api/client-document-categories')
            ->assertOk()
            ->assertJsonFragment(['name' => 'ESIC Challan']);

        $metaRes = $this->actingAs($clientUser, 'sanctum')
            ->getJson('/api/client-documents/meta')
            ->assertOk();
        $this->assertContains('ESIC Challan', $metaRes->json('data.categories'));

        // Client uploads with the new category
        $activeKeys = ClientDocument::activeMonthKeys();
        $currentKey = end($activeKeys);
        $file = UploadedFile::fake()->create('esic.pdf', 100, 'application/pdf');

        $uploadRes = $this->actingAs($clientUser, 'sanctum')->post('/api/client-documents', [
            'month' => $currentKey,
            'title' => 'ESIC Monthly Return',
            'category' => 'ESIC Challan',
            'file' => $file,
        ])->assertCreated();
        $docId = $uploadRes->json('data.id');

        // Cannot delete a category in use
        $this->actingAs($superAdmin, 'sanctum')
            ->deleteJson("/api/client-document-categories/{$categoryId}")
            ->assertStatus(422);

        // Renaming updates existing document categories cleanly
        $this->actingAs($superAdmin, 'sanctum')
            ->putJson("/api/client-document-categories/{$categoryId}", [
                'name' => 'ESIC Returns',
                'is_active' => true,
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'ESIC Returns');

        $this->assertDatabaseHas('client_documents', [
            'id' => $docId,
            'category' => 'ESIC Returns',
        ]);

        // Deactivating hides it from client meta & blocks new uploads under it
        $this->actingAs($superAdmin, 'sanctum')
            ->putJson("/api/client-document-categories/{$categoryId}", [
                'name' => 'ESIC Returns',
                'is_active' => false,
            ])
            ->assertOk();

        $metaAfter = $this->actingAs($clientUser, 'sanctum')
            ->getJson('/api/client-documents/meta')
            ->assertOk();
        $this->assertNotContains('ESIC Returns', $metaAfter->json('data.categories'));

        // Unused category can be deleted
        $unused = $this->actingAs($superAdmin, 'sanctum')
            ->postJson('/api/client-document-categories', ['name' => 'Temp Category'])
            ->assertCreated();
        $this->actingAs($superAdmin, 'sanctum')
            ->deleteJson('/api/client-document-categories/'.$unused->json('data.id'))
            ->assertOk();
    }

    public function test_document_title_is_optional_and_defaults_to_filename(): void
    {
        Storage::fake('local');

        $clientUser = User::factory()->create(['email' => 'notitle@example.com']);
        $clientUser->assignRole('Client');
        Client::create([
            'user_id' => $clientUser->id,
            'name' => 'NoTitle Corp',
            'folder_slug' => 'NoTitle Corp',
            'email' => 'notitle@example.com',
            'is_active' => true,
        ]);

        $activeKeys = ClientDocument::activeMonthKeys();
        $currentKey = end($activeKeys);

        $file = UploadedFile::fake()->create('monthly_salary_register.pdf', 100, 'application/pdf');
        $res = $this->actingAs($clientUser, 'sanctum')->post('/api/client-documents', [
            'month' => $currentKey,
            'category' => 'PF / ESIC',
            'file' => $file,
        ])->assertCreated();

        $this->assertSame('monthly salary register', $res->json('data.title'));

        // Also optional for chunked upload init
        $init = $this->actingAs($clientUser, 'sanctum')->postJson('/api/client-documents/uploads/init', [
            'month' => $currentKey,
            'category' => 'PF / ESIC',
            'file_name' => 'epf_challan-dec.pdf',
            'file_size' => 1500,
            'chunk_size' => 2048,
            'total_chunks' => 1,
        ])->assertCreated();

        $this->assertDatabaseHas('client_upload_sessions', [
            'upload_id' => $init->json('data.upload_id'),
            'title' => 'epf challan dec',
        ]);
    }
}
