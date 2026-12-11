<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Organization::withCount(['contractorContracts', 'consultantContracts', 'users']);

        if ($type = $request->string('type')->value()) {
            $query->where('type', $type);
        }

        if ($search = $request->string('search')->value()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('registration_number', 'ilike', "%{$search}%")
                    ->orWhere('contact_email', 'ilike', "%{$search}%");
            });
        }

        $organizations = $query->orderBy('name')->get()->map(fn (Organization $org) => [
            'id' => $org->id,
            'name' => $org->name,
            'type' => $org->type,
            'registration_number' => $org->registration_number,
            'contact_person' => $org->contact_person,
            'contact_email' => $org->contact_email,
            'contact_phone' => $org->contact_phone,
            'address' => $org->address,
            'contracts_count' => $org->contractor_contracts_count + $org->consultant_contracts_count,
            'users_count' => $org->users_count,
        ]);

        return Inertia::render('organizations/index', [
            'organizations' => $organizations,
            'filters' => $request->only(['search', 'type']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:organizations,name'],
            'type' => ['required', 'in:contractor,consultant,spiu,donor,ministry'],
            'registration_number' => ['nullable', 'string', 'max:100'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:500'],
        ]);

        Organization::create($validated);

        return back()->with('success', "Registered {$validated['name']} ({$validated['type']}).");
    }
}
