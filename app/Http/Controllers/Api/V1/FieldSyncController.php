<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\NonConformanceReport;
use App\Models\SiteInspection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class FieldSyncController extends Controller
{
    /**
     * Idempotent batch sync endpoint for the Offline Field Inspection PWA.
     */
    public function sync(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'inspections' => ['required', 'array', 'max:50'],
            'inspections.*.client_uuid' => ['required', 'uuid'],
            'inspections.*.site_id' => ['required', 'integer', 'exists:sites,id'],
            'inspections.*.contract_id' => ['required', 'integer', 'exists:contracts,id'],
            'inspections.*.inspected_at' => ['required', 'date'],
            'inspections.*.gps_latitude' => ['required', 'numeric', 'between:8.5,11.6'], // Kaduna State bounds
            'inspections.*.gps_longitude' => ['required', 'numeric', 'between:6.0,9.2'],
            'inspections.*.gps_accuracy_meters' => ['nullable', 'numeric'],
            'inspections.*.checklist_payload' => ['required', 'array'],
            'inspections.*.overall_remarks' => ['nullable', 'string'],
            'inspections.*.compliance_status' => ['required', 'in:compliant,minor_issues,non_compliant'],
            'inspections.*.ncr' => ['nullable', 'array'],
            'inspections.*.ncr.severity' => ['required_with:inspections.*.ncr', 'in:minor,major,critical'],
            'inspections.*.ncr.defect_description' => ['required_with:inspections.*.ncr', 'string'],
            'inspections.*.ncr.required_corrective_action' => ['required_with:inspections.*.ncr', 'string'],
            'inspections.*.ncr.target_closure_date' => ['required_with:inspections.*.ncr', 'date'],
        ]);

        $syncedUuids = [];

        DB::transaction(function () use ($validated, $request, &$syncedUuids) {
            foreach ($validated['inspections'] as $item) {
                $inspection = SiteInspection::firstOrCreate(
                    ['client_uuid' => $item['client_uuid']],
                    [
                        'site_id' => $item['site_id'],
                        'contract_id' => $item['contract_id'],
                        'inspector_id' => $request->user()->id,
                        'inspected_at' => $item['inspected_at'],
                        'gps_latitude' => $item['gps_latitude'],
                        'gps_longitude' => $item['gps_longitude'],
                        'gps_accuracy_meters' => $item['gps_accuracy_meters'] ?? null,
                        'checklist_payload' => $item['checklist_payload'],
                        'overall_remarks' => $item['overall_remarks'] ?? null,
                        'compliance_status' => $item['compliance_status'],
                    ]
                );

                if (!empty($item['ncr'])) {
                    NonConformanceReport::firstOrCreate(
                        ['client_uuid' => $item['client_uuid']],
                        [
                            'ncr_number' => 'NCR-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5)),
                            'site_id' => $item['site_id'],
                            'contract_id' => $item['contract_id'],
                            'site_inspection_id' => $inspection->id,
                            'raised_by' => $request->user()->id,
                            'severity' => $item['ncr']['severity'],
                            'defect_description' => $item['ncr']['defect_description'],
                            'required_corrective_action' => $item['ncr']['required_corrective_action'],
                            'target_closure_date' => $item['ncr']['target_closure_date'],
                            'status' => 'open',
                        ]
                    );
                }

                $syncedUuids[] = $item['client_uuid'];
            }
        });

        return response()->json([
            'status' => 'ok',
            'synced_uuids' => $syncedUuids,
        ]);
    }
}
