import { fieldDb } from './db';

export async function queueOfflineInspection(
    payload: Omit<Parameters<typeof fieldDb.inspections.add>[0], 'sync_status'>
): Promise<number> {
    return fieldDb.inspections.add({
        ...payload,
        sync_status: 'pending',
    });
}

export async function flushOfflineInspectionQueue(apiToken: string): Promise<{ syncedCount: number }> {
    if (!navigator.onLine) {
        return { syncedCount: 0 };
    }

    const pending = await fieldDb.inspections
        .where('sync_status')
        .anyOf(['pending', 'failed'])
        .limit(25)
        .toArray();

    if (pending.length === 0) {
        return { syncedCount: 0 };
    }

    const ids = pending.map((item) => item.id!).filter(Boolean);
    await fieldDb.inspections.where('id').anyOf(ids).modify({ sync_status: 'syncing' });

    try {
        const response = await fetch('/api/v1/field/sync', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: `Bearer ${apiToken}`,
            },
            body: JSON.stringify({
                inspections: pending.map(({ photos, id, sync_status, error_message, ...rest }) => rest),
            }),
        });

        if (!response.ok) {
            throw new Error(`Sync failed with HTTP ${response.status}`);
        }

        const data: { synced_uuids: string[] } = await response.json();

        await fieldDb.inspections
            .where('client_uuid')
            .anyOf(data.synced_uuids)
            .modify({ sync_status: 'synced', error_message: undefined });

        return { syncedCount: data.synced_uuids.length };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown network error';
        await fieldDb.inspections
            .where('id')
            .anyOf(ids)
            .modify({ sync_status: 'failed', error_message: message });
        throw error;
    }
}
