<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'sites.view', 'sites.manage',
            'contracts.view', 'contracts.manage',
            'boq.import', 'boq.approve',
            'ipcs.submit', 'ipcs.verify', 'ipcs.certify', 'ipcs.approve_payment',
            'inspections.create', 'inspections.verify',
            'safeguards.audit',
            'snags.create', 'snags.resolve',
            'reports.export',
            'users.manage', 'audit_logs.view',
        ];

        foreach ($permissions as $perm) {
            Permission::findOrCreate($perm, 'web');
        }

        $roles = [
            'system_admin' => $permissions,
            'project_coordinator' => ['sites.view', 'contracts.view', 'boq.approve', 'ipcs.approve_payment', 'inspections.verify', 'reports.export', 'audit_logs.view'],
            'component_lead' => ['sites.view', 'sites.manage', 'contracts.view', 'boq.approve', 'ipcs.verify', 'inspections.verify', 'reports.export'],
            'project_engineer' => ['sites.view', 'contracts.view', 'ipcs.verify', 'inspections.create', 'inspections.verify', 'snags.create', 'snags.resolve'],
            'me_officer' => ['sites.view', 'inspections.create', 'inspections.verify', 'reports.export'],
            'safeguards_officer' => ['sites.view', 'inspections.create', 'safeguards.audit', 'snags.create', 'reports.export'],
            'procurement_officer' => ['sites.view', 'contracts.view', 'contracts.manage', 'boq.import'],
            'finance_officer' => ['sites.view', 'contracts.view', 'ipcs.certify', 'ipcs.approve_payment', 'reports.export'],
            'supervising_consultant' => ['sites.view', 'contracts.view', 'ipcs.verify', 'ipcs.certify', 'inspections.create', 'snags.create'],
            'contractor' => ['sites.view', 'contracts.view', 'ipcs.submit', 'snags.resolve'],
            'state_executive' => ['sites.view', 'contracts.view', 'reports.export'],
            'donor_observer' => ['sites.view', 'contracts.view', 'reports.export', 'audit_logs.view'],
        ];

        foreach ($roles as $roleName => $rolePerms) {
            $role = Role::findOrCreate($roleName, 'web');
            $role->syncPermissions($rolePerms);
        }
    }
}
