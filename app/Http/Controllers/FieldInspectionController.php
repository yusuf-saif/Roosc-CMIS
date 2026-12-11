<?php

namespace App\Http\Controllers;

use App\Models\NonConformanceReport;
use App\Models\Site;
use App\Models\SiteInspection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class FieldInspectionController extends Controller
{
    public function index(Request $request): Response
    {
        $sites = Site::with(['lga:id,name', 'contract:id,site_id,contract_number'])
            ->orderBy('site_code')
            ->get()
            ->map(fn (Site $s) => [
                'id' => $s->id,
                'site_code' => $s->site_code,
                'name' => $s->name,
                'lga' => $s->lga?->name,
                'latitude' => (float) $s->latitude,
                'longitude' => (float) $s->longitude,
                'contract_id' => $s->contract?->id,
                'contract_number' => $s->contract?->contract_number,
                'status' => $s->status,
            ]);

        $inspections = SiteInspection::with(['site:id,site_code,name,lga_id', 'site.lga:id,name', 'inspector:id,name'])
            ->latest('inspected_at')
            ->take(25)
            ->get()
            ->map(fn (SiteInspection $ins) => [
                'id' => $ins->id,
                'client_uuid' => $ins->client_uuid,
                'site_code' => $ins->site?->site_code,
                'site_name' => $ins->site?->name,
                'lga' => $ins->site?->lga?->name,
                'inspector' => $ins->inspector?->name,
                'inspected_at' => $ins->inspected_at?->format('Y-m-d H:i'),
                'gps_latitude' => $ins->gps_latitude,
                'gps_longitude' => $ins->gps_longitude,
                'gps_accuracy_meters' => $ins->gps_accuracy_meters,
                'compliance_status' => $ins->compliance_status,
                'checklist_payload' => $ins->checklist_payload,
                'overall_remarks' => $ins->overall_remarks,
                'photos_count' => $ins->getMedia('inspection_photos')->count(),
            ]);

        $ncrs = NonConformanceReport::with(['site:id,site_code,name,lga_id', 'site.lga:id,name', 'raiser:id,name', 'closer:id,name'])
            ->latest()
            ->take(25)
            ->get()
            ->map(fn (NonConformanceReport $ncr) => [
                'id' => $ncr->id,
                'ncr_number' => $ncr->ncr_number,
                'site_code' => $ncr->site?->site_code,
                'site_name' => $ncr->site?->name,
                'lga' => $ncr->site?->lga?->name,
                'severity' => $ncr->severity,
                'defect_description' => $ncr->defect_description,
                'required_corrective_action' => $ncr->required_corrective_action,
                'target_closure_date' => $ncr->target_closure_date?->toDateString(),
                'status' => $ncr->status,
                'raiser' => $ncr->raiser?->name,
                'closer' => $ncr->closer?->name,
            ]);

        return Inertia::render('inspections/index', [
            'sites' => $sites,
            'inspections' => $inspections,
            'ncrs' => $ncrs,
        ]);
    }

    /**
     * Idempotent offline-first sync endpoint for field inspections + E&S NCR triggers.
     */
    public function sync(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'client_uuid' => ['required', 'uuid'],
            'site_id' => ['required', 'exists:sites,id'],
            'inspected_at' => ['required', 'date'],
            'gps_latitude' => ['required', 'numeric', 'between:-90,90'],
            'gps_longitude' => ['required', 'numeric', 'between:-180,180'],
            'gps_accuracy_meters' => ['nullable', 'numeric', 'min:0'],
            'geofence_distance_meters' => ['nullable', 'numeric', 'min:0'],
            'physical_progress_pct' => ['required', 'integer', 'min:0', 'max:100'],
            'ppe_compliance' => ['required', 'boolean'],
            'grievance_redress_signboard' => ['required', 'boolean'],
            'waste_management_ok' => ['required', 'boolean'],
            'concrete_cube_test_passed' => ['required', 'boolean'],
            'compliance_status' => ['required', 'in:compliant,minor_issues,non_compliant'],
            'overall_remarks' => ['nullable', 'string'],
            'raise_ncr' => ['nullable', 'boolean'],
            'ncr_severity' => ['nullable', 'in:minor,major,critical'],
            'ncr_defect_description' => ['nullable', 'string'],
            'ncr_corrective_action' => ['nullable', 'string'],
            'ncr_target_closure_date' => ['nullable', 'date'],
            'photos.*' => ['nullable', 'image', 'max:8192'],
        ]);

        $site = Site::with('contract')->findOrFail($validated['site_id']);

        if (!$site->contract) {
            return response()->json(['message' => 'Selected school site has no active contract assigned.'], 422);
        }

        // Idempotency guard for flaky 3G/4G retries in rural Kaduna LGAs
        $existing = SiteInspection::where('client_uuid', $validated['client_uuid'])->first();
        if ($existing) {
            return response()->json([
                'status' => 'already_synced',
                'inspection_id' => $existing->id,
            ]);
        }

        $inspection = DB::transaction(function () use ($request, $validated, $site) {
            $geofenceDist = $validated['geofence_distance_meters']
                ?? $this->haversineMeters(
                    (float) $site->latitude,
                    (float) $site->longitude,
                    (float) $validated['gps_latitude'],
                    (float) $validated['gps_longitude']
                );

            $inspection = SiteInspection::create([
                'client_uuid' => $validated['client_uuid'],
                'site_id' => $site->id,
                'contract_id' => $site->contract->id,
                'inspector_id' => $request->user()->id,
                'inspected_at' => $validated['inspected_at'],
                'gps_latitude' => $validated['gps_latitude'],
                'gps_longitude' => $validated['gps_longitude'],
                'gps_accuracy_meters' => $validated['gps_accuracy_meters'] ?? null,
                'checklist_payload' => [
                    'physical_progress_pct' => (int) $validated['physical_progress_pct'],
                    'ppe_compliance' => (bool) $validated['ppe_compliance'],
                    'grievance_redress_signboard' => (bool) $validated['grievance_redress_signboard'],
                    'waste_management_ok' => (bool) $validated['waste_management_ok'],
                    'concrete_cube_test_passed' => (bool) $validated['concrete_cube_test_passed'],
                    'geofence_distance_meters' => round($geofenceDist, 1),
                    'geofence_verified' => $geofenceDist <= 500,
                ],
                'overall_remarks' => $validated['overall_remarks'] ?? null,
                'compliance_status' => $validated['compliance_status'],
            ]);

            if ($request->hasFile('photos')) {
                foreach ($request->file('photos') as $photo) {
                    $inspection->addMedia($photo)->toMediaCollection('inspection_photos');
                }
            }

            if ((int) $validated['physical_progress_pct'] >= 100 && $site->status !== 'completed') {
                $site->update(['status' => 'completed']);
            } elseif ($validated['compliance_status'] === 'non_compliant' && $site->status !== 'completed') {
                $site->update(['status' => 'delayed']);
            } elseif ($site->status === 'planned' && (int) $validated['physical_progress_pct'] > 0) {
                $site->update(['status' => 'in_progress']);
            }

            if (!empty($validated['raise_ncr']) && !empty($validated['ncr_defect_description'])) {
                $nextNcrSeq = NonConformanceReport::count() + 1;
                NonConformanceReport::create([
                    'client_uuid' => (string) Str::uuid(),
                    'ncr_number' => sprintf('NCR-%s-%04d', now()->format('Y'), $nextNcrSeq),
                    'site_id' => $site->id,
                    'contract_id' => $site->contract->id,
                    'site_inspection_id' => $inspection->id,
                    'raised_by' => $request->user()->id,
                    'severity' => $validated['ncr_severity'] ?? 'major',
                    'defect_description' => $validated['ncr_defect_description'],
                    'required_corrective_action' => $validated['ncr_corrective_action'] ?? 'Rectify defect and submit photo verification.',
                    'target_closure_date' => $validated['ncr_target_closure_date'] ?? now()->addDays(7)->toDateString(),
                    'status' => 'open',
                ]);
            }

            return $inspection;
        });

        return response()->json([
            'status' => 'synced',
            'inspection_id' => $inspection->id,
        ], 201);
    }

    public function transitionNcr(Request $request, NonConformanceReport $ncr): RedirectResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'in:contractor_respond,verify_close'],
        ]);

        if ($validated['action'] === 'contractor_respond') {
            $ncr->update(['status' => 'contractor_responded']);
        } else {
            $ncr->update([
                'status' => 'verified_closed',
                'closed_at' => now(),
                'closed_by' => $request->user()->id,
            ]);
        }

        return back()->with('success', "NCR {$ncr->ncr_number} updated to {$ncr->status}.");
    }

    private function haversineMeters(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $earthRadius = 6371000.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        $a = sin($dLat / 2) * sin($dLat / 2)
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) * sin($dLon / 2);
        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));
        return $earthRadius * $c;
    }
}
