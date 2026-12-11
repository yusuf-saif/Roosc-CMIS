<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserManagementController extends Controller
{
    public function index(Request $request): Response
    {
        $query = User::with(['organization:id,name,type', 'roles:id,name']);

        if ($role = $request->string('role')->value()) {
            $query->whereHas('roles', fn ($q) => $q->where('name', $role));
        }

        if ($search = $request->string('search')->value()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%");
            });
        }

        $users = $query->orderBy('name')->get()->map(fn (User $u) => [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'phone' => $u->phone,
            'organization' => $u->organization?->name ?? 'Kaduna SPIU / Ministry',
            'roles' => $u->roles->pluck('name')->values()->all(),
            'is_active' => (bool) ($u->is_active ?? true),
            'created_at' => $u->created_at?->toDateString(),
        ]);

        $roles = Role::orderBy('name')->pluck('name')->values()->all();

        return Inertia::render('users/index', [
            'users' => $users,
            'roles' => $roles,
            'organizations' => Organization::orderBy('name')->get(['id', 'name', 'type']),
            'filters' => $request->only(['search', 'role']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:50'],
            'organization_id' => ['nullable', 'exists:organizations,id'],
            'role' => ['required', 'exists:roles,name'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'organization_id' => $validated['organization_id'] ?? null,
            'password' => Hash::make($validated['password']),
            'email_verified_at' => now(),
            'is_active' => true,
        ]);

        $user->assignRole($validated['role']);

        return back()->with('success', "Staff / Stakeholder account created for {$user->name} ({$validated['role']}).");
    }

    public function updateRole(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', 'exists:roles,name'],
            'is_active' => ['required', 'boolean'],
        ]);

        $user->syncRoles([$validated['role']]);
        $user->update(['is_active' => $validated['is_active']]);

        return back()->with('success', "Updated access profile for {$user->name}.");
    }
}
