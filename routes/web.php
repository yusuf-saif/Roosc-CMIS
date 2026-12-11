<?php

use App\Http\Controllers\ContractBoqController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FieldInspectionController;
use App\Http\Controllers\IpcController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\ReportExportController;
use App\Http\Controllers\SiteController;
use App\Http\Controllers\UserManagementController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('sites', [SiteController::class, 'index'])->name('sites.index');
    Route::get('sites/{site}', [SiteController::class, 'show'])->name('sites.show');

    Route::get('contracts', [ContractBoqController::class, 'index'])->name('contracts.index');
    Route::post('contracts', [ContractBoqController::class, 'store'])->name('contracts.store');
    Route::get('contracts/boq-template', [ContractBoqController::class, 'downloadTemplate'])->name('contracts.boq-template');
    Route::get('contracts/{contract}', [ContractBoqController::class, 'show'])->name('contracts.show');
    Route::post('contracts/{contract}/boq-import', [ContractBoqController::class, 'importBoq'])->name('contracts.boq-import');
    Route::post('contracts/{contract}/variations', [ContractBoqController::class, 'storeVariationItem'])->name('contracts.variations.store');

    Route::get('ipcs', [IpcController::class, 'index'])->name('ipcs.index');
    Route::post('ipcs', [IpcController::class, 'store'])->name('ipcs.store');
    Route::post('ipcs/{ipc}/transition', [IpcController::class, 'transition'])->name('ipcs.transition');
    Route::get('ipcs/{ipc}/pdf', [IpcController::class, 'downloadPdf'])->name('ipcs.pdf');

    Route::get('inspections', [FieldInspectionController::class, 'index'])->name('inspections.index');
    Route::post('inspections/sync', [FieldInspectionController::class, 'sync'])->name('inspections.sync');
    Route::post('ncrs/{ncr}/transition', [FieldInspectionController::class, 'transitionNcr'])->name('ncrs.transition');

    Route::get('reports', [ReportExportController::class, 'index'])->name('reports.index');
    Route::get('reports/export-excel', [ReportExportController::class, 'exportExcel'])->name('reports.export-excel');
    Route::get('reports/export-pdf', [ReportExportController::class, 'exportExecutivePdf'])->name('reports.export-pdf');

    Route::get('organizations', [OrganizationController::class, 'index'])->name('organizations.index');
    Route::post('organizations', [OrganizationController::class, 'store'])->name('organizations.store');

    Route::get('users', [UserManagementController::class, 'index'])->name('users.index');
    Route::post('users', [UserManagementController::class, 'store'])->name('users.store');
    Route::patch('users/{user}', [UserManagementController::class, 'updateRole'])->name('users.update-role');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
