<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ParticipantController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\OrganizationController;
use App\Http\Controllers\Api\OrganizationFieldController;
use App\Http\Controllers\Api\OrganizationSubmissionController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\PublicFormController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\ClientDocumentCategoryController;
use App\Http\Controllers\Api\ClientDocumentController;
use App\Http\Controllers\Api\ClientDocumentUploadController;

Route::post('/login/check-email', [AuthController::class, 'checkEmail'])->middleware('throttle:15,1');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/client/forgot-password', [AuthController::class, 'clientForgotPassword'])->middleware('throttle:5,1');
Route::post('/client/reset-password', [AuthController::class, 'clientResetPassword'])->middleware('throttle:10,1');
Route::post('/participants', [ParticipantController::class, 'store']);
Route::get('/companies', [ParticipantController::class, 'companies']); // Fallback if still using dropdown

// Public Documents endpoints
Route::get('/documents', [DocumentController::class, 'index']);
Route::get('/documents/stats', [DocumentController::class, 'stats']);

// Organization ke public registration forms
Route::get('/forms/{slug}', [PublicFormController::class, 'show']);
Route::post('/forms/{slug}', [PublicFormController::class, 'submit'])->middleware('throttle:30,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Document Management write endpoints
    Route::post('/documents', [DocumentController::class, 'store'])->middleware('permission:documents.create');
    Route::delete('/documents/{id}', [DocumentController::class, 'destroy'])->middleware('permission:documents.delete');

    // Client Management (Admin / Super Admin)
    Route::get('/clients', [ClientController::class, 'index'])->middleware('permission:clients.view');
    Route::post('/clients', [ClientController::class, 'store'])->middleware('permission:clients.create');
    Route::get('/clients/{client}', [ClientController::class, 'show'])->middleware('permission:clients.view');
    Route::put('/clients/{client}', [ClientController::class, 'update'])->middleware('permission:clients.edit');
    Route::patch('/clients/{client}/toggle-status', [ClientController::class, 'toggleStatus'])->middleware('permission:clients.edit');
    Route::delete('/clients/{client}', [ClientController::class, 'destroy'])->middleware('permission:clients.delete');

    // Client Monthly Documents (Client & Admin)
    Route::get('/client-documents/meta', [ClientDocumentController::class, 'meta'])->middleware('permission:client_documents.view');
    Route::get('/client-documents', [ClientDocumentController::class, 'index'])->middleware('permission:client_documents.view');
    Route::post('/client-documents', [ClientDocumentController::class, 'store'])->middleware('permission:client_documents.upload');
    Route::post('/client-documents/uploads/init', [ClientDocumentUploadController::class, 'init'])->middleware('permission:client_documents.upload');
    Route::get('/client-documents/uploads/{uploadId}', [ClientDocumentUploadController::class, 'status'])->middleware('permission:client_documents.upload');
    Route::post('/client-documents/uploads/{uploadId}/chunk', [ClientDocumentUploadController::class, 'uploadChunk'])->middleware('permission:client_documents.upload');
    Route::post('/client-documents/uploads/{uploadId}/finalize', [ClientDocumentUploadController::class, 'finalize'])->middleware('permission:client_documents.upload');
    Route::delete('/client-documents/uploads/{uploadId}', [ClientDocumentUploadController::class, 'cancel'])->middleware('permission:client_documents.upload');
    Route::get('/client-documents/{clientDocument}/preview', [ClientDocumentController::class, 'preview'])->middleware('permission:client_documents.view');
    Route::get('/client-documents/{clientDocument}/download', [ClientDocumentController::class, 'download'])->middleware('permission:client_documents.view');
    Route::delete('/client-documents/{clientDocument}', [ClientDocumentController::class, 'destroy'])->middleware('permission:client_documents.delete');

    // Settings: Client Document Categories (Super Admin write, Settings view)
    Route::get('/client-document-categories', [ClientDocumentCategoryController::class, 'index'])->middleware('permission:settings.view');
    Route::post('/client-document-categories', [ClientDocumentCategoryController::class, 'store'])->middleware('permission:settings.edit');
    Route::put('/client-document-categories/{clientDocumentCategory}', [ClientDocumentCategoryController::class, 'update'])->middleware('permission:settings.edit');
    Route::delete('/client-document-categories/{clientDocumentCategory}', [ClientDocumentCategoryController::class, 'destroy'])->middleware('permission:settings.edit');


    // Dashboard endpoints
    Route::middleware('permission:dashboard.view|participants.view')->group(function () {
        Route::get('/dashboard/statistics', [DashboardController::class, 'statistics']);
        Route::get('/dashboard/recent', [DashboardController::class, 'recentParticipants']);
        Route::get('/dashboard/analytics', [DashboardController::class, 'analytics']);
        Route::get('/dashboard/overview', [DashboardController::class, 'overview']);
    });

    Route::get('/participants', [ParticipantController::class, 'index'])->middleware('permission:participants.view');
    Route::put('/participants/{id}', [ParticipantController::class, 'update'])->middleware('permission:participants.edit');
    Route::delete('/participants/{id}', [ParticipantController::class, 'destroy'])->middleware('permission:participants.delete');

    // Users
    Route::get('/users', [UserController::class, 'index'])->middleware('permission:users.view');
    Route::post('/users', [UserController::class, 'store'])->middleware('permission:users.create');
    Route::put('/users/{user}', [UserController::class, 'update'])->middleware('permission:users.edit');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->middleware('permission:users.delete');

    // User types (roles) & permissions
    Route::get('/roles', [RoleController::class, 'index'])->middleware('permission:roles.view|users.view');
    Route::get('/permissions', [RoleController::class, 'permissions'])->middleware('permission:roles.view');
    Route::post('/roles', [RoleController::class, 'store'])->middleware('permission:roles.create');
    Route::put('/roles/{role}', [RoleController::class, 'update'])->middleware('permission:roles.edit');
    Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->middleware('permission:roles.delete');

    // Organizations (dynamic forms)
    // List/summary controller me scope hote hain: Super Admin ko sab, baaki ko sirf connected organizations
    Route::get('/organizations', [OrganizationController::class, 'index']);
    Route::get('/organizations-summary', [OrganizationController::class, 'summary']);
    Route::get('/organization-submissions', [OrganizationSubmissionController::class, 'all']);
    Route::post('/organizations', [OrganizationController::class, 'store'])->middleware('permission:organizations.create');

    // {organization} wale routes: sirf Super Admin ya connected admin
    Route::middleware('org.access')->group(function () {
        // Connected admin bina alag permission ke bhi apne organization ka data dekh sakta hai
        Route::get('/organizations/{organization}', [OrganizationController::class, 'show']);
        Route::get('/organizations/{organization}/submissions', [OrganizationSubmissionController::class, 'index']);
        Route::get('/organizations/{organization}/analytics', [OrganizationSubmissionController::class, 'analytics']);
        Route::put('/organizations/{organization}/table-columns', [OrganizationController::class, 'updateTableColumns']);
        Route::get('/organizations/{organization}/domain-status', [OrganizationController::class, 'domainStatus']);

        // Admins connect/disconnect
        Route::get('/organizations/{organization}/users', [OrganizationController::class, 'users'])->middleware('permission:users.edit');
        Route::put('/organizations/{organization}/users', [OrganizationController::class, 'syncUsers'])->middleware('permission:users.edit');
    });

    Route::middleware(['org.access', 'permission:organizations.edit'])->group(function () {
        Route::post('/organizations/{organization}', [OrganizationController::class, 'update']); // multipart (logo)
        Route::post('/organizations/{organization}/design', [OrganizationController::class, 'updateDesign']); // multipart (logo)
        Route::put('/organizations/{organization}/dashboard-config', [OrganizationController::class, 'updateDashboardConfig']);
        Route::post('/organizations/{organization}/fields', [OrganizationFieldController::class, 'store']);
        Route::put('/organizations/{organization}/fields/reorder', [OrganizationFieldController::class, 'reorder']);
        Route::put('/organizations/{organization}/fields/{field}', [OrganizationFieldController::class, 'update']);
        Route::delete('/organizations/{organization}/fields/{field}', [OrganizationFieldController::class, 'destroy']);
        Route::put('/organizations/{organization}/submissions/{submission}', [OrganizationSubmissionController::class, 'update']);
    });
    Route::middleware(['org.access', 'permission:organizations.delete'])->group(function () {
        Route::delete('/organizations/{organization}', [OrganizationController::class, 'destroy']);
        Route::delete('/organizations/{organization}/submissions/{submission}', [OrganizationSubmissionController::class, 'destroy']);
    });
});
